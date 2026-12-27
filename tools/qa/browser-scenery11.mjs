// Exercise the actual Town scenery against the installed candidate.
import {build} from 'vite'
import {mkdtempSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import assert from 'node:assert/strict'

const root=mkdtempSync(resolve('.artifacts/scenery-'))
const entry=join(root,'check.js')
writeFileSync(entry,`
import * as T from '../../examples/spatial/node_modules/three/build/three.module.js'
import {square} from '../../examples/spatial/town/square.js'
document.body.textContent=JSON.stringify((${measure})(T,square))
`)
await build({root,configFile:false,logLevel:'error',build:{lib:{entry,formats:['iife'],name:'Test',fileName:()=> 'check.js'}}})
writeFileSync(join(root,'dist/index.html'),'<body><script src="check.js"></script>')
const binary=process.env.CHROME_BIN??(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome')
const {stdout}=await promisify(execFile)(binary,['--headless=new','--no-first-run','--edge-skip-compat-layer-relaunch',
  '--user-data-dir='+join(root,'browser'),'--dump-dom',join(root,'dist/index.html')],{windowsHide:true,timeout:60000})
const rows=JSON.parse(stdout.match(/<body>(.*?)<\/body>/s)[1])
console.table(rows)
for(const {baseline,batched,mean,above12} of rows){
  assert.ok(batched<baseline)
  assert.ok(mean<=2&&above12<=.01)
}

function measure(T,square){
  const gl=new T.WebGLRenderer(),width=960,height=540
  gl.setSize(width,height)
  const ctx=gl.getContext(),camera=new T.PerspectiveCamera(66,width/height,.04,80)
  const scenes=[false,true].map(enable=>{
    const scene=new T.Scene(),light=new T.DirectionalLight(0xffffff,2.15)
    light.position.set(5,9,5)
    scene.add(square(enable).root,light,new T.AmbientLight(0xffffff,1.65))
    return scene
  })
  const results=[]
  for(const [x,z] of [[0,5],[-4,1],[4,1],[0,-4]]){
    camera.position.set(x,1.64,z)
    camera.lookAt(0,1.64,0)
    const [a,b]=scenes.map(scene=>{
      gl.render(scene,camera)
      const pixels=new Uint8Array(width*height*4)
      ctx.readPixels(0,0,width,height,ctx.RGBA,ctx.UNSIGNED_BYTE,pixels)
      return {pixels,calls:gl.info.render.calls}
    })
    let error=0,changed=0
    for(let i=0;i<a.pixels.length;i+=4){
      let peak=0
      for(let k=0;k<3;k++){
        const d=Math.abs(a.pixels[i+k]-b.pixels[i+k])
        error+=d
        peak=Math.max(peak,d)
      }
      if(peak>12)changed++
    }
    results.push({x,z,baseline:a.calls,batched:b.calls,mean:error/(width*height*3),above12:changed/(width*height)})
  }
  gl.dispose()
  return results
}
