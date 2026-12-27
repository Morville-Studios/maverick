import {build,normalizePath} from 'vite'
import {fileURLToPath} from 'node:url'
import {bundle,output} from './build.mjs'
import path from 'node:path'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

export function check(name,paths,text,modules=[]) {
  const vr=name==='town', spatial=vr||name==='office'||name==='cinema'
  const xr=/immersive-vr|navigator\.xr|isSessionSupported|town\/xr\.js|\/dist\/render3d\/xr\//i
  const three=/THREE\.|WebGLRenderer|WebGLProgram|maverick\/render3d|node_modules\/three\//
  if(name==='circus')assert.ok(!modules.some(id=>id.endsWith('/src/generated/registerProject.js')),
    'Circus browser build included the Node test fixture')
  const sources=[text,...modules,...paths].join('\n')
  assert.equal(xr.test(sources),vr,name+' XR inclusion')
  assert.ok(three.test(sources),name+' missing Three.js')
  const tiers=vr?['cinematic','gameplay','crowd','rts'].map(l=>'tiers/celia-leung.'+l):[]
  const files=tiers.flatMap(t=>[t+'.glb',t+'.physics.json'])
  if(vr)assert.deepEqual(paths.filter(f=>f.startsWith('tiers/')).sort(),[...files,'tiers/manifest.json'].sort())
  assert.deepEqual(paths.filter(f=>/\.(glb|gltf)$/i.test(f)).sort(),spatial?['amara.glb','celia.glb','rowan.glb',...tiers.map(t=>t+'.glb')].sort():[])
  for(const file of paths){
    if(files.includes(file))continue
    if(['index.html','LICENSE.txt','rowan.glb','amara.glb','celia.glb'].includes(file))continue
    if(name==='circus' && file==='test/stage-smoke.html')continue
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
      // Both arcade games must exercise the same installed archive as the spatial demos.
      plugins:[{
        name:'installed-maverick', enforce:'pre',
        resolveId(id) {
          if(id==='@morvillestudios/maverick' || id.endsWith('/maverick.esm.js'))
            return normalizePath(fileURLToPath(import.meta.resolve('@morvillestudios/maverick')))
        }
      }],
      base:'./',logLevel:'error',build:{outDir,emptyOutDir:true,
        rollupOptions:name==='circus'?{input:['index.html','test/stage-smoke.html'].map(file=>path.resolve('examples/circus',file))}:{}
      }})
    const modules=result.output.filter(o=>o.type==='chunk').flatMap(o=>Object.entries(o.modules)
      .filter(([,m])=>m.renderedLength).map(([id])=>path.relative(process.cwd(),id).replaceAll('\\','/')))
    assert.ok(modules.some(id=>id.includes('examples/spatial/node_modules/@morvillestudios/maverick/dist/')),name+' bypassed the installed package')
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
