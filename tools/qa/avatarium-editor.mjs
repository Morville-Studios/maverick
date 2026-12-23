// Run only in a disposable Avatarium snapshot. Measure CPU submission inside
// the application's own strict test. Never count this as the uninstrumented run.
import {readFileSync,writeFileSync,unlinkSync,realpathSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {sep} from 'node:path'
import assert from 'node:assert/strict'

assert(realpathSync('.').split(sep).includes('.artifacts'))
const helper='./tests/lib/browser.mjs'
const desktop=process.argv.includes('--desktop')
const selected=desktop?'./tests/lib/maverick-desktop.mjs':helper
if(desktop){
  // Use the display's real refresh rate without overriding the clock, GPU or test limits.
  const source=readFileSync(helper,'utf8')
  assert.equal(source.split("'--headless',").length,2)
  writeFileSync(selected,source.replace("'--headless',",''),{flag:'wx'})
}
try{
  if(process.argv.includes('--blank'))await blank()
  else if(desktop)runEditor(readFileSync('check-body-edit.mjs','utf8').replace(helper,selected))
  else traceEditor()
}finally{if(desktop)unlinkSync(selected)}

async function blank(){
  const {openBrowser}=await import(new URL(selected,pathToFileURL(process.cwd()+sep)))
  const {send,run,close}=await openBrowser()
  try{
    await send('Emulation.setDeviceMetricsOverride',{width:1280,height:800,deviceScaleFactor:1,mobile:false})
    const times=await run(`(async()=>{
      if(location.href!=='about:blank')throw Error('Expected an empty tab')
      const timestamps=[]
      for(let i=0;i<=200;i++){
        const frame=await new Promise(requestAnimationFrame)
        timestamps.push([frame,performance.now()])
      }
      return timestamps.slice(20)
    })()`)
    const intervals=clock=>times.slice(1).map((pair,i)=>pair[clock]-times[i][clock]).sort((a,b)=>a-b)
    const gaps=intervals(0),elapsed=intervals(1)
    assert.equal(gaps.length,180)
    console.log({hz:180000/(times[180][0]-times[0][0]),median:gaps[90],p95:gaps[170],over17:gaps.filter(x=>x>17).length,
      callbackP95:elapsed[170],callbackMax:elapsed.at(-1),roundedLate:elapsed.filter(x=>Math.round(x)>17).length})
  }finally{await close()}
}

function traceEditor(){
  let src=readFileSync('check-body-edit.mjs','utf8')
  function add(needle,code){
    assert.equal(src.split(needle).length,2,needle)
    src=src.replace(needle,code)
  }
  add('    const result=render.call(this,scene)',`
      const view=this.view,submit=view.render
      let elapsed=0,entry,returned
      view.render=function(...args){
        const start=performance.now()
        entry??=start
        try{return submit.apply(this,args)}
        finally{returned=performance.now();elapsed+=returned-start}
      }
      let result
      const start=performance.now()
      try{result=render.call(this,scene)}
      finally{view.render=submit}
      if(live&&window.sampleCosts)window.sampleCosts.push([elapsed,performance.now()-start-elapsed,entry,returned])`)
  add('  const clear=gl.clear','  window.sampleCosts=[];const breakdown=[];const clear=gl.clear')
  add('ages.push(Math.round(performance.now()-inputs.get(fit)))',`const observed=performance.now(),input=inputs.get(fit)
        ages.push(Math.round(observed-input))
        const [cost,,entry,returned]=window.sampleCosts[ages.length-1]
        if(window.sampleCosts.length!==ages.length||!(input<=entry&&entry<=returned&&returned<=observed)){
          throw Error('Cannot align viewport and fit samples')
        }
        breakdown.push({before:entry-input,cost,submitted:returned-input,after:observed-returned})`)
  add('  return {playing,fitPath:',`
    const stats=values=>{
      const sorted=values.slice().sort((a,b)=>a-b)
      return [.5,.95,.99,1].map(q=>sorted[Math.ceil(q*sorted.length)-1])
    }
    if(!window.sampleCosts.length)throw Error('No live draws')
    const late=breakdown.filter((_,i)=>ages[i]>17)
    return {breakdown,late:late.length,lateBefore:late.filter(x=>Math.round(x.before)>17).length,
      lateAtReturn:late.filter(x=>Math.round(x.submitted)>17).length,
      submit:stats(window.sampleCosts.map(x=>x[0])),
      hostDraw:stats(window.sampleCosts.map(x=>x[1])),
      input:stats(ages),interval:stats(dt),playing,fitPath:`)
  runEditor(src)
}

function runEditor(src){
  const trial='.maverick-editor.mjs'
  writeFileSync(trial,src,{flag:'wx'})
  try{
    const result=spawnSync(process.execPath,[trial,'--resident','--audit-fits','--strict-fit'],{stdio:'inherit'})
    process.exitCode=result.status??1
  }finally{unlinkSync(trial)}
}
