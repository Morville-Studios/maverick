export const route: readonly string[]
export function initialRelay(): {progress:number,checkpoint:number,attempts:number,deadline:number,last:string}
export function advance(state:ReturnType<typeof initialRelay>,cue:string,tick:number):void
