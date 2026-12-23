// Run only in an isolated host. Repeat the unmodified kick test separately.
import {readFileSync,writeFileSync,unlinkSync,realpathSync} from 'node:fs'
import assert from 'node:assert/strict'
import {sep} from 'node:path'
import {randomUUID} from 'node:crypto'
import {pathToFileURL} from 'node:url'

function observe(){
  const now=()=>performance.now()
  const state=window.maverickFirstDraw={tasks:[],logCalls:0,logMs:0,links:0}
  new PerformanceObserver(list=>{
    for(const task of list.getEntries())state.tasks.push([task.startTime,task.duration])
  }).observe({type:'longtask',buffered:true})
  const proto=WebGL2RenderingContext.prototype
  const methods=['getProgramInfoLog','linkProgram','drawElements','drawElementsInstanced','drawArrays','drawArraysInstanced']
  const originals=new Map()
  for(const method of methods){
    const original=proto[method]
    originals.set(method,original)
    proto[method]=function(...args){
      if(this.canvas.id!=='gl-canvas')return original.apply(this,args)
      const start=now(),result=original.apply(this,args)
      if(method==='getProgramInfoLog'){
        state.logMs+=now()-start
        state.logCalls++
      }else if(method==='linkProgram'){
        state.links++
        state.firstLink??=start
      }else if(!state.firstDraw&&this.getParameter(this.DRAW_FRAMEBUFFER_BINDING)===null){
        state.firstDraw=now()
        requestAnimationFrame(()=>{
          state.nextFrame=now()
          for(const [key,fn] of originals)proto[key]=fn
          state.parallel=!!this.getExtension('KHR_parallel_shader_compile')
          const ext=this.getExtension('WEBGL_debug_renderer_info')
          state.renderer=this.getParameter(ext?.UNMASKED_RENDERER_WEBGL??this.RENDERER)
        })
      }
      return result
    }
  }
}

assert(realpathSync('.').split(sep).includes('.artifacts'))
const id='trace-'+randomUUID(),helper='tests/lib/'+id+'.mjs',script='tests/'+id+'.mjs'
const test=readFileSync('tests/kick-browser.mjs','utf8')
const runner=readFileSync('tests/lib/editor.mjs','utf8')
const navigate="await send('Page.navigate'"
assert.equal(runner.split(navigate).length,2)
assert.equal(test.split('./lib/editor.mjs').length,2)
const source=runner.replace(navigate,`await send('Page.enable')
    await send('Page.addScriptToEvaluateOnNewDocument',{source:${JSON.stringify('('+observe.toString()+')()')}})
    ${navigate}`)
writeFileSync(helper,source,{flag:'wx'})
try{
  const kick=test.replace('./lib/editor.mjs','./lib/'+id+'.mjs')
  assert.equal(kick.split(' assert(peak<1000)').length,2)
  writeFileSync(script,kick.replace(' assert(peak<1000)',` const state=await run('window.maverickFirstDraw')
 assert(state.nextFrame>0)
 console.log(JSON.stringify(state))
 assert(peak<1000)`),{flag:'wx'})
  try{await import(pathToFileURL(script).href)}finally{unlinkSync(script)}
}finally{unlinkSync(helper)}
