import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve,join,dirname,basename} from 'node:path'
import assert from 'node:assert/strict'
import {build} from 'vite'

// Run from the checkout after tsc -p tsconfig.test.json. Only tests move into
// the isolated consumer. Public package exports resolve through its node_modules.
const pkg=resolve(process.argv[2]??'')
assert.equal(basename(pkg),'maverick')
assert.equal(basename(dirname(pkg)),'@morvillestudios')
const modules=dirname(dirname(pkg))
assert.equal(basename(modules),'node_modules')
assert.equal(JSON.parse(readFileSync(join(pkg,'package.json'),'utf8')).name,'@morvillestudios/maverick')
const suite=mkdtempSync(join(dirname(modules),'.physics018-'))
writeFileSync(join(suite,'package.json'),JSON.stringify({private:true,type:'module'}))
const load=p=>readFileSync(p,'utf8')
const save=(name,source)=>{
  assert.ok(!/\.\.\/(src|dist|packages)\//.test(source),'Unexpected local module in '+name)
  const file=join(suite,name)
  writeFileSync(file,source)
  return file
}
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
try{
  const root=['content-018','runtime2d-018'].map(name=>{
    const code=load('.tmp-test/test/'+name+'.test.js')
    assert.ok(code.includes('require("../src")'))
    return save(name+'.test.cjs',code.replaceAll('require("../src")','require("@morvillestudios/maverick")'))
  })
  const physics=load('packages/render3d/test/physics-018.test.mjs')
    .replaceAll('../dist/runtime-physics.js','@morvillestudios/maverick/runtime-physics')
    .replaceAll(/\.\.\/dist\/[^']+\.js/g,'@morvillestudios/maverick/production')
  run('--test',...root,save('physics.test.mjs',physics))
  const entry=save('browser.mjs',"export * from '@morvillestudios/maverick'")
  const outDir=join(suite,'browser')
  await build({configFile:false,publicDir:false,build:{target:'es2022',outDir,
    lib:{entry,formats:['es'],fileName:()=>'index.js'},rollupOptions:{output:{codeSplitting:false}}}})
  run('tools/qa/browser-controls018.mjs',join(outDir,'index.js'))
  run('tools/qa/browser-recovery018.mjs',join(outDir,'index.js'))
  run(save('lean.mjs',load('tools/qa/npm-lean.mjs')))
  const endurance=load('tools/qa/physics-endurance-018.mjs')
    .replace('../../packages/render3d/dist/runtime-physics.js','@morvillestudios/maverick/runtime-physics')
  run(save('endurance.mjs',endurance))
}finally{rmSync(suite,{recursive:true,force:true})}
