/** Optional Three.js room player hook. The simulation calls this once per fixed tick. */
export function roomInput(
  _actor: {readonly id:string},
  _tick: number,
  input: {x?:number; z?:number; run?:boolean; jump?:boolean},
) {
  return input;
}
