import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

export async function serve(port=0){
  const root=process.env.MAVERICK_ROOT?pathToFileURL(resolve(process.env.MAVERICK_ROOT)+'/'):new URL('../../',import.meta.url)
  const routes=new Map([
    ['/','demo.html'],['/stage.js','stage.js'],['/probe.js','test/probe.js'],
    ['/engine.js',new URL('dist/esm/index.js',root)],
    ['/dist/index.js','dist/index.js'],['/dist/scene.js','dist/scene.js'],
    ['/three.module.js','node_modules/three/build/three.module.js'],
    ['/three.core.js','node_modules/three/build/three.core.js']
  ])
  for(const file of ['actors','preflight','live','studio']) routes.set('/dist/'+file+'.js','dist/'+file+'.js')
  for(const file of ['loaders/GLTFLoader','utils/BufferGeometryUtils','utils/SkeletonUtils'])
    routes.set('/addons/'+file+'.js','node_modules/three/examples/jsm/'+file+'.js')
  for(const id of ['rowan','amara']){
    routes.set('/'+id+'.glb',new URL('tools/benchmarks/3d-0/data/'+id+'.glb',root))
    routes.set('/'+id+'.png',new URL('docs/benchmarks/3d-0/three-'+id+'.png',root))
  }
  routes.set('/actor-test.js','test/actors.js')
  routes.set('/poses.json','test/poses.json')
  const server=http.createServer(async(req,res)=>{
    const path=req.url.split('?')[0]
    try{
      if(!routes.has(path))throw Error()
      const bytes=await readFile(new URL(routes.get(path),import.meta.url))
      res.setHeader('Content-Type',path==='/'?'text/html;charset=utf-8':path.endsWith('.glb')?'model/gltf-binary':path.endsWith('.png')?'image/png':'text/javascript')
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
