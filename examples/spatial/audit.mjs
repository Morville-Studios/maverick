import {build} from 'vite'
import {bundle,output} from './build.mjs'
import path from 'node:path'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

export function check(name,paths,text,modules=[]) {
  const vr=name==='town', spatial=vr||name==='office'||name==='cinema'
  const xr=/WebXR|XRSession|immersive-vr|requestSession|XRWebGL|navigator\.xr|isSessionSupported|\/webxr\/|town\/xr\.js/i
  const three=/THREE\.|GLTFLoader|WebGLRenderer|maverick-render3d|node_modules\/three\//
  const sources=[text,...modules,...paths].join('\n')
  assert.equal(xr.test(sources),vr,name+' XR inclusion')
  assert.equal(three.test(sources),spatial,name+' 3D inclusion')
  assert.deepEqual(paths.filter(f=>/\.(glb|gltf)$/i.test(f)).sort(),spatial?['amara.glb','rowan.glb']:[])
  for(const file of paths){
    if(['index.html','LICENSE.txt','rowan.glb','amara.glb'].includes(file))continue
    assert.ok(text.includes(path.basename(file)),name+' unreferenced file '+file)
    if(!vr)assert.doesNotMatch(file,/(^|[\W_])(vr|xr|town|headset|teleport)([\W_]|$)/i)
  }
}

export async function audit() {
  const inventory={}
  for(const name of ['circus','kungfu','office','town','cinema']){
    const outDir=path.join(output,name)
    const spatial=['office','town','cinema'].includes(name)
    const result=spatial?await bundle(name):await build({configFile:false,root:path.resolve('examples',name),
      base:'./',logLevel:'error',build:{outDir,emptyOutDir:true}})
    const modules=result.output.filter(o=>o.type==='chunk').flatMap(o=>Object.entries(o.modules)
      .filter(([,m])=>m.renderedLength).map(([id])=>path.relative(process.cwd(),id).replaceAll('\\','/')))
    const files=fs.readdirSync(outDir,{recursive:true}).map(f=>f.replaceAll('\\','/')).filter(f=>fs.statSync(path.join(outDir,f)).isFile())
    const bytes=f=>fs.readFileSync(path.join(outDir,f))
    const text=files.filter(f=>/\.(html|js|css)$/.test(f)).map(f=>bytes(f).toString()).join('\n')
    check(name,files,text,modules)
    inventory[name]={files:files.map(file=>({file,size:bytes(file).length,sha256:createHash('sha256').update(bytes(file)).digest('hex')})),modules}
    console.log(name,files.length,'files',inventory[name].files.reduce((n,f)=>n+f.size,0),'bytes')
  }
  fs.writeFileSync(path.join(output,'inventory.json'),JSON.stringify(inventory,null,2))
}
if(process.argv.includes('--build-audit')) await audit()
