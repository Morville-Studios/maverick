// Run from the isolated Avatarium project after Blender and engine-playback.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'

assert(realpathSync('.').split(sep).includes('.artifacts'))
const helper=name=>import(pathToFileURL(resolve('tests/lib',name+'.mjs')))
const {openBrowser}=await helper('browser')
const {output}=await helper('output')
const {run,send,origin,close}=await openBrowser()
const reports=[]
try{
  await send('Page.navigate',{url:origin+'/tests/compute.html'})
  for(let i=0;i<200;i++){
    if(await run("location.pathname==='/tests/compute.html'&&document.readyState==='complete'"))break
    await wait(50)
  }
  for(const actor of ['rowan','amara','ellis']){
    await run('window.inputs=[]')
    let original
    for(const kind of ['dressed','roundtrip']){
      const name=actor+'-'+kind
      const bytes=readFileSync(output(name+'.glb'))
      const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
      const materials=doc.materials.map(({name,alphaMode='OPAQUE',normalTexture,pbrMetallicRoughness:p={}})=>({
        name,alphaMode,normal:!!normalTexture,colorMap:!!p.baseColorTexture,
        roughness:p.roughnessFactor??1,metallic:p.metallicFactor??1,packedMap:!!p.metallicRoughnessTexture
      }))
      assert(doc.meshes.every(m=>m.primitives.every(p=>p.attributes.NORMAL!==undefined)))
      const byName=new Map(materials.map(m=>[m.name,m]))
      assert.equal(byName.size,materials.length)
      if(original){
        assert.equal(byName.size,original.size)
        for(const [name,m] of byName){
          const before=original.get(name)
          assert(before,name)
          for(const key of ['normal','alphaMode','colorMap','packedMap'])assert.equal(m[key],before[key],name)
          for(const key of ['roughness','metallic'])assert(Math.abs(m[key]-before[key])<1e-6,name)
        }
      }else original=byName
      writeFileSync(output(name+'-materials.json'),JSON.stringify(materials,null,2))
      await run('window.inputs.push([])')
      for(let i=0;i<bytes.length;i+=2**20){
        const block=bytes.subarray(i,i+2**20).toString('base64')
        await run("inputs.at(-1).push('"+block+"')")
      }
    }
    const {png,rows}=await run('('+compare.toString()+')()')
    assert.equal(rows.length,6)
    writeFileSync(output(actor+'-materials.png'),Buffer.from(png.split(',')[1],'base64'))
    reports.push({actor,rows})
    console.log(actor,rows)
  }
  writeFileSync(output('material-views.json'),JSON.stringify(reports,null,2))
}finally{await close()}

async function compare(){
  const {createViewport}=await import('/viewport/render3d/index.js')
  const {createCameraBank}=await import('/viewport/render3d/cinematic/index.js')
  const canvas=document.createElement('canvas'),sheet=document.createElement('canvas')
  const w=360,h=480
  sheet.width=w*3;sheet.height=h*4
  const context=sheet.getContext('2d',{willReadFrequently:true})
  const view=createViewport(canvas,{studio:true})
  view.resize(w,h,1)
  const bank=createCameraBank(view)
  const rows=[]
  try{
    let clip
    for(const [index,parts] of window.inputs.entries()){
      const bytes=await new Blob(parts.map(s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)))).arrayBuffer()
      parts.length=0
      const info=await view.loadGLB('model',bytes)
      clip??=info.clips[0].name
      if(!info.clips.some(c=>c.name===clip))throw Error('Missing matching motion '+clip)
      for(const [style,look] of ['realistic','cel'].entries()){
        for(const [side,position] of [[0,1,3.3],[3.3,1,0],[0,1,-3.3]].entries()){
          const camera={kind:'perspective',position,target:[0,1,0],fov:.65}
          const actor={id:'subject',asset:'model',motion:{clip,seconds:0}}
          const stats=bank.render({nodes:[],camera,actors:[actor],background:0x526376,
            ambient:1.3,sun:{position:[3,6,4],intensity:2.5}},[{...camera,id:'main',rect:[0,0,1,1],look}])
          if(!stats.triangles)throw Error('Empty render')
          const x=w*side,y=2*h*style
          context.drawImage(canvas,x,y+h*index)
          const image=context.getImageData(x,y+h*index,w,h).data
          if(new Set(new Uint32Array(image.buffer)).size<100)throw Error('Blank view')
          if(index){
            const reference=context.getImageData(x,y,w,h).data
            let changed=0,total=0
            for(let i=0;i<image.length;i+=4){
              let delta=0
              for(let j=0;j<3;j++)delta+=Math.abs(reference[i+j]-image[i+j])
              if(delta)changed++
              total+=delta
            }
            rows.push({clip,look,side,changed,meanAbsoluteRGB:total/(3*w*h)})
          }
        }
      }
      view.unloadGLB('model')
    }
    return {rows,png:sheet.toDataURL()}
  }finally{bank.dispose();view.dispose()}
}
