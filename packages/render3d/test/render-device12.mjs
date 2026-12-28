// Run only outside other benchmark windows. This checks availability and
// series integrity, never hardware qualification or a specific grade.
export async function check(){
  const {inspectDevice3D,describeDevice,testDevice3D}=await import('@morvillestudios/maverick/production')
  const hints=await inspectDevice3D()
  if(typeof hints.workers!=='boolean'||typeof hints.simd!=='boolean'||!hints.webgl2)throw Error('Missing capabilities')
  const result=[]
  for(const backend of ['webgl2','webgpu']){
    if(backend==='webgpu'&&!hints.webgpu)continue
    const score=await testDevice3D({backend,width:320,height:180,hz:60,memoryLimitBytes:0})
    const graphics=score.samples.filter(s=>s.resource==='graphics')
    const display=describeDevice(score,undefined,hints)
    if(!graphics.length||!display.details.some(line=>line.includes('Frame delivery')))throw Error('Missing delivery')
    for(const s of graphics){
      if(s.framesMs.length!==32||s.gpuMs&&(s.gpuMs.length<30||s.gpuMs.some(v=>!Number.isFinite(v)||v<0)))
        throw Error('Invalid timing series')
    }
    result.push({backend,frames:graphics.map(s=>s.framesMs.length),gpu:graphics.map(s=>s.gpuMs?.length??0)})
  }
  return {hints,result}
}
