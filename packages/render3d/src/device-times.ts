export function percentiles(values:readonly number[]|undefined,interval=false){
  if(!Array.isArray(values)||values.length<30)return
  for(const v of values)if(!Number.isFinite(v)||v<0||(interval&&v===0))return
  const sorted=[...values].sort((a,b)=>a-b)
  return {p95:sorted[Math.ceil(sorted.length*.95)-1],p99:sorted[Math.ceil(sorted.length*.99)-1]}
}
