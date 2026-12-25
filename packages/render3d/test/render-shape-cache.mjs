export async function check(allFrames=false){
  const {check:run}=await import('/morph-cost.js')
  return run(allFrames,undefined,true)
}
