import {build} from 'vite'

// Single-file distribution for offline tutorials with no npm resolver.
await build({configFile:false,publicDir:false,build:{
  target:'es2022',outDir:'dist/browser',
  lib:{entry:'dist/esm/index.js',formats:['es'],fileName:()=>'index.js'},
  rollupOptions:{output:{codeSplitting:false}}
}})
