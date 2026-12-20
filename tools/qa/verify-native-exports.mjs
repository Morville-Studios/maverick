import {inflateRawSync} from 'node:zlib'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {renderWizardProject} from '../editor/project-wizard-files.mjs'

const require=createRequire(import.meta.url)
const hash=data=>createHash('sha256').update(data).digest('hex')

async function exportWeb(root){
  let handler
  const {maverickIdeService}=require(path.join(root,'tools/editor/ide-service.cjs'))
  maverickIdeService().configureServer({config:{root},middlewares:{use(fn){handler=fn}}})
  const server=http.createServer((req,res)=>handler(req,res,()=>res.writeHead(404).end()))
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  try{
    const origin='http://127.0.0.1:'+server.address().port
    const response=await fetch(origin+'/__maverick/ide/export',{method:'POST',
      headers:{Origin:origin,'X-Maverick-Ide':'1','Content-Type':'application/json'},body:'{"kind":"web"}'})
    if(!response.ok)throw Error(await response.text())
    return Buffer.from(await response.arrayBuffer())
  }finally{server.closeAllConnections();server.close()}
}

// Serve only the entries in the real IDE web archive. A missing import
// cannot accidentally resolve through the development server.
function mount(zip,prefix,routes){
  let cursor=0
  while(zip.readUInt32LE(cursor)===0x04034b50){
    const method=zip.readUInt16LE(cursor+8)
    assert.ok(method===0||method===8)
    const length=zip.readUInt32LE(cursor+18),n=zip.readUInt16LE(cursor+26)
    const start=cursor+30+n+zip.readUInt16LE(cursor+28)
    const name=zip.subarray(cursor+30,cursor+30+n).toString()
    const data=zip.subarray(start,start+length)
    routes.set(prefix+name,method===8?inflateRawSync(data):data)
    cursor=start+length
  }
  assert.equal(zip.readUInt32LE(cursor),0x02014b50)
}

const fixture=`
import {MyGame} from './game/MyGame'
import {Lighting2D,ParticleEmitter} from 'maverick'
const game=new MyGame()
const lights=new Lighting2D({ambientAlpha:.65,ambientColor:'#050814'})
lights.addLight({id:'red',x:164,y:150,radius:110,color:'#ff6600',intensity:.8})
lights.addLight({id:'blue',x:250,y:140,radius:100,color:'#2277ff',intensity:.6})
const dust=new ParticleEmitter({maxParticles:64,lifetime:4,size:5})
const draw=game.onDraw.bind(game)
game.onDraw=(dt,perf)=>{
  const v=game.Viewport
  draw(dt,perf)
  if(location.search==='?effects'){
    v.drawRect(20,72,290,170,'#65789a')
    v.setBlendMode('multiply')
    v.drawRect(20,72,80,90,'#92ef97')
    v.setBlendMode('additive')
    dust.draw(v)
    v.setBlendMode('normal')
    lights.draw(v)
    v.drawText('Maverick 日本語',{x:16,y:300},{size:'18px',family:'sans-serif',color:'#fff'})
    v.setPostProcess({vignette:.72})
  }
}
const canvas=game.mount(document.getElementById('game-root')!)
canvas.focus()
let seed=111
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
dust.emit(184,136,64)
dust.update(.42)
Object.assign(window,{game})
`

async function snapshot(reference){
  const ref=new Image()
  if(reference){ref.src=reference;await ref.decode()}
  const game=window.game,c=document.querySelector('canvas')
  const trace=[]
  for(let i=0;i<24;i++){
    if(i===5||i===17)c.dispatchEvent(new KeyboardEvent(i===5?'keydown':'keyup',{key:'ArrowRight',code:'ArrowRight',bubbles:true}))
    game.step(1/60)
    trace.push([game.Scenes.Current.Id,game.Input.isActionPressed('right')])
  }
  const png=c.toDataURL()
  const gl=c.getContext('webgl2')
  const buffer=document.createElement('canvas')
  buffer.width=c.width;buffer.height=c.height
  const ctx=buffer.getContext('2d')
  function pixels(source){
    ctx.clearRect(0,0,c.width,c.height)
    ctx.drawImage(source,0,0)
    return ctx.getImageData(0,0,c.width,c.height).data
  }
  const a=pixels(c)
  let error=0,large=0
  if(reference){
    const b=pixels(ref)
    for(let i=0;i<b.length;i+=4){
      let peak=0
      for(let k=0;k<4;k++){
        const delta=k===3?Math.abs(a[i+k]-b[i+k]):Math.abs(a[i+k]*a[i+3]-b[i+k]*b[i+3])/255
        error+=delta
        peak=Math.max(peak,delta)
      }
      if(peak>12)large++
    }
  }
  const result={trace,png,backend:game.Viewport.ActiveRenderer,gl:gl?.getError(),surfaces:document.querySelectorAll('canvas').length,
    mean:error/a.length,fraction:large/(a.length/4)}
  game.unmount()
  return result
}

export async function verifyExports({root,out,open,evaluate,send,routes,results,errors}){
  const cli=process.env.npm_execpath??path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js')
  const npm=(cwd,...args)=>execFileSync(process.execPath,[cli,...args],{cwd,encoding:'utf8'}).trim()
  const archives=[root,path.join(root,'packages/render3d')].map(dir=>{
    const file=npm(dir,'pack','--silent','--ignore-scripts','--pack-destination',out)
    return path.join(out,file)
  })
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'tools/editor/new-project-template.json')))
  await send('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=()=>1'})
  for(const template of ['blank','starter','platformer','top-down','isometric','visual-game']){
    const options={template,projectId:'probe',projectName:'probe',width:640,height:360}
    const project=renderWizardProject(manifest,{...options,renderer:'three'})
    const dir=path.join(out,template)
    for(const {path:name,bytes} of project.files){
      const file=path.join(dir,name)
      fs.mkdirSync(path.dirname(file),{recursive:true})
      fs.writeFileSync(file,bytes)
    }
    for(const name of project.directories)fs.mkdirSync(path.join(dir,name),{recursive:true})
    fs.mkdirSync(path.join(dir,'vendor'))
    for(const archive of archives)fs.copyFileSync(archive,path.join(dir,'vendor',path.basename(archive)))
    npm(dir,'install','--no-audit','--no-fund','--ignore-scripts')
    fs.writeFileSync(path.join(dir,'src/main.ts'),fixture)
    const game=path.join(dir,'src/game/MyGame.ts')
    const classic=renderWizardProject(manifest,options)
    const refs={}
    for(const native of [false,true]){
      const source=(native?project:classic).files.find(file=>file.path==='src/game/MyGame.ts')
      fs.writeFileSync(game,source.bytes)
      const name=template+(native?'-native':'-canvas')
      const zip=await exportWeb(dir)
      const prefix='/nested/'+name+'/'
      mount(zip,prefix,routes)
      for(const variant of ['', '?effects']){
        await open(prefix+'index.html'+variant)
        await new Promise(resolve=>setTimeout(resolve,300))
        assert.deepEqual(errors,[])
        const {png,...result}=await evaluate('('+snapshot.toString()+')('+JSON.stringify(refs[variant]?.png??null)+')')
        assert.equal(result.surfaces,1)
        assert.equal(result.backend,native?'external':'canvas2d')
        if(native){
          assert.equal(result.gl,0)
          assert.deepEqual(result.trace,refs[variant].trace)
        }else refs[variant]={png,...result}
        const key=name+(variant?'-effects':'')
        const image=Buffer.from(png.split(',')[1],'base64')
        fs.writeFileSync(path.join(out,key+'.png'),image)
        results.workloads[key]={...result,zip:hash(zip),bytes:zip.length}
        results.frames[key]=hash(image)
        console.log(key,result.mean,result.fraction)
        fs.writeFileSync(path.join(out,'exports.json'),JSON.stringify(results,null,2))
        assert.ok(result.mean<2&&result.fraction<.02,key+' pixel mismatch')
      }
    }
  }
  assert.deepEqual(errors,[])
}
