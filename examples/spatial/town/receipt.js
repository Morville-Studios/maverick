// Keep at most six minutes at 90 Hz per continuous setting. Retain delayed GPU query results.
export function receipt(){
  const intervals=[],cpu=[],samples=[],rates=new Set()
  let elapsedMs=0,missed=0,known=0,dropped=0
  function distribution(list){
    const values=list.filter(Number.isFinite).sort((a,b)=>a-b)
    const at=p=>values[Math.ceil(p*values.length)-1]??null
    return {count:values.length,p50:at(.5),p95:at(.95),p99:at(.99),max:at(1)}
  }
  return {
    add(dt,hz,work){
      if(!(dt>0))return
      elapsedMs+=dt
      if(Number.isFinite(hz)&&hz>0){
        rates.add(hz)
        known++
        missed+=Math.max(0,Math.round(dt*hz/1000)-1)
      }
      if(intervals.length>=32400){dropped++;return}
      intervals.push(dt)
      cpu.push(work?.cpuMs)
      samples.push(work?.profile)
    },
    report(){
      return {elapsedMs,dropped,ratesHz:[...rates],intervalMs:distribution(intervals),cpuMs:distribution(cpu),
        gpuMs:distribution(samples.map(s=>s?.gpuMs)),draws:distribution(samples.map(s=>s?.draws)),
        triangles:distribution(samples.map(s=>s?.triangles)),
        estimatedMissed:known?missed:null,estimatedMissRate:known?missed/(known+missed):null,
        unknownRate:intervals.length+dropped-known}
    }
  }
}
