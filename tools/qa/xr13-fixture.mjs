import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import {resolve,basename} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'

// Route only the disposable in-memory build and the demo's actual public assets.
export async function installFixture(page,name,consumer,room,template){
  const town=name==='town',root=resolve(town?'examples/spatial/town':room)
  const require=createRequire(resolve(consumer,'package.json'))
  const {build,normalizePath}=await import(pathToFileURL(require.resolve('vite')))
  const id='@morvillestudios/maverick',pkg=resolve(consumer,'node_modules',id)
  const meta=JSON.parse(await readFile(resolve(pkg,'package.json'),'utf8'))
  const entry=sub=>normalizePath(resolve(pkg,meta.exports[sub].import.default??meta.exports[sub].import))
  const xr=await import(pathToFileURL(entry('./xr')))
  for(const key of ['supportsVR3D','startXRSession3D','createHeadset','attachXRInput'])
    assert.equal(typeof xr[key],'function',key)
  const demo=resolve('examples/spatial/signal-run')
  let adapter
  if(!town){
    adapter=name==='room'?(await import(pathToFileURL(resolve(template)))).renderRoomVR(xr):
      await readFile(resolve(demo,'room-vr.js'),'utf8')
    assert.match(adapter,/startXRSession3D\(/)
    assert.doesNotMatch(adapter,/legacySupport|requestSession\(|startLegacyRoomVR/)
  }
  const base=resolve('docs/tutorial/town')
  const hash=async path=>createHash('sha256').update(await readFile(path)).digest('hex')
  const files=new Map()
  const models={}
  if(town){
    for(const key of ['rowan','amara','celia']){
      const file=key+'.glb'
      const path=key==='celia'?resolve('examples/mission/public',file):resolve(base,file)
      files.set(file,path)
      models[file]=await hash(path)
    }
  }
  const {output}=await build({root,configFile:false,publicDir:false,logLevel:'error',base:'./',
    define:town?{__TOWN_MODELS__:JSON.stringify(models),
      __TOWN_MANIFEST__:JSON.stringify(await hash(resolve(base,'tiers/manifest.json')))}:{},
    plugins:[{name:'packed-xr',enforce:'pre',
      resolveId(key){
        if(key===id||key.startsWith(id+'/'))return entry('.'+key.slice(id.length))
        if(key==='three')return normalizePath(require.resolve('three/src/Three.js'))
        if(key.startsWith('three/'))return normalizePath(require.resolve(key))
      },
      load(file){
        if(!town&&file.endsWith('/tools/room-vr.js'))return adapter
        if(!town&&/\/(RoomBehavior\.ts|relay\.mjs)$/.test(file))return readFile(resolve(demo,basename(file)),'utf8')
      }}],
    build:{write:false,minify:false,target:'es2022',rolldownOptions:{input:resolve(root,town?'main.js':'tools/room-entry.js')}}})
  const loaded=output.flatMap(chunk=>Object.keys(chunk.modules??{}))
  assert.ok(loaded.some(file=>file===entry('./xr')),'archive XR entry absent')
  const chunks=new Map(output.map(c=>[c.fileName,c]))
  const code=output.find(c=>c.isEntry).fileName
  const html=(await readFile(resolve(root,'index.html'),'utf8')).replace(/<script type="module" src="[^"]+"><\/script>/,
    '<script type="module" src="/'+code+'"></script>')
  await page.route('**/*',route=>{
    const file=new URL(route.request().url()).pathname.slice(1)
    if(!file)return route.fulfill({contentType:'text/html',body:html})
    if(chunks.has(file))return route.fulfill({contentType:'text/javascript',body:chunks.get(file).code})
    if(town&&/^tiers\/[\w./-]+$/.test(file)&&!file.includes('..'))return route.fulfill({path:resolve(base,file)})
    if(!town&&/^models\/[a-f0-9]{64}\.glb$/.test(file))return route.fulfill({path:resolve(root,'.maverick-room',file)})
    if(!town&&file==='room.json')return route.fulfill({path:resolve(root,'public/room.json')})
    if(!town&&file==='maverick-logo.png')return route.fulfill({path:resolve(root,file)})
    if(files.has(file))return route.fulfill({path:files.get(file)})
    return route.fulfill({status:404,body:'Unknown fixture path'})
  })
  return meta.version
}
