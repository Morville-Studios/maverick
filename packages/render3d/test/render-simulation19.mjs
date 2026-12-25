// Serial, query and existing worker baseline before changing the scheduler.
export async function check(){
  const {EntityQueries,runBrowserJobs}=await import('/browser.js')
  function update({input:{first,values}}){
    for(let i=0;i<values.length;i+=4){
      const id=first+i/4
      values[i]+=values[i+1]/120
      values[i+2]=Math.max(0,values[i+2]-1)
      values[i+3]=(values[i+3]+(id%3===0?2:1))%100
    }
    return values
  }
  const url=URL.createObjectURL(new Blob(['onmessage=e=>postMessage(('+update+')(e.data))'],{type:'text/javascript'}))
  const report=[]
  try{
    for(const count of [1000,10000]){
      const q=new EntityQueries(),data=new Float32Array(count*4)
      for(let i=0;i<count;i++){
        q.set(String(i),['motion','projectile','score'])
        data.set([i,i%9-4,30+i%90,i%100],i*4)
      }
      const filter={all:['motion','projectile','score']}
      let expected
      for(const mode of ['serial','queries','jobs','workers']){
        const values=data.slice(),times=[]
        let launches=0
        for(let t=0;t<64;t++){
          const start=performance.now()
          if(mode==='serial')update({input:{values,first:0}})
          else if(mode==='queries'){
            for(const id of q.query(filter)){
              const i=Number(id)
              update({input:{values:values.subarray(4*i,4*i+4),first:i}})
            }
          }else{
            const tasks=[0,count/2].map(first=>({id:String(first),input:{first,values:values.slice(first*4,(first+count/2)*4)}}))
            const worker=mode==='workers'?()=>{launches++;return new Worker(url)}:undefined
            const parts=await runBrowserJobs(tasks,worker?()=>{throw Error('Worker unavailable')}:update,{worker})
            for(const [first,part] of parts)values.set(part,Number(first)*4)
          }
          if(t>=4)times.push(performance.now()-start)
        }
        if(!expected)expected=values
        if(!expected.every((n,i)=>values[i]===n))throw Error('Divergent '+mode)
        times.sort((a,b)=>a-b)
        report.push({count,mode,p95:times[56],p99:times[59],launches,storage:values.byteLength,
          clonedBytesPerUpdate:launches?2*values.byteLength:0})
      }
    }
    return report
  }finally{URL.revokeObjectURL(url)}
}
