import {cpSync,mkdirSync,writeFileSync} from 'node:fs'

// Ship compiler output only. Both package entries resolve the same ESM modules.
cpSync('packages/render3d/dist','dist/render3d',{recursive:true})
for(const dir of ['dist/esm','dist/render3d']){
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'/package.json','{"type":"module"}\n')
}
