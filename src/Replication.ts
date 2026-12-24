import { FixedReplay, validateFixedInput, type FixedInputFrame } from './FixedReplay';
import { copyJsonData as copy } from './JsonData';

export interface InputPacket {
  sender: string;
  version: 1;
  session: string;
  ack: number;
  first: number;
  inputs: FixedInputFrame[];
}
export interface StatePacket<T,E> {
  recipient: string;
  version: 1;
  session: string;
  sequence: number;
  tick: number;
  stepSeconds: number;
  base: number;
  consumed: number;
  changes: [string,T][];
  removed: string[];
  events: [number,E][];
}
export interface ReplicationRules<T,E> {
  /** Deterministic prediction. Only the authority receives emit. */
  advance(state:T, input:FixedInputFrame, seconds:number, emit?:(event:E)=>void):void;
  interpolate(from:T, to:T, weight:number):T;
}
type Snapshot<T> = Map<string,T>;
type Peer<T> = {
  consumed:number; queue: Map<number,FixedInputFrame>;
  ack:number; sent:number; snapshots:Map<number,{state:Snapshot<T>;lastEvent:number}>;
  eventAck:number;
};
const windowSize=128;
function integer(n:number) {
  if (!Number.isSafeInteger(n)||n<0) throw new RangeError('Invalid replication counter');
}
function validSession(session:string, packet:{version:number;session:string}) {
  if (packet.version!==1||packet.session!==session) throw new Error('Replication session mismatch');
}
function remember<T>(map:Map<number,T>,key:number,value:T) {
  map.set(key,value);
  if(map.size>windowSize)map.delete(map.keys().next().value!);
}

/** One authoritative simulation. The transport supplies the authenticated peer ID.
 * Game code validates semantic actions and never accepts entity state from a peer. */
export class ReplicationServer<T,E=never> {
  private entities:Snapshot<T>=new Map();
  private peers=new Map<string,Peer<T>>();
  private events:[number,E][]=[];
  private lastEvent=0;
  private frame=0;
  constructor(readonly session:string,readonly stepSeconds:number,private readonly rules:ReplicationRules<T,E>) {
    if(!session||!Number.isFinite(stepSeconds)||stepSeconds<=0)throw RangeError('Invalid replication session');
  }
  get tick(){return this.frame;}
  spawn(id:string,state:T){
    if(!id||this.entities.has(id))throw RangeError('Duplicate or empty entity ID');
    this.entities.set(id,copy(state));
  }
  despawn(id:string){this.entities.delete(id);}
  snapshot(){return copy(Array.from(this.entities));}
  /** Retain the peer while disconnected. Call leave only when its identity is retired. */
  join(id:string) {
    if(!id||this.peers.has(id))throw RangeError('Duplicate or empty peer ID');
    this.peers.set(id,{consumed:0,queue:new Map(),ack:0,sent:0,snapshots:new Map(),eventAck:this.lastEvent});
  }
  leave(id:string){this.peers.delete(id);this.prune();}
  private peer(id:string){
    const peer=this.peers.get(id);
    if(!peer)throw Error('Unknown peer');
    return peer;
  }
  /** Retire disconnected peers before their outstanding events reach the 4096 cap. */
  backlog(id:string){return this.lastEvent-this.peer(id).eventAck;}
  private prune(){
    let floor=this.lastEvent;
    for(const peer of Array.from(this.peers.values()))floor=Math.min(floor,peer.eventAck);
    while(this.events.length&&this.events[0][0]<=floor)this.events.shift();
  }
  receive(id:string, packet:InputPacket) {
    const peer=this.peer(id);
    validSession(this.session,packet);
    if(packet.sender!==id)throw Error('Incorrect replication sender');
    const {first,ack,inputs}=packet;
    integer(first); integer(ack);
    if(first<1||ack>peer.sent||!Array.isArray(inputs)||inputs.length>windowSize||
        first+inputs.length-1>peer.consumed+windowSize)throw RangeError('Invalid replication window');
    for(const input of inputs)validateFixedInput(input);
    const frames=copy(inputs);
    if(ack>peer.ack){
      const entry=peer.snapshots.get(ack);
      if(entry){peer.ack=ack;peer.eventAck=entry.lastEvent;this.prune();}
    }
    frames.forEach((frame,i)=>{
      const n=first+i;
      if(n>peer.consumed&&!peer.queue.has(n))peer.queue.set(n,frame);
    });
  }
  /** Apply at most one command per player per tick. The optional world step owns
   * shared collisions and autonomous actors. Retry after a throwing step is safe. */
  step(world?:(states:Map<string,T>,dt:number,emit:(event:E)=>void)=>void) {
    const states=new Map(this.snapshot());
    const events:E[]=[];
    const emit=(event:E)=>{events.push(copy(event));};
    const processed:Peer<T>[]=[];
    for(const id of Array.from(this.peers.keys()).sort()){
      const peer=this.peer(id), frame=peer.queue.get(peer.consumed+1);
      if(!frame)continue;
      if(states.has(id))this.rules.advance(states.get(id)!,copy(frame),this.stepSeconds,emit);
      processed.push(peer);
    }
    world?.(states,this.stepSeconds,emit);
    if(this.peers.size&&this.events.length+events.length>4096)throw Error('Replication event backlog exceeded');
    this.entities=new Map(copy(Array.from(states)));
    for(const peer of processed)peer.queue.delete(++peer.consumed);
    if(this.peers.size)for(const event of events)this.events.push([++this.lastEvent,event]);
    this.frame++;
  }
  /** Send with any ordered or unordered transport. Force full on reconnect. */
  packet(id:string,full=false):StatePacket<T,E> {
    const peer=this.peer(id);
    const base=full?undefined:peer.snapshots.get(peer.ack);
    const changes=this.snapshot().filter(([key,value])=>!base||!base.state.has(key)||
      JSON.stringify(base.state.get(key))!==JSON.stringify(value));
    const removed=base?Array.from(base.state.keys()).filter(key=>!this.entities.has(key)):[];
    const sequence=++peer.sent;
    // States are replaced atomically on step. Keep the sent map independent of later spawns.
    remember(peer.snapshots,sequence,{state:new Map(this.entities),lastEvent:this.lastEvent});
    return {version:1,recipient:id,session:this.session,sequence,tick:this.frame,stepSeconds:this.stepSeconds,
      base:base?peer.ack:0,consumed:peer.consumed,changes,removed,
      events:copy(this.events.filter(([n])=>n>peer.eventAck))};
  }
}

/** A reconnecting client retains its pending inputs and event cursor. */
export class ReplicationClient<T,E=never> {
  private history=new Map<number,Snapshot<T>>();
  private previous:Snapshot<T>=new Map();
  private current:Snapshot<T>=new Map();
  private lastEvent=0;
  private ack=0;
  private consumed=0;
  private pending:FixedInputFrame[]=[];
  private seconds=0;
  private frame=0;
  constructor(readonly session:string,readonly id:string,private readonly rules:ReplicationRules<T,E>){
    if(!session||!id)throw RangeError('Invalid client identity');
  }
  get tick(){return this.frame;}
  input(frame:FixedInputFrame) {
    if(!this.ack||this.pending.length>=windowSize)throw Error('Await authoritative state');
    validateFixedInput(frame);
    this.pending.push(copy(frame));
  }
  packet():InputPacket {
    return {version:1,sender:this.id,session:this.session,ack:this.ack,first:this.consumed+1,inputs:copy(this.pending)};
  }
  receive(packet:StatePacket<T,E>) {
    validSession(this.session,packet);
    if(packet.recipient!==this.id)throw Error('Incorrect replication recipient');
    const {sequence,tick,base,consumed,stepSeconds}=packet;
    [sequence,tick,base,consumed].forEach(integer);
    if(sequence<=this.ack)return {status:'stale' as const,events:[] as E[]};
    if(tick<this.frame||stepSeconds<=0||!Number.isFinite(stepSeconds)||this.ack&&stepSeconds!==this.seconds||
      consumed<this.consumed||this.ack&&consumed>this.consumed+this.pending.length)
      throw RangeError('Invalid authoritative state');
    if(base&&!this.history.has(base))return {status:'resync' as const,events:[] as E[]};
    const states=new Map(this.history.get(base));
    for(const key of packet.removed)states.delete(key);
    for(const [key,value] of copy(packet.changes))states.set(key,value);
    const events:E[]=[];
    let last=this.lastEvent;
    for(const [n,event] of copy(packet.events)){
      integer(n);
      if(n>last){events.push(event);last=n;}
    }
    this.lastEvent=last;
    this.previous=this.current;
    this.current=states;
    remember(this.history,sequence,states);
    this.ack=sequence;
    this.frame=tick;
    this.seconds=stepSeconds;
    this.pending.splice(0,consumed-this.consumed);
    this.consumed=consumed;
    return {status:'applied' as const,events};
  }
  /** Interpolate remote entities between accepted states. Reconcile only the local player. */
  sample(weight=1,predict=true):Map<string,T> {
    if(!Number.isFinite(weight)||weight<0||weight>1)throw RangeError('Invalid interpolation weight');
    const result=new Map<string,T>();
    for(const [key,state] of Array.from(this.current)){
      let value=copy(state);
      if(key===this.id&&predict&&this.pending.length){
        const replay=new FixedReplay(this.seconds,state);
        for(const input of this.pending)replay.record(input);
        value=replay.seek(replay.length,(s,input,dt)=>this.rules.advance(s,input,dt));
      }else if(key!==this.id&&weight<1&&this.previous.has(key)){
        value=this.rules.interpolate(copy(this.previous.get(key)!),value,weight);
      }
      result.set(key,value);
    }
    return result;
  }
}
