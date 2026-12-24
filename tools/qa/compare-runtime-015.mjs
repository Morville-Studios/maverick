// From repository root after installing the candidate into examples/spatial.
// Serial execution prevents measurements competing with each other for the GPU.
import {spawnSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const dir=resolve(process.env.MAVERICK_MEASUREMENT_DIR??'.artifacts/m147')
mkdirSync(dir,{recursive:true})
const parse=file=>JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''))
const archive=parse('.artifacts/npm/release.json').packages[0]
const reference=parse(resolve(process.env.MAVERICK_REFERENCE_DIR??dir+'/baseline','pack.json'))[0]
const mode=process.argv[2]
assert.ok(['walkers','sustained','pacing','timers'].includes(mode))
const combinations=mode==='walkers'?[false,true,true,false]:[false,true,true,false,false,true]
const images=new Map()
const rows=[]
for(const [run,sharing] of combinations.entries()){
  const file=dir+'/'+mode+'-'+run+'.json'
  const flags=mode==='timers'?['--gpu-profile']:mode==='walkers'?['--walkers']:['--include-repeated',mode==='sustained'?'--sustained':'--pacing-only']
  if(sharing)flags.push('--shared-materials')
  function measure(path,integrity,args){
    if(existsSync(path)){
      const saved=parse(path)
      if(saved.integrity===integrity&&saved.sharing===sharing)return saved
    }
    const out=spawnSync(process.execPath,['tools/qa/browser-production-scale.mjs',...args],
      {encoding:'utf8',stdio:['ignore','pipe','inherit'],maxBuffer:32*1024*1024})
    if(out.error)throw out.error
    assert.equal(out.status,0)
    const result=JSON.parse(out.stdout)
    assert.equal(result.integrity,integrity)
    assert.ok(result.released&&result.sharing===sharing)
    writeFileSync(path,out.stdout)
    return result
  }
  if(mode==='timers'){
    const i=combinations.slice(0,run).filter(x=>x===sharing).length
    const name='timer-'+Number(sharing)+'-'+i+'.json'
    for(const previous of [false,true]){
      const result=measure(resolve(dir,(previous?'ref-':'')+name),
        previous?reference.integrity:archive.integrity,previous?[...flags,'--baseline']:flags)
      assert.equal(result.crowds.length,8)
      assert.ok(result.crowds.every(c=>c.rows.length===10))
      console.log(name,result.version,result.crowds.flatMap(c=>c.rows).filter(r=>r.gpuMs!==null).length)
    }
    continue
  }
  const report=measure(file,archive.integrity,flags)
  assert.ok(report.released&&report.sharing===sharing)
  if(mode==='walkers'||process.env.MAVERICK_REFERENCE_DIR){
    const previous=measure(dir+'/ref-'+mode+'-'+run+'.json',reference.integrity,[...flags,'--baseline'])
    assert.ok(previous.released&&previous.sharing===sharing)
    assert.deepEqual(report.fixtures,previous.fixtures)
    for(const item of previous.crowds){
      const key=item.count+'-'+item.single
      if(images.has(key))assert.equal(item.sha256,images.get(key),'Baseline image drift '+key)
      images.set(key,item.sha256)
    }
  }
  for(const cell of report.crowds){
    const key=cell.count+'-'+cell.single
    if(!images.has(key))images.set(key,cell.sha256)
    assert.equal(cell.sha256,images.get(key),key+' changed image')
    if(mode==='sustained'&&[1,12,50,200].includes(cell.count)&&!(cell.single&&cell.count===1))
      assert.ok(cell.paced.measuredMs>=60000)
    rows.push({run,sharing,key,draws:cell.draws,triangles:cell.triangles,
      ...cell.paced.callbackMs,submitMax:cell.paced.submitMs.max,frames:cell.paced.frames})
  }
  console.log(mode,run,sharing,rows.at(-1))
  writeFileSync(dir+'/'+mode+'-summary.json',JSON.stringify(rows,null,2))
}
