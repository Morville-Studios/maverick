/** Positions in the browser's button and axis arrays. Use a complete map for raw pads. */
export interface MenuPadMapping {
  confirm: number;
  back: number;
  up: number;
  down: number;
  left: number;
  right: number;
  horizontal?: number;
  vertical?: number;
  home?: number;
  /** All buttons must be held on the same controller. */
  shortcut: readonly number[];
  labels?: readonly [string,string];
}
export interface MenuNavigation {
  /** KeyboardEvent.code. Defaults to F2. */
  key?: string;
  /** Standard button positions. Defaults to both bumpers. */
  shortcut?: readonly number[];
  /** Override standard positions or map a raw controller. Return false to ignore it. */
  mapping?: (pad: Gamepad) => MenuPadMapping | false | undefined;
  /** Deflection needed to move through the menu. Default 0.55. */
  deadzone?: number;
}
type Direction = 'up'|'down'|'left'|'right';
export type MenuCommand = Direction|'confirm'|'back'|'toggle';
const positions = {confirm:0,back:1,up:12,down:13,left:14,right:15,horizontal:0,vertical:1,home:16};
const directions: Direction[] = ['up','down','left','right'];
const index = (n:number) => Number.isSafeInteger(n) && n>=0;
const chord = (buttons:readonly number[]) => buttons.length>0 && buttons.every(index);

export function menuMapping(pad:Gamepad, options:MenuNavigation):MenuPadMapping | undefined {
  const override = options.mapping?.(pad);
  if (override === false) return;
  if (override) return chord(override.shortcut) ? override : undefined;
  if (pad.mapping !== 'standard') return;
  const labels: [string,string] = /dualsense|dualshock|playstation|054c/i.test(pad.id) ? ['Cross','Circle']
    : /switch|joy-con|nintendo/i.test(pad.id) ? ['B','A']
    : /xbox|xinput/i.test(pad.id) ? ['A','B'] : ['South','East'];
  return {...positions,shortcut:options.shortcut ?? [4,5],labels};
}

interface State {id:string; held?:MenuCommand; next:number; ready:boolean}

/** A newly connected pad must return to neutral before it can own any action. */
export class MenuPadReader {
  private states = new Map<number,State>();
  constructor(private readonly options:MenuNavigation) {
    const zone=options.deadzone ?? .55;
    if (!(zone>0 && zone<1) || (options.shortcut && !chord(options.shortcut)))
      throw new RangeError('Invalid menu navigation options');
  }
  clear(){ this.states.clear(); }
  poll(pads:readonly (Gamepad|null)[], now:number) {
    const present = new Set<number>();
    let event: {command:MenuCommand; map:MenuPadMapping; pad:Gamepad} | undefined;
    for (const pad of pads) {
      if (!pad?.connected) continue;
      const map = menuMapping(pad,this.options);
      if (!map) continue;
      present.add(pad.index);
      let state = this.states.get(pad.index);
      if (!state || state.id!==pad.id) {
        state={id:pad.id,ready:false,next:0};
        this.states.set(pad.index,state);
      }
      const hit = (n?:number) => n!==undefined && !!pad.buttons[n]?.pressed;
      const axis = (n?:number) => n===undefined ? 0 : pad.axes[n] ?? 0;
      const x=axis(map.horizontal), y=axis(map.vertical), zone=this.options.deadzone ?? .55;
      const stick = Math.max(Math.abs(x),Math.abs(y))<zone ? undefined
        : Math.abs(x)>Math.abs(y) ? x<0?'left':'right' : y<0?'up':'down';
      const command:MenuCommand|undefined = hit(map.home)||map.shortcut.every(hit) ? 'toggle'
        : hit(map.back)?'back':hit(map.confirm)?'confirm':directions.find(d=>hit(map[d])) ?? stick;
      if (!command) {
        state.ready=true;
        state.held=undefined;
        continue;
      }
      if (!state.ready) continue;
      if (state.held===command) {
        if (now<state.next) continue;
        state.next=now+110;
      } else {
        state.held=command;
        state.next=now+390;
      }
      if (command==='confirm'||command==='back'||command==='toggle') state.ready=false;
      event ??= {command,map,pad};
    }
    this.states.forEach((_,i)=>{if(!present.has(i))this.states.delete(i);});
    return event;
  }
}
