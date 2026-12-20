// Exercise the packed public API against a read-only Avatarium source snapshot.
// Only HTTP responses are adapted. No host server, project directory or save API.
import fs from 'node:fs'
import path from 'node:path'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
import {build} from 'vite'

const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const json=file=>JSON.parse(fs.readFileSync(file,'utf8'))

async function consumer(root,out,report){
  assert.ok(!process.env.MAVERICK_ROOT,'Run without MAVERICK_ROOT')
  const dir=path.join(out,'consumer')
  fs.mkdirSync(dir)
  fs.writeFileSync(path.join(dir,'package.json'),'{"private":true,"type":"module"}')
  const npm=process.env.npm_execpath??path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js')
  const archives=[]
  const names=[]
  for(const pkg of [root,path.join(root,'packages/render3d')]){
    const {name,version}=json(path.join(pkg,'package.json'))
    const filename=name.replace('@','').replace('/','-')+'-'+version+'.tgz'
    const bytes=fs.readFileSync(path.join(root,'.artifacts/native-kit',filename))
    fs.writeFileSync(path.join(dir,filename),bytes)
    archives.push('./'+filename)
    names.push(name)
    report.packages[name]={version,sha256:sha(bytes),bytes:bytes.length}
  }
  const run=args=>execFileSync(process.execPath,args,{cwd:dir,stdio:'pipe'})
  run([npm,'install','--offline','--ignore-scripts','--no-fund','--no-audit','--save-dev','--save-exact',...archives])
  for(const name of names){
    const location=path.join(dir,'node_modules',name)
    assert.equal(fs.realpathSync(location),fs.realpathSync(dir)+path.sep+path.join('node_modules',name))
    assert.equal(json(path.join(location,'package.json')).version,report.packages[name].version)
  }
  run(['--input-type=module','-e',`import {Game} from '${names[0]}';import {mountViewport} from '${names[1]}';
    if(typeof Game!=='function'||typeof mountViewport!=='function')throw Error('Invalid imports')`])
  const entry=path.join(dir,'entry.mjs')
  fs.writeFileSync(entry,`export {mountViewport} from '${names[1]}'`)
  const bundle=await build({root:dir,configFile:false,logLevel:'error',build:{
    lib:{entry,formats:['es']},write:false,rollupOptions:{output:{codeSplitting:false}}
  }})
  const [chunk]=[bundle].flat().flatMap(b=>b.output)
  assert.equal(chunk.type,'chunk')
  assert.deepEqual([...chunk.imports,...chunk.dynamicImports],[])
  return Buffer.from(chunk.code)
}

function replace(source,from,to){
  const result=source.replace(from,to)
  assert.notEqual(result,source,'Avatarium fixture changed at '+String(from).slice(0,60))
  return result
}

// Use the host's evaluated meshes, animation palette, camera and material
// conversion. The old renderer module is unavailable on the candidate route.
function candidate(main,preview){
  main=replace(main,"import { Renderer, STUDIO_BUILD } from './renderer.js';",`
    import {mountViewport} from '/viewport/index.js'
    const STUDIO_BUILD='package probe'
    const view=mountViewport(document.querySelector('#stage'),{studio:true})
    view.canvas.id='gl-canvas'`)
  main=replace(main,/const renderer = new Renderer\(.*;/,`
    const renderer={canvas,materials:{},textures:{},uploadMesh:m=>({...m,indexCount:m.indices.length}),
      updateDynamicMesh(){},disposeMesh(){},render(frame){
        if(frame.portrait)return preview.draw(frame,characterView.raw,undefined,frame.target,0,this.clayMode)
        if(!frame.actors)throw Error('Unexpected fallback')
        preview.draw(frame,characterView.raw,undefined,[0,.85,0],Math.PI/4,false)
      }}`)
  main=replace(main,'createPreview(options,definition)','createPreview(options,definition,view)')
  const conversions=preview.slice(preview.indexOf('  function updateIris'),preview.indexOf('  function draw('))
  assert.ok(conversions.includes('function part(')&&conversions.includes('function lines('))
  const module=`import {surfaceOf} from './surface.js'
    import {tintIris} from './iris.js'
    export function createPreview(options,definition,view){
      let irisKey,iris,disposed=false,raw,parts,segments
      const fallback=e=>{throw e}
      ${conversions}
      function diagnostics(frame){
        if(frame.ragdollLines)return Float32Array.from(frame.ragdollLines.filter((_,i)=>i%6<3))
        if(!frame.showSkeleton)return
        const bones=frame.skeleton.bones
        if(typeof frame.showSkeleton!=='string')return lines(bones)
        const fingers=bones.filter(b=>b.name.endsWith('_'+frame.showSkeleton)&&/^(thumb|index|middle|ring|pinky)_/.test(b.name))
        if(!fingers.length)throw Error('No finger joints')
        return lines([bones[0],...fingers])
      }
      function draw(frame,meshes,changed,target,fov,clay){
        if(raw!==meshes){parts=meshes.map(part);raw=meshes}
        view.resize(frame.width,frame.height)
        const live={parts,grayscale:!!frame.gray,changed,palette:frame.boneMatrices,wireframe:frame.wireframe,
          segments:diagnostics(frame),
          style:clay?'clay':frame.cel?'cel':'material',
          instances:frame.actors?.map(a=>({model:a.matrix,palette:a.bones}))}
        window.actorCount=live.instances?.length??0
        const stats=view.render({nodes:[],live,ambient:frame.studioMode?1:.65,
          background:frame.studioMode?0x1c212b:0x090c13,
          sun:{position:[3.3,5.1,2.7],intensity:1.88,shadows:true},
          camera:frame.portrait?{kind:'orthographic',position:frame.camPos,target,height:2*frame.span,near:.05,far:4}:{kind:'perspective',position:frame.camPos,target,fov,near:frame.actors ? .1 : .015,far:frame.actors?300:80}})
        if(!stats.draws||stats.status!=='ready')throw Error(JSON.stringify(stats))
        window.lastStats=stats
        return false
      }
      return {draw,local:false,suspend(){raw=null},dispose(){disposed=true;iris?.close();view.dispose()}}
    }`
  return {main,preview:module}
}

const controls=`
  window.resizeProbe=()=>{
    resize()
    cam.yaw+=.3
    cam.dist*=.85
    frame(window.qaClock+=20)
    return {width:canvas.width,height:canvas.height,contexts:window.surfaces.size}
  }
  window.probe={
    capture(mode,count){
      if(crowd)setSimulation(false)
      if(rag)endTest()
      handBones.checked=mode==='left'||mode==='right'
      focusCamera(handBones.checked||mode==='face'?mode:'body')
      if(mode==='shapes'){control('shapes').checked=true;startTest()}
      if(mode==='seek'){timeline.value=.35;timeline.oninput()}
      if(mode==='play')pause(false)
      if(mode==='pause')pause(true)
      toggleCel.checked=mode==='cel'
      toggleWireframe.checked=mode==='wire'
      toggleSkeleton.checked=mode==='skeleton'
      if(toggleClay.checked!==(mode==='clay')){
        toggleClay.checked=mode==='clay'
        toggleClay.dispatchEvent(new Event('change'))
      }
      if(count){simCount.value=count;simMode.value=mode;setSimulation(true)}
      const start=performance.now()
      frame((window.qaClock+=20))
      const ms=performance.now()-start
      const png=canvas.toDataURL()
      return {png,ms,width:canvas.width,height:canvas.height,stats:window.lastStats,
        count:window.actorCount??0,time:mixer.time,contexts:window.surfaces.size,
        canvases:document.querySelectorAll('#stage canvas').length}
    },
    async edits(){
      const {project,validateProject}=await import('./characterProject.js')
      const hooks=window.projectHooks
      const before=hooks.capture()
      const key='eye-color',next=before.values[key]==='#0066cc'?'#cc6600':'#0066cc'
      const values={...before.values,[key]:next}
      await applyDocumentValues(values,true)
      history.push(before.values,values,'Eye color')
      updateHistoryButtons()
      const edited=hooks.capture()
      const saved=JSON.stringify(project(edited.values,'Handoff',edited.session))
      btnUndo.click()
      await Promise.resolve()
      const undo=hooks.capture().values[key]===before.values[key]
      btnRedo.click()
      await Promise.resolve()
      const redo=hooks.capture().values[key]===next
      await hooks.restore(before)
      await hooks.restore(validateProject(JSON.parse(saved)).doc)
      const restored=hooks.capture().values[key]===next
      const strike=Object.values(clips).find(c=>c.strike)
      animSelect.value=strike.name
      animSelect.dispatchEvent(new Event('change'))
      timeline.value=.5;timeline.oninput()
      frame(window.qaClock+=20)
      const active=mixer.currentClip.name
      await hooks.restore(before)
      return {undo,redo,restored,strike:active,expected:strike.name}
    },
    async reimport(){
      document.getElementById('export-motion').value='selected'
      document.getElementById('export-physics').value='off'
      const bytes=await buildExport().blob.arrayBuffer()
      const info=await view.loadGLB('export',bytes)
      const images=[0,.3].map(seconds=>{
        const result=view.render({camera:{kind:'perspective',position:[0,1,3],target:[0,1,0],fov:.84},
          nodes:[],ambient:1,actors:[{id:'actor',asset:'export',motion:{clip:'walk',seconds}}]})
        if(!result.draws)throw Error('GLB reimport produced no draws')
        return canvas.toDataURL()
      })
      view.unloadGLB('export')
      return {bytes:bytes.byteLength,clips:info.clips,textures:info.textures,joints:info.joints.length,animated:images[0]!==images[1]}
    },
    dispose(){preview.dispose();return document.querySelectorAll('#stage canvas').length}
  }`

export async function verifyHandoff({root,out,open,evaluate,send,routes,errors}){
  const host=path.resolve(process.env.AVATARIUM_SOURCE||path.join(root,'../modeler'))
  const report={packages:{},browser:(await send('Browser.getVersion')).product,frames:{}}
  const bundle=await consumer(root,out,report)
  const {publicFiles}=createRequire(import.meta.url)(path.join(host,'tooling/static.cjs'))
  routes.clear()
  const digest=createHash('sha256')
  for(const filename of publicFiles){
    const file=path.join(host,filename)
    if(!fs.existsSync(file))continue
    const data=fs.readFileSync(file)
    digest.update(filename).update(data)
    routes.set('/'+filename,data)
  }
  report.fixture=digest.digest('hex')
  const source=name=>routes.get(name).toString().replaceAll('\r\n','\n')
  const html=source('/index.html')
  // Exercise the real capture and restore callbacks without a writable library.
  const editor=replace(source('/src/main.js'),'await mountLibrary({','window.projectHooks=({')
  const main=replace(replace(editor,'requestAnimationFrame(frame);','window.qaClock=now;'),
    'frame(performance.now());','pause(true);frame(performance.now());')
  const adapter=candidate(main,source('/src/preview.js'))
  await send('Network.enable')
  await send('Network.setCacheDisabled',{cacheDisabled:true})
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.surfaces=new Set()
    const get=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      const ctx=get.call(this,type,...args)
      if(ctx&&type.startsWith('webgl'))surfaces.add(ctx)
      return ctx
    }`})
  for(const variant of ['reference','packed']){
    const packed=variant==='packed'
    if(packed){
      routes.set('/src/review.js',Buffer.from(replace(source('/src/review.js'),'renderer.render({',
        'renderer.render({portrait:true,target,span,gray:params.has("gray"),')))
      routes.delete('/src/renderer.js')
      routes.set('/viewport/index.js',bundle)
      routes.set('/src/preview.js',Buffer.from(adapter.preview))
    }
    const page=packed?replace(html,/    <canvas id="gl-canvas".*\n    <canvas id="maverick-canvas".*/,''):html
    routes.set('/index.html',Buffer.from(page))
    routes.set('/src/main.js',Buffer.from((packed?adapter.main:main)+'\n'+controls))
    await open('/index.html?study=rowan&look=street&motion=walk&probe='+variant)
    for(let i=0;i<180&&!await evaluate('!!window.probe');i++){
      assert.deepEqual(errors,[])
      await wait(300)
    }
    assert.ok(await evaluate('!!window.probe'),'Editor startup failed')
    for(const [mode,count=0] of [['material'],['cel'],['clay'],['wire'],['skeleton'],['materialAgain'],['face'],['left'],['right'],['shapes'],['seek'],['play'],['pause'],
      ...(packed?['walk','chaos'].flatMap(mode=>[1,12,200].map(n=>[mode,n])):[]),['return']]){
      const key=variant+'-'+mode+count
      const {png,...frame}=await evaluate(`probe.capture('${mode}',${count})`)
      assert.deepEqual(errors,[])
      assert.equal(frame.count,count)
      if(packed){
        assert.equal(frame.contexts,1)
        assert.equal(frame.canvases,1)
        if(!count){
          const ref=report.frames['reference-'+mode+count]
          for(const field of ['width','height','time'])assert.equal(frame[field],ref[field])
        }
      }
      const image=Buffer.from(png.split(',')[1],'base64')
      fs.writeFileSync(path.join(out,key+'.png'),image)
      const comparison=await evaluate('('+pixels.toString()+')('+JSON.stringify(png)+','+
        JSON.stringify(packed&&!count?fs.readFileSync(path.join(out,'reference-'+mode+'0.png')).toString('base64'):null)+')')
      assert.ok(comparison.visible>100,key+' empty image')
      report.frames[key]={...frame,sha256:sha(image),...comparison}
      console.log(key,frame.ms,frame.stats?.draws,image.length)
    }
    if(packed){
      report.edits=await evaluate('probe.edits()')
      assert.ok(report.edits.undo&&report.edits.redo&&report.edits.restored,JSON.stringify(report.edits))
      assert.equal(report.edits.strike,report.edits.expected)
      await send('Emulation.setDeviceMetricsOverride',{width:412,height:740,deviceScaleFactor:2,mobile:false})
      const small=await evaluate("resizeProbe()")
      assert.ok(small.width>0&&small.height>0&&small.width!==report.frames['packed-material0'].width)
      assert.equal(small.contexts,1)
      report.small=small
      await send('Emulation.setDeviceMetricsOverride',{width:800,height:820,deviceScaleFactor:1,mobile:false})
      await evaluate("resizeProbe()")
      report.reimport=await evaluate('probe.reimport()')
      assert.ok(report.reimport.clips.length&&report.reimport.joints&&report.reimport.textures&&report.reimport.animated)
      assert.ok(report.frames['packed-play0'].time>report.frames['packed-seek0'].time)
      assert.equal(report.frames['packed-pause0'].time,report.frames['packed-play0'].time)
      for(const mode of ['cel','wire','clay','skeleton','face','seek']){
        assert.notEqual(report.frames['packed-'+mode+'0'].sha256,report.frames['packed-material0'].sha256)
      }
      assert.equal(await evaluate('probe.dispose()'),0)
    }
  }
  for(const query of ['angles','expressions&gray']){
    await open('/index.html?review&'+query)
    for(let i=0;i<180&&!await evaluate('!!window.probe');i++){
      assert.deepEqual(errors,[])
      await wait(300)
    }
    const sheet=await evaluate("document.querySelector('#rendered').toDataURL()")
    const image=Buffer.from(sheet.split(',')[1],'base64')
    assert.ok(image.length>50000)
    assert.equal(await evaluate('surfaces.size'),1)
    assert.equal(await evaluate('probe.dispose()'),0)
    const key=query.split('&')[0]
    fs.writeFileSync(path.join(out,key+'.png'),image)
    report.frames[key]={sha256:sha(image),bytes:image.length}
  }
  assert.deepEqual(errors,[])
  fs.writeFileSync(path.join(out,'handoff.json'),JSON.stringify(report,null,2))
  console.log('Verified packed editor handoff',report.reimport)
}

async function pixels(url,reference){
  async function read(src){
    const img=new Image()
    img.src=src
    await img.decode()
    const canvas=document.createElement('canvas')
    canvas.width=img.width;canvas.height=img.height
    const ctx=canvas.getContext('2d')
    ctx.drawImage(img,0,0)
    return ctx.getImageData(0,0,img.width,img.height).data
  }
  const a=await read(url),b=reference&&await read('data:image/png;base64,'+reference)
  let visible=0,sum=0
  for(let i=0;i<a.length;i+=4){
    if(Math.abs(a[i]-a[0])+Math.abs(a[i+1]-a[1])+Math.abs(a[i+2]-a[2])>30)visible++
    if(b)for(let j=0;j<3;j++)sum+=Math.abs(a[i+j]-b[i+j])
  }
  return {visible,meanRGB:b?sum/(.75*a.length):undefined}
}
