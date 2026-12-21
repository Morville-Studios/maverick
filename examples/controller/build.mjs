import {build} from 'vite'
import {fileURLToPath} from 'node:url'

// Reuse the gallery's single Maverick browser bundle. Standalone Vite projects
// resolve the same public imports from npm without this gallery-only build.
const root=fileURLToPath(new URL('.',import.meta.url))
const outDir=fileURLToPath(new URL('../../docs/tutorial/controller/',import.meta.url))
await build({root,configFile:false,base:'./',publicDir:false,build:{
  outDir,emptyOutDir:false,target:'es2022',
  rollupOptions:{
    external:['@morvillestudios/maverick'],
    output:{
      paths:{'@morvillestudios/maverick':'../maverick.esm.js'},
      entryFileNames:'play.js',assetFileNames:'play.[ext]'
    }
  }
}})
