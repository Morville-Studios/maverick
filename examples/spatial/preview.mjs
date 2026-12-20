import {preview} from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import {output} from './build.mjs'

const {TOWN_HOST='127.0.0.1',TOWN_CERT,TOWN_KEY}=process.env
if(!TOWN_CERT || !TOWN_KEY)throw Error('Set TOWN_CERT and TOWN_KEY for the HTTPS preview')
const root=path.join(output,'town')
fs.accessSync(path.join(root,'index.html'))
const server=await preview({root:output,configFile:false,build:{outDir:root},
  preview:{host:TOWN_HOST,port:4173,strictPort:true,
    https:{cert:fs.readFileSync(TOWN_CERT),key:fs.readFileSync(TOWN_KEY)}}})
server.printUrls()
