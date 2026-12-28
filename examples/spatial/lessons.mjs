import {build,normalizePath} from 'vite'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import {installed} from './build.mjs'

// These pages share one runtime and load only their own entry point.
// Leave absolute and relative project imports alone. Only the npm package is shared.
export async function buildLessons(dest) {
  installed(false)
  const root=fileURLToPath(new URL('../', import.meta.url))
  const routes={management:'market',mission:'mission','spatial/beacon':'beacon','device-score':'device-score'}
  const input=Object.keys(routes).map(dir=>path.join(root,dir,'index.html'))
  const result=await build({root,configFile:false,publicDir:false,base:'./',
    plugins:[{name:'lesson-engine',enforce:'pre',resolveId(id){
      if(/^@morvillestudios\/maverick(?:\/|$)/.test(id))
        return normalizePath(fileURLToPath(import.meta.resolve(id)))
    }}],
    build:{write:false,target:'es2022',assetsDir:'lesson-assets',rollupOptions:{input}}})
  for(const item of result.output){
    let file=item.fileName
    let data=item.type==='chunk'?item.code:item.source
    if(file.endsWith('.html')){
      const source=path.posix.dirname(file)
      const route=routes[source]
      if(!route)throw Error('Unexpected page '+file)
      file=route+'/index.html'
      if(source==='spatial/beacon')data=data.replaceAll('../../lesson-assets/','../lesson-assets/')
      if(route==='mission')data=data.replace('<html ','<html data-celia="../models/celia.glb.gz" ')
    }
    const target=path.join(dest,file)
    fs.mkdirSync(path.dirname(target),{recursive:true})
    fs.writeFileSync(target,data)
  }
  fs.copyFileSync(path.join(root,'mission/public/observatory.json'),path.join(dest,'mission/observatory.json'))
}
