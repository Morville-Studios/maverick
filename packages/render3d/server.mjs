import http from 'node:http'
import {brotliCompressSync} from 'node:zlib'
import {readFile,readdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

export async function serve(port=0,installedModules){
  const root=process.env.MAVERICK_ROOT?pathToFileURL(resolve(process.env.MAVERICK_ROOT)+'/'):new URL('../../',import.meta.url)
  const dist=process.env.MAVERICK_RENDERER_DIST
    ?pathToFileURL(resolve(process.env.MAVERICK_RENDERER_DIST)+'/'):new URL('dist/render3d/',root)
  // A packed renderer must use its own consumer's engine and dependencies.
  const consumer=/\/node_modules\/@morvillestudios\/maverick\/dist\/render3d\/$/.test(dist.pathname)
  const modules=installedModules?pathToFileURL(resolve(installedModules)+'/')
    :consumer?new URL('../../../../',dist):new URL('node_modules/',root)
  const routes=new Map([
    ['/smoke-repeat13.mjs','test/smoke-repeat13.mjs'],
    ['/stage12.mjs','test/stage12.mjs'],
    ['/service12.js','test/service12.js'],
    ['/table-fixture12.mjs','test/table-fixture12.mjs'],
    ['/depth-prepare12.mjs','test/depth-prepare12.mjs'],
    ['/','demo.html'],['/stage.js','stage.js'],['/probe.js','test/probe.js'],['/studio-optics.js','test/studio-optics.js'],
    ['/logo.png',new URL('docs/tutorial/logo.png',root)],
    ['/office',new URL('examples/office3d/index.html',root)],
    ['/office.mjs',new URL('examples/office3d/office.mjs',root)],
    ['/office-simulation.mjs',new URL('examples/office3d/simulation.mjs',root)],
    ['/browser.js',new URL(consumer?'../esm/index.js':'../browser/index.js',dist)],
    ['/engine.js',new URL('../esm/index.js',dist)],
    ['/addons/libs/meshopt_decoder.module.js','node_modules/three/examples/jsm/libs/meshopt_decoder.module.js'],
    ['/qa-rapier.js','node_modules/@dimforge/rapier3d-compat/rapier.es.js'],
    ['/three.module.js','node_modules/three/build/three.module.js'],
    ['/three.webgpu.js','node_modules/three/build/three.webgpu.js'],
    ['/three.core.js','node_modules/three/build/three.core.js']
  ])
  routes.set('/esm/index.js',new URL('../esm/index.js',dist))
  const files=await readdir(dist)
  // Published baselines predate the optional camera and motion modules.
  const optional=['ink14','motion14','stereo14'].filter(name=>files.includes(name))
  for(const dir of ['', 'cinematic/', 'xr/', ...optional.map(name=>name+'/')]){
    for(const file of dir?await readdir(new URL(dir,dist)):files)
      if(file.endsWith('.js'))routes.set('/dist/'+dir+file,new URL(dir+file,dist))
  }
  if(process.env.MAVERICK_MESHOPT_FIXTURE)routes.set('/encoded.glb',pathToFileURL(resolve(process.env.MAVERICK_MESHOPT_FIXTURE)))
  if(process.env.MAVERICK_KTX_FIXTURES){
    for(const id of ['etc','uastc'])routes.set('/'+id+'.ktx2',pathToFileURL(resolve(process.env.MAVERICK_KTX_FIXTURES,id+'.ktx2')))
    for(const ext of ['js','wasm'])routes.set('/basis/basis_transcoder.'+ext,'node_modules/three/examples/jsm/libs/basis/basis_transcoder.'+ext)
  }
  routes.set('/delivery','test/interchange.html')
  routes.set('/resolution-review12.js','test/resolution-review12.mjs')
  routes.set('/resolution12.js','test/render-resolution12.mjs')
  routes.set('/morph-cost.js','test/render-morph-cost.mjs')
  routes.set('/delivery.js','test/delivery.js')
  if(process.env.MAVERICK_GLBS){
    routes.set('/interchange','test/interchange.html')
    routes.set('/interchange.js','test/interchange.js')
    routes.set('/glb-fixture.js','test/glb-fixture.js')
    for(const actor of ['rowan','amara','ellis'])for(const suffix of ['dressed','roundtrip']){
      const file=actor+'-'+suffix+'.glb'
      routes.set('/'+file,pathToFileURL(resolve(process.env.MAVERICK_GLBS,file)))
    }
  }
  routes.set('/packages/render3d/dist/character.js','dist/character.js')
  routes.set('/packages/render3d/dist/navigation.js','dist/navigation.js')
  for(const file of ['geometries/ConvexGeometry','math/ConvexHull','shaders/FXAAShader','libs/ktx-parse.module','loaders/KTX2Loader','utils/WorkerPool','libs/zstddec.module','math/ColorSpaces','csm/CSM','csm/CSMFrustum','csm/CSMShader','lights/RectAreaLightUniformsLib','lights/RectAreaLightTexturesLib','loaders/GLTFLoader','utils/BufferGeometryUtils','utils/SkeletonUtils','objects/Reflector'])
    routes.set('/addons/'+file+'.js','node_modules/three/examples/jsm/'+file+'.js')
  for(const id of ['rowan','amara']){
    routes.set('/'+id+'.glb',new URL('docs/tutorial/office/'+id+'.glb',root))
    routes.set('/'+id+'.png',new URL('docs/benchmarks/3d-0/three-'+id+'.png',root))
  }
  routes.set('/celia.glb',new URL('examples/mission/public/celia.glb',root))
  if(process.env.MAVERICK_SPEECH_FIXTURE)routes.set('/speech.glb',pathToFileURL(resolve(process.env.MAVERICK_SPEECH_FIXTURE)))
  for(const tier of ['cinematic','gameplay','crowd','rts']){
    const file='celia-leung.'+tier+'.glb'
    routes.set('/'+file,new URL('docs/tutorial/town/tiers/'+file,root))
  }
  routes.set('/actor-test.js','test/actors.js')
  routes.set('/poses.json','test/poses.json')
  const server=http.createServer(async(req,res)=>{
    const path=req.url.split('?')[0]
    try{
      if(!routes.has(path))throw Error()
      const target=routes.get(path)
      const file=typeof target!=='string'?target
        :target.startsWith('dist/')?new URL(target.slice(5),dist)
        :target.startsWith('node_modules/')?new URL(target.slice('node_modules/'.length),modules)
        :new URL(target,import.meta.url)
      const bytes=await readFile(file)
      if(path.endsWith('.ktx2')){
        const encoded=req.url===path+'?br'
        const payload=encoded?brotliCompressSync(bytes):bytes
        if(encoded)res.setHeader('Content-Encoding','br')
        res.writeHead(200,{'Content-Type':'image/ktx2','Content-Length':payload.length,'Cache-Control':'no-store'})
        res.end(payload)
        return
      }
      if(req.url==='/delivery?isolated'){
        res.setHeader('Cross-Origin-Opener-Policy','same-origin')
        res.setHeader('Cross-Origin-Embedder-Policy','require-corp')
      }
      res.setHeader('Content-Type',file.pathname.endsWith('.html')?'text/html;charset=utf-8':path.endsWith('.glb')?'model/gltf-binary':path.endsWith('.png')?'image/png':'text/javascript')
      res.end(bytes)
    }catch{res.writeHead(404);res.end()}
  })
  await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
  return {server,url:'http://127.0.0.1:'+server.address().port+'/'}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {url}=await serve(Number(process.env.PORT||8123))
  console.log(url)
}
