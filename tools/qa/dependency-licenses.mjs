import { readFileSync } from 'node:fs'
import path from 'node:path'

const roots=['.','packages/render3d','examples/circus','examples/kungfu','examples/spatial','tools/benchmarks/3d-0']
let missing=0
for(const root of roots) {
  const lock=JSON.parse(readFileSync(path.join(root,'package-lock.json'),'utf8'))
  const licenses=new Map(), unknown=[]
  for(const [name,info] of Object.entries(lock.packages??{})) {
    if(!name || !name.includes('node_modules/') || info.link) continue
    let license=info.license
    if(!license) {
      try { license=JSON.parse(readFileSync(path.join(root,name,'package.json'),'utf8')).license } catch (error) { if(error.code!=='ENOENT') throw error }
    }
    if(typeof license==='string' && license) licenses.set(license,(licenses.get(license)??0)+1)
    else unknown.push(name)
  }
  missing+=unknown.length
  console.log(`${root}: ${JSON.stringify(Object.fromEntries(licenses))}; missing license metadata: ${unknown.length}`)
  for(const name of unknown) console.log(`  review: ${name}`)
}
if(missing) console.log(`Review ${missing} lockfile entries without license metadata against the installed package licenses.`)
