import {cpSync,rmSync,readFileSync,writeFileSync} from 'node:fs'

// Discard obsolete output after folding preparation into the browser entry.
for (const file of ['preparation.js','preparation.d.ts'])
  rmSync(new URL('./dist/'+file,import.meta.url),{force:true})

// Keep the optional JS modules and their declarations out of the main entry.
for (const name of ['cinematic','xr'])
  cpSync(new URL('./src/'+name+'/',import.meta.url),new URL('./dist/'+name+'/',import.meta.url),{recursive:true})

// Use the manifest after CI assigns the patch, including in detached bundles.
const {version}=JSON.parse(readFileSync(new URL('../../package.json',import.meta.url),'utf8'))
writeFileSync(new URL('./dist/cinematic/version.js',import.meta.url),
  'export const rendererVersion3D = '+JSON.stringify(version)+'\n')
