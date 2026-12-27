import {build,normalizePath} from 'vite'
import {createHash} from 'node:crypto'
import path from 'node:path'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const dir = path.dirname(fileURLToPath(import.meta.url))
export const output = path.resolve(dir,'../../.artifacts/spatial')
export function installed(development) {
  const json=p=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8'))
  const lock=json('package-lock.json').packages
  const actual=json('node_modules/.package-lock.json').packages
  for(const [id,pin] of Object.entries(json('package.json').devDependencies)){
    const key='node_modules/'+id, entry=lock[key]
    const folder=path.join(dir,key)
    const source=actual[key]
    // Local Vite can use this checkout. Export verification always requires an archive or registry install.
    if(development && source?.link && pin==='file:../..' && id==='@morvillestudios/maverick'
       && fs.realpathSync(folder)===fs.realpathSync(path.resolve(dir,'../..')))continue
    const packed=id.startsWith('@morvillestudios/') && source?.resolved?.startsWith('file:')
    const expected=packed?json('../../.artifacts/npm/release.json').packages.find(pkg=>pkg.name===id):entry
    if(!expected?.integrity || source?.integrity!==expected.integrity ||
       (!packed && (!entry.resolved?.startsWith('https://registry.npmjs.org/') || entry.version!==pin)) ||
       (packed && source.resolved!=='file:../../.artifacts/npm/'+expected.filename) ||
       json(key+'/package.json').version!==expected.version ||
       !fs.realpathSync(fileURLToPath(import.meta.resolve(id))).startsWith(folder+path.sep))
      throw Error('Expected an isolated npm installation for '+id+'@'+pin)
  }
}
export async function bundle(name = 'town', {development=false}={}) {
  if (!['town','office','cinema'].includes(name)) throw Error('Unknown build target')
  installed(development)
  const xr = name==='town'
  const root = name==='office'?officeSource():path.join(dir,name)
  const outDir = path.join(output,name)
  const tiers=path.resolve(dir,'../../docs/tutorial/town/tiers')
  const models=['rowan','amara','celia'].map(id=>[id+'.glb',
    path.resolve(dir,id==='celia'?'../mission/public':'../../docs/tutorial/office',id+'.glb')])
  const result = await build({root, configFile:false, base:'./',publicDir:false,
    define:xr?{__TOWN_MANIFEST__:JSON.stringify(createHash('sha256').update(fs.readFileSync(path.join(tiers,'manifest.json'))).digest('hex')),__TOWN_MODELS__:JSON.stringify(Object.fromEntries(models.map(([file,src])=>
      [file,createHash('sha256').update(fs.readFileSync(src)).digest('hex')])))}:{},
    plugins:[{
      name:'viewport-surface',
      enforce:'pre',
      resolveId(id, importer) {
        if(!xr && id.endsWith('/webxr/WebXRManager.js')) return normalizePath(path.join(dir,'flat-manager.js'))
        if(id==='three')return normalizePath(path.join(dir,'node_modules/three/src/Three.js'))
        if(id.startsWith('three/'))return normalizePath(fileURLToPath(import.meta.resolve(id)))
        if(id.startsWith('@morvillestudios/'))return normalizePath(fileURLToPath(import.meta.resolve(id)))
      }
    }],
    build:{outDir,emptyOutDir:true,target:'es2022',chunkSizeWarningLimit:1000}
  })
  if(xr)fs.cpSync(tiers,path.join(outDir,'tiers'),{recursive:true})
  for(const [asset,src] of models) {
    if(!fs.existsSync(src)) throw Error('Missing bundled Office model: '+src)
    fs.copyFileSync(src,path.join(outDir,asset))
  }
  fs.writeFileSync(path.join(outDir,'LICENSE.txt'),['three','@morvillestudios/maverick']
    .map(p=>fs.readFileSync(path.join(dir,'node_modules',p,'LICENSE'),'utf8')).join('\n'))
  const modules=result.output.filter(o=>o.type==='chunk').flatMap(o=>Object.entries(o.modules)
    .filter(([,m])=>m.renderedLength).map(([id])=>normalizePath(path.relative(dir,id))))
  fs.writeFileSync(path.join(output,name+'.modules.json'),JSON.stringify(modules,null,2))
  return result
}
function officeSource(){
  const root=path.join(output,'../office-src')
  fs.mkdirSync(root,{recursive:true})
  const read=file=>fs.readFileSync(path.resolve(dir,'../office3d',file),'utf8')
  const write=(file,data)=>fs.writeFileSync(path.join(root,file),data)
  fs.copyFileSync(path.resolve(dir,'../../docs/tutorial/logo.png'),path.join(root,'logo.png'))
  write('index.html',read('index.html').replace(/<script type="importmap">.*<\/script>/,'').replace('src="/office.mjs"','src="./office.mjs"'))
  write('office.mjs',read('office.mjs').replace("'/engine.js'","'@morvillestudios/maverick'")
    .replace("'/office-simulation.mjs'","'./simulation.mjs'"))
  write('simulation.mjs',read('simulation.mjs'))
  return root
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) await bundle(process.argv[2])
