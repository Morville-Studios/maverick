import {cpSync,rmSync} from 'node:fs'

// Discard obsolete output after folding preparation into the browser entry.
for (const file of ['preparation.js','preparation.d.ts'])
  rmSync(new URL('./dist/'+file,import.meta.url),{force:true})

// Keep the optional JS modules and their declarations out of the main entry.
for (const name of ['cinematic','xr'])
  cpSync(new URL('./src/'+name+'/',import.meta.url),new URL('./dist/'+name+'/',import.meta.url),{recursive:true})
