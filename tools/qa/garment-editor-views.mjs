// Bundle the disposable host's actual viewport with its installed engine.
// Send private material data only to a blank local browser tab.
import {build} from 'vite'
import {join,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFileSync,realpathSync} from 'node:fs'
import assert from 'node:assert/strict'

export async function compareViews(root,qa,model,meshes,frames,prefix='outfit'){
  // Some archived QA snapshots omit the server required by the browser launcher.
  const launcher=realpathSync(process.env.AVATARIUM_BROWSER_HELPER??join(root,'tests/lib/browser.mjs'))
  assert(launcher.split(sep).includes('.artifacts'),'Use a disposable browser helper')
  const {openBrowser}=await import(pathToFileURL(launcher).href)
  const {tintIris}=await import(pathToFileURL(join(root,'src/iris.js')).href)
  const out=await build({root,configFile:false,logLevel:'error',build:{
    lib:{entry:join(root,'src/viewport.js'),formats:['iife'],name:'Studio'},
    write:false,rollupOptions:{output:{codeSplitting:false}}
  }})
  const chunks=[out].flat().flatMap(result=>result.output)
  assert.equal(chunks.length,1)
  const {run,close}=await openBrowser()
  const data=typed=>typed&&Array.from(typed)
  const bytes=typed=>typed&&Buffer.from(typed).toString('base64')
  try{
    await run(chunks[0].code+'\n;void 0')
    await run(`document.body.innerHTML='<div id="stage" style="width:440px;height:440px"></div><div id="renderer-note"></div><img id="reference" hidden><button id="divider"></button><button id="compare"></button>'
      window.editor=new Studio.StudioViewport(document.getElementById('stage'))
      editor.view.resize(440,440,1)
      editor.sync({materials:${JSON.stringify(model.definition.materials)}})
      window.base=[]
      window.bitmap=async text=>text?createImageBitmap(new Blob([Uint8Array.from(atob(text),c=>c.charCodeAt(0))])):null
      void 0`)
    for(const m of meshes){
      const {materialName,indices,weights,joints,uvs,colors,textures:t}=m
      const mesh={materialName,indices:data(indices),weights:data(weights),joints:data(joints),uvs:data(uvs),colors:data(colors)}
      const albedo=materialName==='eyeBallMat'?tintIris(t.albedoBytes,model.definition.materials.eyeBallMat.irisTint):t?.albedoBytes
      const maps=[albedo,t?.normalBytes,t?.mrBytes].map(bytes)
      await run(`(async()=>{
        const m=${JSON.stringify(mesh)}
        const [image,normal,rough]=await Promise.all(${JSON.stringify(maps)}.map(bitmap))
        if(image)m.textures={bitmap:image,normal:{bitmap:normal},rough:{bitmap:rough}}
        for(const key of ['indices','weights','joints','uvs','colors']){
          if(m[key])m[key]=new (key==='indices'?Uint32Array:key==='joints'?Uint16Array:Float32Array)(m[key])
        }
        base.push(m)
      })()`)
    }
    for(const frame of frames){
      await run('window.frame='+JSON.stringify(frame)+';void 0')
      for(const style of ['material','cel']){
        const result=await run('('+capture.toString()+')('+JSON.stringify(style)+')')
        assert.equal(result.style,style)
        assert.equal(result.changes.length,3)
        assert(result.changes.every(c=>c.pixels>1000&&c.shared>1000&&c.skinPixels>1000&&c.skinDiff>0&&c.rgb>0))
        if(style==='material')assert(result.normals>=4)
        assert(result.maps>=4&&result.metal&&result.hair&&result.alpha)
        const {png,...stats}=result
        console.log(JSON.stringify({tick:frame.tick,...stats}))
        writeFileSync(join(qa,prefix+'-'+style+'-'+frame.tick+'.png'),Buffer.from(png.split(',')[1],'base64'))
      }
    }
  }finally{await close()}
}

async function capture(style){
  const sheet=document.createElement('canvas')
  sheet.width=1320
  sheet.height=440*frame.rows.length
  const ctx=sheet.getContext('2d')
  for(const [row,parts] of frame.rows.entries()){
    const charMeshes=base.map((m,i)=>({...m,positions:new Float32Array(parts[i][0]),normals:new Float32Array(parts[i][1])}))
    const boneMatrices=new Float32Array(frame.bones)
    for(const [col,position] of [[0,.49,1.55],[1.9,.49,-.32],[0,.49,-2.19]].entries()){
      const camera={kind:'perspective',position,target:[0,.39,-.32],fov:1.03}
      const scene={camera,charMeshes,boneMatrices,cel:style==='cel',studioMode:true,width:440,height:440}
      await editor.render(scene)
      if(editor.inkModule)await editor.inkModule
      delete editor.canvas.dataset.style
      editor.render(scene)
      if(editor.canvas.dataset.style!==style)throw Error('Preview mode failed '+style)
      ctx.drawImage(editor.canvas,440*col,440*row,440,440)
    }
  }
  const changes=[]
  for(let col=0;col<3;col++){
    const [a,skin,b]=[0,1,2].map(row=>new Uint32Array(ctx.getImageData(440*col,440*row,440,440).data.buffer))
    let pixels=0,shared=0,rgb=0,skinDiff=0,skinPixels=0
    for(let i=0;i<a.length;i++){
      if(skin[i]!==skin[0]){
        skinPixels++
        if(skin[i]!==b[i])skinDiff++
        if(i<440||i>=439*440||i%440===0||i%440===439)throw Error('Clipped skin control')
      }
      if(a[i]===a[0]&&b[i]===b[0])continue
      if(i<440||i>=439*440||i%440===0||i%440===439)throw Error('Clipped frame')
      pixels++
      if(a[i]===a[0]||b[i]===b[0])continue
      shared++
      for(const shift of [0,8,16])rgb+=Math.abs((a[i]>>>shift&255)-(b[i]>>>shift&255))
    }
    changes.push({pixels,shared,skinPixels,skinDiff,rgb:rgb/(shared*3)})
  }
  const parts=editor.parts
  return {style:editor.canvas.dataset.style,changes,png:sheet.toDataURL(),
    maps:parts.filter(p=>p.metalRough&&p.albedo).length,
    normals:parts.filter(p=>p.normal).length,
    metal:parts.some(p=>p.metallic>.5),
    hair:parts.some((p,i)=>p.surface==='hair'&&base[i].materialName==='short01Mat'&&p.albedo),
    alpha:parts.some(p=>p.cutoff>0&&p.albedo)}
}
