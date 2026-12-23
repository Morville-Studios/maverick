import assert from 'node:assert/strict'

const distance=(a,i,b,j)=>Math.hypot(a[i]-b[j],a[i+1]-b[j+1],a[i+2]-b[j+2])
export function metrics(rest,indices,positions){
  assert.equal(rest.length,positions.length)
  assert(positions.every(Number.isFinite))
  const edges=new Set()
  let sum=0,count=0,compress=0,expand=0
  for(let i=0;i<indices.length;i++){
    const a=indices[i],b=indices[i%3===2?i-2:i+1]
    const key=Math.min(a,b)*rest.length+Math.max(a,b)
    if(edges.has(key))continue
    edges.add(key)
    const length=distance(rest,3*a,rest,3*b)
    if(length<1e-6)continue
    const delta=distance(positions,3*a,positions,3*b)-length
    count++;sum+=delta*delta
    compress=Math.min(compress,delta/length);expand=Math.max(expand,delta/length)
  }
  assert(count>0)
  return {count,rmsMm:Math.sqrt(sum/count)*1000,maxShortening:-compress,maxExtension:expand}
}
export function displacement(a,b){
  assert.equal(a.length,b.length)
  let peak=0,sum=0
  for(let i=0;i<a.length;i+=3){
    const d=distance(a,i,b,i)*1000
    peak=Math.max(peak,d);sum+=d*d
  }
  return {peak,rms:Math.sqrt(sum/(a.length/3))}
}
