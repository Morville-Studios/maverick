// Local only. node tools/qa/strict14.mjs <disposable npm install directory>
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {createRequire} from 'node:module'
import {join,resolve} from 'node:path'
import {build} from 'vite'
import {installedRenderer} from './installed-browser13.mjs'
import {withGameBrowser} from './with-game-browser.mjs'

// Installed before navigation. Count attempts even when the request returns null.
function instrument(){
  const audit=window.audit={contexts:new Set(),requests:{},raster:[],reads:0}
  for(const cls of [HTMLCanvasElement,globalThis.OffscreenCanvas]){
    if(!cls)continue
    const original=cls.prototype.getContext
    cls.prototype.getContext=function(type,...args){
      const key=cls.name+'.'+type
      audit.requests[key]=(audit.requests[key]??0)+1
      if(type==='2d')audit.raster.push(new Error(key).stack)
      const result=original.call(this,type,...args)
      if(result)audit.contexts.add(result)
      return result
    }
  }
  const read=WebGL2RenderingContext.prototype.readPixels
  WebGL2RenderingContext.prototype.readPixels=function(...args){
    audit.reads++
    return read.apply(this,args)
  }
}

async function check(Game,FrameProfiler3D,UIVirtualGrid){
  const {audit}=window,canvas=document.querySelector('canvas')
  const verify=(ok,reason)=>{if(!ok)throw Error(reason+' '+JSON.stringify(audit.requests)+' '+audit.raster[0])}
  const frame=()=>new Promise(done=>requestAnimationFrame(done))
  const result={requests:audit.requests,frames:0}
  // Fixed 8x8 bit masks, no system fonts or runtime font rasterizer. Verify
  // every pixel of five slots in both immediate and declarative labels.
  const letters='Aア가门門'
  const rows=[
    [24,36,66,66,126,66,66,0],
    [0,126,2,20,24,16,32,0],
    [4,116,20,23,20,36,68,4],
    [64,46,66,66,66,66,70,0],
    [238,170,238,170,238,130,134,0]
  ]
  const image=new ImageData(40,8),glyphs={}
  rows.forEach((lines,k)=>{
    glyphs[letters[k]]={crop:[k*8,0,8,8],advance:8}
    lines.forEach((bits,y)=>{
      for(let x=0;x<8;x++)if(bits&(128>>x)){
        const i=4*(40*y+k*8+x)
        image.data.fill(255,i,i+4)
      }
    })
  })
  const atlas={image,size:8,ascent:7,descent:1,glyphs}
  const viewOptions={strictGPU:true,glyphs:(_,stroke)=>stroke?undefined:atlas}
  const config={name:'Strict',viewport:{width:320,height:180,dpr:1,viewOptions}}
  class Managed extends Game{onReady(){}onDisengaged(){}}
  async function mounted(first){
    const game=new Managed(config)
    try{
      game.mount(canvas,{deferStart:true})
      const vp=game.Viewport,view=vp.Three,d=vp.Draw
      const gl=canvas.getContext('webgl2')
      verify(gl&&view?.status==='ready','WebGL2 unavailable')
      const dbg=gl.getExtension('WEBGL_debug_renderer_info')
      result.renderer=gl.getParameter(dbg?.UNMASKED_RENDERER_WEBGL??gl.RENDERER)
      const meter=new FrameProfiler3D(view,60,true)
      meter.observeGame()
      function draw(angle=0){
        vp.draw3D({
          camera:{kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.8},
          nodes:[{id:'tile',shape:'box',rotation:[0,angle,0],color:0x11aadd}],
          overlays:[{width:320,height:180,items:[
            {x:0,y:0,width:64,height:32,color:0},
            {x:4,y:4,width:40,height:8,text:letters,font:'8px UI',smoothing:false}
          ]}]
        })
        d.save()
        d.font='8px UI';d.fillStyle='white';d.imageSmoothingEnabled=false
        verify(d.measureText(letters).width===40,'glyph advances')
        d.fillText(letters,4,27)
        const light=d.createRadialGradient(95,30,0,95,30,20)
        light.addColorStop(0,'#ff0000');light.addColorStop(1,'rgb(0 0 255)')
        d.fillStyle=light
        d.beginPath();d.arc(95,30,20,0,Math.PI*2);d.clip()
        d.fillRect(75,10,40,40)
        d.restore()
        vp.flush()
        result.frames++
      }
      function sample(){
        draw()
        const pixels=new Uint8Array(320*180*4)
        gl.readPixels(0,0,320,180,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        verify(!gl.getError(),'WebGL error')
        const index=(x,y)=>4*((179-y)*320+x)
        for(const y0 of [4,20])for(let y=0;y<8;y++)for(let x=0;x<40;x++){
          const n=index(4+x,y0+y)
          const expected=image.data[4*(y*40+x)]
          for(let c=0;c<3;c++)verify(Math.abs(pixels[n+c]-expected)<=1,'glyph pixel '+[x,y0+y,c,pixels[n+c],expected])
        }
        verify(pixels[index(95,30)]>220&&pixels[index(112,30)+2]>190,'gradient')
        verify(pixels[index(160,90)+2]>80,'world hidden')
        verify(audit.contexts.size===1&&!audit.raster.length,'Unexpected rendering context')
      }
      sample()
      if(!first)return
      let missing=false
      try{d.fillText('?',0,0)}catch(error){missing=/Missing atlas glyph/.test(error.message)}
      verify(missing,'missing glyph was accepted')
      const reads=audit.reads
      for(let i=0;i<60;i++){
        await frame()
        meter.noteInput()
        draw(i*.04)
      }
      const {samples,p95Ms,p99Ms,gpu,inputToSubmit}=meter.report()
      verify(samples.length===60&&samples.every(s=>s.commands?.fullSizeUploads===0&&s.draws>0),'submission counts')
      verify(audit.reads===reads,'readback during tilt')
      result.tilt={frames:samples.length,reads:audit.reads-reads,p95Ms,p99Ms,gpu,inputToSubmit,
        uploads:samples.reduce((n,s)=>n+s.commands.uploads,0),fullSizeUploads:0,
        peakTextures:Math.max(...samples.map(s=>s.textures)),peakDraws:Math.max(...samples.map(s=>s.draws))}
      // Reuse a fixed pair of GPU pages. Move past the viewport and back,
      // then select the first cell using the same logical coordinates.
      let selected=-1,cells=0
      const pages=[view.createScreenImage(96,64),view.createScreenImage(96,64)]
      const grid=new UIVirtualGrid({id:'collection',count:10000,columns:3,rowHeight:16,
        bounds:{x:112,y:58,width:96,height:64},onActivate:i=>selected=i,
        drawItem(view,i,r){
          cells++
          view.drawRect(r.x,r.y,r.width,r.height,i%2?'#132837':'#04c2dd')
        }})
      try{
        const elapsed=[]
        for(let i=0;i<24;i++){
          await frame()
          const start=performance.now(),forward=i%2===0
          grid.onPointerDown(116,forward?110:62)
          grid.onPointerMove(116,forward?62:110)
          grid.onPointerUp(116,forward?62:110)
          cells=0
          const tile=d.paintLayer(pages[i%2],brush=>{
            brush.translate(-112,-58)
            grid.draw({Draw:brush,drawRect(x,y,w,h,color){brush.fillStyle=color;brush.fillRect(x,y,w,h)}})
          })
          d.drawImage(tile,112,58,96,64)
          vp.flush()
          verify(cells===12,'unbounded grid draw')
          grid.onPointerDown(116,62);grid.onPointerUp(116,62)
          verify(selected===(forward?9:0),'stale grid target')
          elapsed.push(performance.now()-start)
        }
        verify(audit.reads===reads,'readback while scrolling')
        result.swipes={coldMs:elapsed[0],warmMaxMs:Math.max(...elapsed.slice(2)),count:elapsed.length,cells}
      }finally{for(const page of pages)page.dispose()}
      vp.resize(640,360);draw();vp.resize(320,180);sample()
      const still=d.snapshot({width:80,height:45,blur:1,grayscale:true})
      const loss=gl.getExtension('WEBGL_lose_context')
      verify(loss,'Missing loss extension')
      async function transition(name,invoke){
        await new Promise((ok,fail)=>{
          const clean=()=>{clearTimeout(timer);canvas.removeEventListener(name,done)}
          const done=()=>{clean();ok()}
          const timer=setTimeout(()=>{clean();fail(Error(name))},5000)
          canvas.addEventListener(name,done,{once:true})
          try{invoke()}catch(error){clean();fail(error)}
        })
      }
      await transition('webglcontextlost',()=>loss.loseContext())
      verify(!still.valid&&view.status==='lost','stale capture')
      await new Promise(ok=>setTimeout(ok,100))
      await transition('webglcontextrestored',()=>loss.restoreContext())
      verify(view.status==='ready','restore')
      still.dispose()
      sample()
    }finally{game.unmount()}
  }
  await mounted(true)
  await mounted(false)
  verify(audit.contexts.size===1&&!audit.raster.length&&document.querySelectorAll('canvas').length===1,'context count')
  return {...result,contexts:audit.contexts.size,rasterRequests:audit.raster.length,letters}
}

const consumer=process.argv[2]
const {modules,version}=await installedRenderer(consumer)
const root=resolve(consumer)
const pkg='@morvillestudios/maverick'
const installed=createRequire(join(root,'package.json'))
assert.equal(installed.resolve(pkg+'/strict-build'),join(modules,pkg,'tools/strict-build.cjs'))
const {strictThreePlugin}=installed(pkg+'/strict-build')
const integrity=JSON.parse(await readFile(join(root,'package-lock.json'),'utf8')).packages['node_modules/'+pkg].integrity
const dir=await mkdtemp(join(root,'strict14-'))
let code
try{
  const entry=join(dir,'probe.js')
  await writeFile(entry,`import {Game,UIVirtualGrid} from '${pkg}'
import {FrameProfiler3D} from '${pkg}/production'
export const run=()=>(${check})(Game,FrameProfiler3D,UIVirtualGrid)`)
  const buildResult=await build({configFile:false,root:dir,publicDir:false,logLevel:'error',
    plugins:[strictThreePlugin()],build:{write:false,target:'es2022',lib:{entry,fileName:'probe',formats:['es']},
      rollupOptions:{output:{codeSplitting:false}}}})
  const chunks=[buildResult].flat().flatMap(out=>out.output).filter(c=>c.type==='chunk')
  const paths=chunks.flatMap(c=>Object.keys(c.modules)).filter(id=>/^(?:[A-Za-z]:)?[/\\]/.test(id))
    .map(id=>resolve(id.split('?')[0]).replaceAll('\\','/'))
  const base=modules.replaceAll('\\','/')+'/'
  assert(paths.some(id=>id.startsWith(base+pkg+'/')),'No isolated engine')
  assert(paths.some(id=>id.startsWith(base+'three/')),'No isolated Three')
  for(const id of paths)assert(id.startsWith(root.replaceAll('\\','/')+'/'),'Unexpected module '+id)
  code=chunks.find(chunk=>chunk.isEntry).code
}finally{await rm(dir,{recursive:true,force:true,maxRetries:3})}

const server=createServer((req,res)=>{
  if(req.url==='/probe.js'){
    res.setHeader('Content-Type','text/javascript')
    return res.end(code)
  }
  res.setHeader('Content-Type','text/html;charset=utf-8')
  res.end('<!doctype html><title>Strict GPU</title><canvas width="320" height="180"></canvas>')
})
await withGameBrowser(server,async({send,open,evaluate,errors})=>{
  await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+instrument+')()'})
  await open('/')
  const {product}=await send('Browser.getVersion')
  const report=await evaluate("import('/probe.js').then(m=>m.run())")
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({version,integrity,product,sha256:createHash('sha256').update(code).digest('hex'),...report}))
},{timeout:90000,requestTimeout:60000})
