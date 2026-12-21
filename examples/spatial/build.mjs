import {build,normalizePath} from 'vite'
import path from 'node:path'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const dir = path.dirname(fileURLToPath(import.meta.url))
export const output = path.resolve(dir,'../../.artifacts/spatial')
function installed() {
  const json=p=>JSON.parse(fs.readFileSync(path.join(dir,p),'utf8'))
  const lock=json('package-lock.json').packages
  for(const [id,pin] of Object.entries(json('package.json').devDependencies)){
    const key='node_modules/'+id, entry=lock[key]
    const folder=path.join(dir,key)
    if(!entry?.resolved?.startsWith('https://registry.npmjs.org/') || !entry.integrity ||
       entry.version!==pin || json(key+'/package.json').version!==pin ||
       !fs.realpathSync(fileURLToPath(import.meta.resolve(id))).startsWith(folder+path.sep))
      throw Error('Expected an isolated npm installation for '+id+'@'+pin)
  }
}
export async function bundle(name = 'town') {
  if (!['town','office','cinema'].includes(name)) throw Error('Unknown build target')
  installed()
  const xr = name==='town'
  const root = name==='office'?officeSource():path.join(dir,name)
  const outDir = path.join(output,name)
  const result = await build({root, configFile:false, base:'./',publicDir:false,
    plugins:[{
      name:'viewport-surface',
      enforce:'pre',
      resolveId(id, importer) {
        if(id==='/graphics.js')return normalizePath(path.join(dir,'graphics.js'))
        if(!xr && id.endsWith('/webxr/WebXRManager.js')) return normalizePath(path.join(dir,'flat-manager.js'))
        if(id==='three')return normalizePath(path.join(dir,'node_modules/three/src/Three.js'))
        if(id.startsWith('three/'))return normalizePath(fileURLToPath(import.meta.resolve(id)))
        if(id.startsWith('@morvillestudios/')){
          // Until the spatial lock contains the new pair, resolve the public
          // exports from the built candidates. Never redirect source modules.
          const current=JSON.parse(fs.readFileSync(path.join(dir,'package.json'),'utf8')).devDependencies
          if(current['@morvillestudios/maverick-render3d']!=='0.1.0-alpha.8')
            return normalizePath(fileURLToPath(import.meta.resolve(id)))
          const [,name,entry]=id.split('/')
          const root=path.resolve(dir,'../..',name==='maverick'?'.':'packages/render3d')
          const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'))
          const target=pkg.exports[entry?'./'+entry:'.'].import
          return normalizePath(path.resolve(root,target.default??target))
        }
      }
    }],
    build:{outDir,emptyOutDir:true,target:'es2022',chunkSizeWarningLimit:1000}
  })
  for(const id of ['rowan','amara']) {
    const asset = id+'.glb'
    const src = path.resolve(dir,'../../tools/benchmarks/3d-0/data',asset)
    if(!fs.existsSync(src)) throw Error('Generate the Office Avatarium fixtures first: '+src)
    fs.copyFileSync(src,path.join(outDir,asset))
  }
  fs.writeFileSync(path.join(outDir,'LICENSE.txt'),['three','@morvillestudios/maverick-render3d',...(name==='office'?['@morvillestudios/maverick']:[])]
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
  write('index.html',read('index.html').replace(/<script type="importmap">.*<\/script>/,'').replace('/office.mjs','./office.mjs'))
  write('office.mjs',read('office.mjs').replace("'/engine.js'","'@morvillestudios/maverick'")
    .replace("'/office-simulation.mjs'","'./simulation.mjs'"))
  write('simulation.mjs',read('simulation.mjs').replaceAll(/\.\.\/\.\.\/packages\/render3d\/dist\/(?:character|navigation)\.js/g,'@morvillestudios/maverick-render3d'))
  return root
}
if (process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) await bundle(process.argv[2])
