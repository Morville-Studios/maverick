// Open a local playground until the tester closes their own browser window.
import {preview} from 'vite'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,mkdtempSync} from 'node:fs'
import {resolve} from 'node:path'

mkdirSync('.artifacts',{recursive:true})
const profile=mkdtempSync(resolve('.artifacts/controller-'))
const server=await preview({configFile:false,root:resolve('docs'),build:{outDir:resolve('docs/tutorial')},
  preview:{host:'127.0.0.1',port:0}})
try {
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/controller/'
  console.log(url)
  const browser=spawn(process.env.EDGE??'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    ['--no-first-run','--disable-background-networking','--user-data-dir='+profile,'--app='+url],{stdio:'ignore'})
  await once(browser,'exit')
} finally {
  await server.close()
}
