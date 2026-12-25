// Diagnostic only. Read actual resident pose slots without changing any draws.
// Never treat cache hits as proof of image equivalence or throughput.
export async function check(shapes=false){
  const {check:run}=await import('/morph-cost.js')
  const {CastBatch}=await import('/dist/actor-cast-batch.js')
  const prepare=CastBatch.prototype.prepare
  const batches=new Map()
  let measured=false
  CastBatch.prototype.prepare=function(entries,...args){
    const ready=prepare.call(this,entries,...args)
    if(!this.compact||!ready)throw Error('Expected a compact draw')
    const asset=entries[0].spec.asset
    if(!batches.has(asset)){
      const parts=[]
      for(const [k,mesh] of this.meshes.entries()){
        if(!mesh)continue
        const {index,attributes,morphAttributes}=mesh.geometry
        const indices=index?.count
        if(![46752,46236,15948,16368,9396].includes(indices))continue
        const weights=morphAttributes.position.length
        let affected=0
        for(let v=0;v<attributes.position.count;v++){
          if(morphAttributes.position.some(a=>a.getX(v)!==0||a.getY(v)!==0||a.getZ(v)!==0))affected++
        }
        parts.push({indices,affected,vertices:attributes.position.count,offset:this.offsets[k],weights,keys:new Set()})
      }
      if(parts.length!==3)throw Error('Expected body, swimwear and top')
      batches.set(asset,{asset,parts,seen:new WeakSet(),slots:new Map(),previous:new Set(),older:new Set(),
        peakRows:0,replacements:0,visits:0,fills:0,oneFrame:0,twoFrames:0})
    }
    const b=batches.get(asset)
    const stride=this.instances.data.length/this.count,poseWidth=this.poses.data.length/this.capacity
    const words=new Uint32Array(this.poses.data.buffer)
    const current=new Set()
    for(let i=0;i<this.count;i++){
      const row=this.instances.data[i*stride+16],placement=this.placements[row]
      current.add(placement)
      if(b.slots.has(row)&&b.slots.get(row)!==placement)b.replacements++
      b.slots.set(row,placement)
      if(measured){
        b.visits++
        if(b.previous.has(placement))b.oneFrame++
        else if(b.older.has(placement))b.twoFrames++
      }
      if(b.seen.has(placement))continue
      b.seen.add(placement)
      if(measured)b.fills++
      for(const part of b.parts){
        const start=row*poseWidth+part.offset
        part.keys.add(words.subarray(start,start+part.weights).join(','))
      }
    }
    // The repeated cast needs only this frame. Mixed alternates actor
    // phases, so the two most recent frames cover its next reuse.
    const rows=this.count===200?current.size:new Set([...current,...b.previous]).size
    b.peakRows=Math.max(b.peakRows,rows)
    b.older=b.previous
    b.previous=current
    return ready
  }
  try{
    return await run(false,()=>({
      frames:360,
      measure(i,render){measured=i>=60;return render()},
      report(){
        const data=Array.from(batches.values(),({asset,visits,fills,parts,peakRows,replacements,oneFrame,twoFrames})=>({
          asset,visits,fills,peakRows,replacements,oneFrame,twoFrames,
          parts:parts.map(({keys,indices,vertices,affected})=>({indices,vertices,affected,uniqueWeights:keys.size}))
        }))
        batches.clear()
        if(data.reduce((n,b)=>n+b.visits,0)!==60000)throw Error('Incomplete pose sample')
        for(const row of data){
          if(row.oneFrame+row.twoFrames+row.fills!==row.visits||!row.replacements)
            throw Error('Unexpected reuse distance or missing replacement')
        }
        return data
      },
      dispose(){}
    }),shapes)
  }finally{CastBatch.prototype.prepare=prepare}
}
