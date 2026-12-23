// Use two isolated Cinemo working copies. Launch one browser at a time.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {existsSync,readFileSync,realpathSync,renameSync,mkdirSync} from 'node:fs'
import {resolve,sep} from 'node:path'

const json=file=>JSON.parse(readFileSync(file,'utf8'))
const precompile=process.argv.includes('--precompile')
const opening=process.argv.includes('--prepare-opening')
assert(!opening||precompile,'Use --precompile with --prepare-opening')
const pictures=process.argv.includes('--pictures')
const roots=process.argv.slice(2).filter(v=>!['--precompile','--prepare-opening','--pictures'].includes(v)).map(path=>realpathSync(path))
assert.equal(new Set(roots).size,2)
assert.equal(roots.length,2)
const versions=['0.13.0','0.14.0']
const name='node_modules/@morvillestudios/maverick'
const [archive]=json('.artifacts/npm/release.json').packages
const trial=randomUUID()
const results=[[],[]]
for(const [i,root] of roots.entries()){
  assert(root.split(sep).includes('.artifacts'))
  assert.equal(json(resolve(root,'package.json')).name,'cinemo')
  const installed=json(resolve(root,'node_modules/.package-lock.json')).packages[name]
  assert.equal(installed.version,versions[i])
  assert.equal(realpathSync(resolve(root,name)),resolve(root,name))
  assert.equal(installed.integrity,i?archive.integrity:json(resolve(root,'package-lock.json')).packages[name].integrity)
  console.log(root,installed.version,installed.integrity)
}
for(let n=0;n<(pictures?1:5);n++)for(const i of n%2?[1,0]:[0,1]){
  const cwd=roots[i],out=resolve(cwd,'.artifacts',trial,String(n))
  mkdirSync(out,{recursive:true})
  const cache=resolve(cwd,'node_modules/.vite')
  if(existsSync(cache)){
    assert.equal(realpathSync(cache),cache)
    renameSync(cache,resolve(out,'prior-cache'))
  }
  execFileSync(process.execPath,[resolve(import.meta.dirname,'cinemo-startup.mjs'),...(pictures?['--pictures']:[])],{
    cwd,env:{...process.env,REVIEW_OUT:out,MAVERICK_PRECOMPILE:i&&precompile?'1':'0',
      MAVERICK_PREPARE_OPENING:i&&opening?'1':'0'},stdio:'inherit'
  })
  const row=json(resolve(out,(pictures?'pictures-':'bench-')+versions[i]+'.json'))
  assert.equal(row.version,versions[i])
  if(i&&opening)assert(row.openingMs>0&&row.openingMs<=row.firstMs)
  else assert.equal(row.openingMs,undefined)
  assert.deepEqual(row.rows.map(s=>s.actors),[2,6,12,2])
  assert(Number.isFinite(row.totalMs)&&row.totalMs>0)
  const hashes=[row.firstHash,...row.rows.map(s=>s.hash)]
  if(pictures)for(const group of row.rows){
    assert.equal(group.pictures.length,24)
    hashes.push(...group.pictures)
  }
  assert(hashes.every(h=>/^[a-f0-9]{64}$/.test(h)))
  if(results[0].length)assert.deepEqual(hashes,results[0][0].hashes)
  const warm=row.rows.map(({ms,repeat})=>{
    assert(repeat&&ms.length===24&&ms.every(t=>Number.isFinite(t)&&t>=0))
    return ms.slice().sort((a,b)=>a-b)[Math.ceil(.95*ms.length)-1]
  })
  results[i].push({hashes,totalMs:row.totalMs,openingMs:row.openingMs??0,warm})
}
if(pictures){
  console.log({trial,precompile,opening,matched:results[1][0].hashes.length})
  process.exit(0)
}
const median=values=>values.sort((a,b)=>a-b)[2]
const summary=results.map(group=>({
  totalMs:median(group.map(x=>x.totalMs)),
  openingMs:median(group.map(x=>x.openingMs)),
  warm:[0,1,2,3].map(k=>median(group.map(x=>x.warm[k])))
}))
console.log({trial,precompile,opening,summary:JSON.stringify(summary)})
assert(summary[1].totalMs<summary[0].totalMs,'No reduction in median total startup')
assert(summary[1].warm.every((ms,k)=>ms<=summary[0].warm[k]),'Warm p95 increased')
