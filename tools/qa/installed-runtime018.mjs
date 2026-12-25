import {pathToFileURL} from 'node:url'
import {build} from 'vite'
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve,dirname,join} from 'node:path'
import assert from 'node:assert/strict'
const pkg=resolve(process.argv[2]??'examples/spatial/node_modules/@morvillestudios/maverick')
const name='@morvillestudios/maverick'
const read=p=>readFileSync(p,'utf8')
assert.equal(JSON.parse(read(join(pkg,'package.json'))).name,name)
const suite=mkdtempSync(join(dirname(dirname(dirname(pkg))),'.runtime018-'))
writeFileSync(join(suite,'package.json'),JSON.stringify({private:true,type:'module'}))
const save=(file,code)=>{
  const p=join(suite,file)
  writeFileSync(p,code)
  return p
}
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit',windowsHide:true})
try{
  const tests=['input-contexts','loop-and-input','shape-cast','gameplay018','trace018','network018','locale-extension018'].map(id=>
    save(id+'.test.cjs',read('.tmp-test/test/'+id+'.test.js').replaceAll(/require\("\.\.\/src[^"]*"\)/g,'require("'+name+'")')))
  const spatial=code=>code.replaceAll('../dist/solid-surface.js',name+'/production')
    .replaceAll('../dist/physics-effects.js',name+'/production').replaceAll('../dist/production.js',name+'/production')
    .replaceAll('../dist/runtime-physics.js',name+'/runtime-physics').replaceAll('../dist/index.js',name+'/render3d')
  for(const id of ['camera-screen','surface-sweep','camera-director','motion-runtime','navigation-runtime','terrain-runtime','world-travel','particle-system','runtime-visibility','projected-marks','provider']){
    // Tests inspect the installed texture registry and use its seeded fixture helper.
    // Game APIs are loaded only through public entry points.
    const code=spatial(read('packages/render3d/test/'+id+'.test.mjs'))
      .replaceAll(/..\/dist\/(particles|material-program|passes|preflight)\.js/g,(_,file)=>pathToFileURL(join(pkg,'dist/render3d/'+file+'.js')).href)
    tests.push(save(id+'.test.mjs',code))
  }
  save('glb-fixture.js',read('packages/render3d/test/glb-fixture.js'))
  run('--test',...tests)
  if(process.argv.includes('--node-only'))console.log('Browser checks requested separately')
  else{
    const entry=save('entry.mjs',"export * from '"+name+"'")
    const outDir=join(suite,'browser')
    await build({configFile:false,publicDir:false,build:{target:'es2022',outDir,
      lib:{entry,formats:['es'],fileName:()=>'index.js'},rollupOptions:{output:{codeSplitting:false}}}})
    const bundle=join(outDir,'index.js')
    run('tools/qa/browser-jobs.mjs',bundle)
    run('tools/qa/browser-sound.mjs',bundle)
    run('tools/qa/browser-network.mjs',pkg,bundle)
    run('tools/qa/browser-probe018.mjs',save('ui.mjs',read('tools/qa/ui-probe018.mjs').replaceAll(/'\.\.\/\.\.\/src\/[^']+'/g,"'"+name+"'")))
    save('cluster-probe.js',read('packages/render3d/test/cluster-probe.js'))
    run('tools/qa/browser-probe018.mjs',save('cluster.mjs',spatial(read('packages/render3d/test/cluster-scale.js'))))
  }
}finally{rmSync(suite,{recursive:true,force:true})}
