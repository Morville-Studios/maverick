// Local hardware only. Resolve all engine and Three modules from one archive install.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {build} from 'vite'
import {installedRenderer} from './installed-browser13.mjs'

assert(process.argv[2],'Supply a clean consumer directory')
const root=resolve(process.argv[2])
const {path:renderer,modules,version}=await installedRenderer(root)
const env={...process.env,MAVERICK_RENDERER_DIST:renderer,MAVERICK_TEST_GPU:'hardware'}
const run=(...args)=>execFileSync(process.execPath,args,{env,stdio:'inherit'})
const temp=mkdtempSync(join(root,'m14-audio-'))
try{
  const entry=join(temp,'engine.js')
  writeFileSync(entry,"export * from '@morvillestudios/maverick'\n")
  const result=await build({root,configFile:false,publicDir:false,build:{
    write:false,target:'es2022',lib:{entry,formats:['es']},rollupOptions:{output:{codeSplitting:false}}
  }})
  const chunks=[result].flat().flatMap(bundle=>bundle.output).filter(item=>item.type==='chunk')
  assert.equal(chunks.length,1)
  const prefix=modules.replaceAll('\\','/')+'/'
  const imports=Object.keys(chunks[0].modules).filter(id=>/^(?:[A-Za-z]:)?[/\\]/.test(id))
    .map(id=>resolve(id.split('?')[0]).replaceAll('\\','/'))
  assert(imports.some(id=>id.startsWith(prefix+'@morvillestudios/maverick/')))
  for(const id of imports)assert(id.startsWith(prefix)||id===entry.replaceAll('\\','/'),id)
  const bundle=join(temp,'bundle.js')
  writeFileSync(bundle,chunks[0].code)
  run('tools/qa/browser-mix14.mjs',bundle)
  run('tools/qa/browser-audio-life.mjs',bundle)
}finally{
  rmSync(temp,{recursive:true,force:true,maxRetries:4})
}
run('tools/qa/strict14.mjs',root)
for(const suite of ['gpu14','motion14','ink14','stereo14','combined13']){
  const flags=suite==='combined13'?['--shared-view-work','--compare-batches']:[]
  run('packages/render3d/test/browser.mjs','--render-suite='+suite,...flags)
}
console.log('Installed M14 browser checks passed',version)
