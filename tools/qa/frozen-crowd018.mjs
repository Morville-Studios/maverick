// Replay the original test from its own archive without changing the current consumer.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {validateCrowdSeries} from './crowd-series018.mjs'

const mode=process.argv[2]
assert.ok(process.argv.length===3&&['--verify','--preflight','--measure','--shape-candidate'].includes(mode),'Use --verify, --preflight, --measure or --shape-candidate')
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const digest=(file,algorithm='sha256',format='hex')=>
  createHash(algorithm).update(readFileSync(file)).digest(format)
const manifest=read('docs/benchmarks/frozen-018.json')
const frozen=resolve('.artifacts/frozen/0.18.0')
const filename='morvillestudios-maverick-0.18.0.tgz'
assert.equal(manifest.filename,filename)
assert.equal(manifest.version,'0.18.0')
let archive=join(frozen,filename)
assert.equal('sha512-'+digest(archive,'sha512','base64'),manifest.integrity)
assert.equal(digest(join(frozen,'package-lock.json')),manifest.sha256['package-lock.json'])
const three=read(join(frozen,'package-lock.json')).packages['node_modules/three']
const inputs=['tools/qa/full-detail018.mjs','tools/qa/browser-production-scale.mjs',
  'docs/benchmarks/expanded-017.csv','docs/tutorial/cinema/amara.glb','docs/tutorial/cinema/rowan.glb']
const expected=['rowan','amara'].map(id=>({id,sha256:manifest.sha256['docs/tutorial/cinema/'+id+'.glb']}))
function verifyInstall(root){
  const installed=read(join(root,'node_modules/.package-lock.json')).packages
  assert.equal(installed['node_modules/'+manifest.name].integrity,manifest.integrity)
  assert.equal(installed['node_modules/three'].integrity,three.integrity)
}
if(mode==='--verify'){
  verifyInstall(join(frozen,'consumer'))
  for(const path of inputs)assert.equal(digest(path),manifest.sha256[path],path)
  for(const materials of ['isolated','shared'])for(let i=0;i<3;i++){
    const run=read(join(frozen,'layers018',materials+i+'.json'))
    assert.equal(run.integrity,manifest.integrity)
    assert.deepEqual(run.fixtures,expected)
    assert.equal(run.sharing,materials==='shared')
    validateCrowdSeries(run.crowds)
  }
  console.log('Verified frozen archive, dependency, fixture and launcher hashes and six retained series. No timing pass inferred.')
}else{
  assert.ok(!process.env.MAVERICK_CROWD_FIXTURES,'P16 requires original fixtures')
  const root=mkdtempSync(resolve('.artifacts/frozen-p16-'))
  const cli=process.env.npm_execpath??(process.platform==='win32'?
    join(dirname(process.execPath),'node_modules/npm/bin/npm-cli.js'):undefined)
  if(mode==='--shape-candidate'){
    assert.ok(cli,'Run via npm exec or set npm_execpath to npm-cli.js')
    const staging=join(root,'stage')
    mkdirSync(staging)
    execFileSync('tar',['-xf',archive,'-C',staging])
    const pkg=join(staging,'package')
    for(const key of ['actor-batch-shader','actor-batches','actor-cast-batch','actor-vertex','actor-shape-cache','actor-shape-pass']){
      for(const suffix of ['.js','.d.ts']){
        const module=join('dist/render3d',key+suffix)
        copyFileSync(module,join(pkg,module))
      }
    }
    const [trial]=JSON.parse(execFileSync(process.execPath,[cli,'pack','--offline','--ignore-scripts','--json','--pack-destination',staging],{cwd:pkg,encoding:'utf8'}))
    assert.equal(trial.version,'0.18.0')
    assert.equal(trial.name,manifest.name)
    archive=join(staging,trial.filename)
    manifest.integrity=trial.integrity
    manifest.size=trial.size
    manifest.files=trial.files.map(f=>f.path)
    console.log('Candidate',trial.integrity,trial.size)
  }
  const packages=join(root,'.artifacts/npm'),consumer=join(root,'examples/spatial')
  const out=join(root,'measurements')
  console.log('Independent run directory',root)
  mkdirSync(packages,{recursive:true})
  mkdirSync(consumer,{recursive:true})
  execFileSync('tar',['-xf',join(frozen,'source.tar'),'-C',root,...inputs,
    'tools/qa/gameplay-017.mjs','tools/qa/crowd-series018.mjs','packages/render3d/test/cel-diagnostics.js'])
  for(const path of inputs)assert.equal(digest(join(root,path)),manifest.sha256[path],path)
  for(const path of ['tools/qa/gameplay-017.mjs','tools/qa/crowd-series018.mjs','packages/render3d/test/cel-diagnostics.js'])
    assert.equal(digest(join(root,path)),digest(path),path)
  writeFileSync(join(root,'package.json'),'{"private":true,"type":"module"}')
  writeFileSync(join(consumer,'package.json'),'{"private":true}')
  copyFileSync(archive,join(packages,filename))
  writeFileSync(join(packages,'release.json'),JSON.stringify({packages:[manifest]}))
  const options={cwd:consumer,stdio:'inherit',windowsHide:true}
  const args=['install','--offline','--ignore-scripts','--no-audit','--no-fund','--no-save',join(packages,filename)]
  if(cli)execFileSync(process.execPath,[cli,...args],options)
  else execFileSync('npm',args,options)
  verifyInstall(consumer)
  if(mode==='--preflight'){
    execFileSync(process.execPath,['packages/render3d/test/browser.mjs','--render-suite=idle'],{
      stdio:'inherit',windowsHide:true,env:{...process.env,MAVERICK_TEST_GPU:'hardware',
        MAVERICK_RENDERER_DIST:join(consumer,'node_modules',manifest.name,'dist/render3d')}})
  }else execFileSync(process.execPath,[inputs[0]],{cwd:root,stdio:'inherit',windowsHide:true,
    env:{...process.env,MAVERICK_MEASUREMENT_DIR:out,MAVERICK_QA_DIR:root}})
}
