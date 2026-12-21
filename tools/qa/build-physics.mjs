import {copyFileSync} from 'node:fs'
import {build} from 'vite'

// Resolve JSON imports at build time so consumers need no schema loader.
const source='packages/physics-contract'
const outDir='dist/physics'
await build({configFile:false,publicDir:false,build:{
  outDir, minify:false, target:'es2022',
  lib:{entry:source+'/index.mjs',formats:['es','cjs'],
    fileName:format=>format==='es'?'index.mjs':'index.cjs'}
}})
for(const suffix of ['mts','cts'])copyFileSync(source+'/index.d.mts',outDir+'/index.d.'+suffix)
