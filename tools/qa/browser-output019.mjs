import {readFileSync} from 'node:fs'
import {installedBrowserCheck} from './installed-browser019.mjs'

const file=new URL('../../examples/circus/src/content/audio/jump.wav',import.meta.url)
const input='data:audio/wav;base64,'+readFileSync(file).toString('base64')
console.log(JSON.stringify(await installedBrowserCheck(process.argv[2],'./spatial-output019.ts',input),null,2))
