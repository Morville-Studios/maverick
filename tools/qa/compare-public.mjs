// Compare installed consumers in separate Node processes so Three instances stay isolated.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

function inventory(cwd){
  return JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',`
    import {readFileSync} from 'node:fs'
    import {resolve,sep} from 'node:path'
    import {fileURLToPath} from 'node:url'
    const {name,version,exports}=JSON.parse(readFileSync('node_modules/@morvillestudios/maverick/package.json'))
    const api={}
    for(const entry of Object.keys(exports)){
      const specifier=name+entry.slice(1)
      const url=import.meta.resolve(specifier)
      if(!fileURLToPath(url).startsWith(resolve('node_modules',name,'dist')+sep))
        throw Error('Expected the installed consumer for '+specifier+' in '+process.cwd())
      const mod=await import(url)
      for(const [key,value] of Object.entries(mod)){
        const path=entry+'#'+key
        api[path]=typeof value
        if(typeof value==='function'&&value.prototype)
          for(const [method,d] of Object.entries(Object.getOwnPropertyDescriptors(value.prototype)))
            if(method!=='constructor'&&typeof d.value==='function')api[path+'.'+method]='function'
      }
    }
    console.log(JSON.stringify({version,api,paths:Object.keys(exports)}))
  `],{cwd,encoding:'utf8'}))
}
const baseline=inventory(process.env.MAVERICK_REFERENCE_DIR??'.artifacts/m149/baseline')
const current=inventory('examples/spatial')
for(const key of baseline.paths)assert.ok(current.paths.includes(key),key)
for(const [key,type] of Object.entries(baseline.api))assert.equal(current.api[key],type,key)
console.log(baseline.version,current.version,baseline.paths.length,'entries retained,',
  Object.keys(baseline.api).length,'runtime names and prototype methods retained including aliases')
