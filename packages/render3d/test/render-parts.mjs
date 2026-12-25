// Diagnostic only. Sample a rotating subset of the original instanced draws.
// GPU query boundaries can change scheduling. Never use this for frame pacing.
export async function check(shapes=false){
  const {check:run}=await import('/morph-cost.js')
  return run(false,gl=>{
    const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2')
    if(!timer)throw Error('GPU timer required')
    const draw=gl.drawElementsInstanced,pending=[],parts=[]
    let sample=-1,index=0
    gl.drawElementsInstanced=function(mode,count,type,offset,instances){
      const slot=index++
      if(sample<0||slot%12!==sample%12)return draw.call(gl,mode,count,type,offset,instances)
      const part=parts[slot]??={count,instances,samples:[]}
      if(part.count!==count||part.instances!==instances)throw Error('Draw order changed '+slot)
      const query=gl.createQuery()
      gl.beginQuery(timer.TIME_ELAPSED_EXT,query)
      try{return draw.call(gl,mode,count,type,offset,instances)}
      finally{gl.endQuery(timer.TIME_ELAPSED_EXT);pending.push({query,part})}
    }
    function poll(){
      if(gl.getParameter(timer.GPU_DISJOINT_EXT))throw Error('Invalid timer samples')
      while(pending.length&&gl.getQueryParameter(pending[0].query,gl.QUERY_RESULT_AVAILABLE)){
        const {query,part}=pending.shift()
        part.samples.push(gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6)
        gl.deleteQuery(query)
      }
    }
    return {
      measure(i,render){
        poll()
        sample=i-60
        index=0
        return render()
      },
      report(){
        poll()
        if(parts.length!==index||pending.length)throw Error('Incomplete draw profile')
        return parts.splice(0).map(({count,instances,samples},slot)=>{
          samples.sort((a,b)=>a-b)
          if(samples.length!==10)throw Error('Expected ten samples')
          return {slot,indices:count,instances,medianMs:(samples[4]+samples[5])/2,maxMs:samples[9]}
        })
      },
      dispose(){
        gl.drawElementsInstanced=draw
        for(const {query} of pending)gl.deleteQuery(query)
      }
    }
  },shapes)
}
