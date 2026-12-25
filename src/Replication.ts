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
  /** A slow connection has lost its event history. The included full state supersedes it. */
  expiredThrough?:number;
  events: [number,E][];
}
export interface ReplicationInterest<T,E> {
  /** Return false to hide, or a numeric send priority. Highest first, then stable ID. */
  rank(peer:string,entity:string,state:Readonly<T>):number|false;
  maxChanges?:number;
  event?(peer:string,event:Readonly<E>):boolean;
}
export interface ClientCheckpoint {
  session:string; id:string; sequence:number; tick:number; consumed:number; lastEvent:number;
  pending:FixedInputFrame[];
}
export interface ReplicationRules<T,E> {
  /** Deterministic prediction. Only the authority receives emit. */
  advance(state:T, input:FixedInputFrame, seconds:number, emit?:(event:E)=>void):void;
  interpolate(from:T, to:T, weight:number):T;
}
type Snapshot<T> = Map<string,T>;
type Peer<T> = {
  consumed:number; queue: Map<number,FixedInputFrame>;
  ack:number; sent:number; reset:number; snapshots:Map<number,{state:Snapshot<T>;lastEvent:number}>;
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
  restoreWorld(tick:number,entities:[string,T][]) {
    integer(tick);
    if(this.frame||this.entities.size||this.peers.size)throw Error('Expected empty authority');
    const restored:Snapshot<T>=new Map();
    for(const [id,value] of copy(entities)){
      if(typeof id!=='string'||!id||restored.has(id))throw Error('Invalid saved entity');
      restored.set(id,value);
    }
    this.frame=tick;
    this.entities=restored;
  }
  spawn(id:string,state:T){
    if(!id||this.entities.has(id))throw RangeError('Duplicate or empty entity ID');
    this.entities.set(id,copy(state));
  }
  despawn(id:string){this.entities.delete(id);}
  snapshot(){return copy(Array.from(this.entities));}
  /** Retain the peer while disconnected. Call leave only when its identity is retired. */
  join(id:string) {
    if(!id||this.peers.has(id))throw RangeError('Duplicate or empty peer ID');
    this.peers.set(id,{consumed:0,queue:new Map(),ack:0,sent:0,reset:0,snapshots:new Map(),eventAck:this.lastEvent});
  }
  leave(id:string){this.peers.delete(id);this.prune();}
  private peer(id:string){
    const peer=this.peers.get(id);
    if(!peer)throw Error('Unknown peer');
    return peer;
  }
  /** Unacknowledged events. Over 4096 requires an explicit full-state recovery. */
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
    if(this.peers.size&&events.length>4096)throw Error('Too many events in one tick');
    this.entities=new Map(copy(Array.from(states)));
    for(const peer of processed)peer.queue.delete(++peer.consumed);
    if(this.peers.size)for(const event of events)this.events.push([++this.lastEvent,event]);
    if(this.events.length>4096)this.events.splice(0,this.events.length-4096);
    this.frame++;
  }
  /** Send with any ordered or unordered transport. Force full on reconnect. */
  packet(id:string,full=false,interest?:ReplicationInterest<T,E>):StatePacket<T,E> {
    const peer=this.peer(id);
    const expired=peer.eventAck<this.lastEvent-this.events.length;
    const base=full||expired||peer.ack<peer.reset?undefined:peer.snapshots.get(peer.ack);
    const limit=interest?.maxChanges??Infinity;
    if(limit!==Infinity&&(!Number.isSafeInteger(limit)||limit<1))throw Error('Invalid change budget');
    const visible=new Set<string>();
    const candidates:{key:string;value:T;priority:number}[]=[];
    this.entities.forEach((value,key)=>{
      const priority=interest?interest.rank(id,key,copy(value)):0;
      if(priority===false)return;
      if(!Number.isFinite(priority))throw Error('Invalid replication priority');
      visible.add(key);
      if(!base||!base.state.has(key)||JSON.stringify(base.state.get(key))!==JSON.stringify(value))
        candidates.push({key,value,priority});
    });
    if(interest)candidates.sort((a,b)=>b.priority-a.priority||(a.key<b.key?-1:1));
    const removed=base?Array.from(base.state.keys()).filter(key=>!visible.has(key)):[];
    const sent=new Map(base?.state);
    for(const key of removed)sent.delete(key);
    const changes:[string,T][]=[];
    for(const {key,value} of candidates.slice(0,limit)){
      sent.set(key,value);
      changes.push([key,value]);
    }
    const events=expired?[]:this.events.filter(([n,e])=>n>peer.eventAck&&(!interest?.event||interest.event(id,copy(e))));
    const sequence=++peer.sent;
    if(full||expired)peer.reset=sequence;
    remember(peer.snapshots,sequence,{state:sent,lastEvent:this.lastEvent});
    return {version:1,recipient:id,session:this.session,sequence,tick:this.frame,stepSeconds:this.stepSeconds,
      base:base?peer.ack:0,consumed:peer.consumed,changes:copy(changes),removed,
      ...(expired?{expiredThrough:this.lastEvent}:{}),events:copy(events)};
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
  checkpoint():ClientCheckpoint {
    return {session:this.session,id:this.id,sequence:this.ack,tick:this.frame,consumed:this.consumed,
      lastEvent:this.lastEvent,pending:copy(this.pending)};
  }
  /** Restore on a new client with a fresh full packet. Persist cursor and game effects together. */
  resume(saved:ClientCheckpoint,packet:StatePacket<T,E>){
    if(this.ack||saved.session!==this.session||saved.id!==this.id||packet.base||
      packet.sequence<=saved.sequence||packet.tick<saved.tick||packet.consumed<saved.consumed)
      throw Error('Expected fresh full state for checkpoint');
    [saved.sequence,saved.tick,saved.consumed,saved.lastEvent].forEach(integer);
    if(saved.pending.length>windowSize)throw Error('Invalid checkpoint window');
    saved.pending.forEach(validateFixedInput);
    return this.applyPacket(packet,saved);
  }
  input(frame:FixedInputFrame) {
    if(!this.ack||this.pending.length>=windowSize)throw Error('Await authoritative state');
    validateFixedInput(frame);
    this.pending.push(copy(frame));
  }
  packet():InputPacket {
    return {version:1,sender:this.id,session:this.session,ack:this.ack,first:this.consumed+1,inputs:copy(this.pending)};
  }
  receive(packet:StatePacket<T,E>) {
    return this.applyPacket(packet);
  }
  private applyPacket(packet:StatePacket<T,E>,saved?:ClientCheckpoint) {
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
    let last=saved?.lastEvent??this.lastEvent;
    if(packet.expiredThrough!==undefined){
      integer(packet.expiredThrough);
      if(base||packet.events.length||packet.expiredThrough<last)throw Error('Invalid event expiration');
      last=packet.expiredThrough;
    }
    for(const [n,event] of copy(packet.events)){
      integer(n);
      if(n>last){events.push(event);last=n;}
    }
    // A failed resume must leave the fresh client untouched. Stage saved
    // commands until the entire packet and its events have been validated.
    if(saved){
      this.pending=copy(saved.pending);
      this.consumed=saved.consumed;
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
    return {status:'applied' as const,events,...(packet.expiredThrough!==undefined?{expiredThrough:last}:{})};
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
