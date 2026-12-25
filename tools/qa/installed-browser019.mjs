import {build} from 'vite'
import {browserSession} from './browser-session.mjs'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {join,resolve,dirname} from 'node:path'
import {copyFileSync,writeFileSync,mkdtempSync,realpathSync,rmSync} from 'node:fs'
import assert from 'node:assert/strict'

export async function installedBrowserCheck(directory,fixture,input){
  const pkg=realpathSync(resolve(directory))
  const root=mkdtempSync(join(dirname(dirname(dirname(pkg))),'browser-game-'))
  const file=join(root,'game.ts')
  try{
    copyFileSync(new URL(fixture,import.meta.url),file)
    writeFileSync(join(root,'package.json'),'{"type":"module","private":true}')
    assert.ok(realpathSync(createRequire(file).resolve('@morvillestudios/maverick')).startsWith(join(pkg,'dist')))
    const compiler=createRequire(import.meta.url).resolve('typescript/bin/tsc')
    execFileSync(process.execPath,[compiler,'--target','es2022','--module','nodenext','--moduleResolution','nodenext',
      '--strict','--typeRoots',join(root,'empty-types'),'--noEmit',file],{cwd:root,stdio:'inherit'})
    const built=await build({configFile:false,root,logLevel:'error',build:{write:false,target:'es2022',
      lib:{entry:file,formats:['es'],fileName:()=>'game.js'},rollupOptions:{output:{codeSplitting:false}}}})
    const js=[built].flat()[0].output.find(c=>c.type==='chunk'&&c.isEntry).code
    const encoded=Buffer.from(js).toString('base64')
    const browser=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??(process.platform==='win32'
      ?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
    try{
      const expression='import("data:text/javascript;base64,'+encoded+'").then(m=>m.check('+JSON.stringify(input)+'))'
      browser.socket.send(JSON.stringify({method:'Runtime.evaluate',id:1,params:{expression,userGesture:true,awaitPromise:true,returnByValue:true}}))
      const signal=AbortSignal.timeout(60000)
      for(;;){
        const message=JSON.parse((await once(browser.socket,'message',{signal}))[0].data)
        if(message.id!==1)continue
        if(message.error||message.result.exceptionDetails)throw Error(message.error?.message??message.result.result.description?.slice(0,400))
        return message.result.result.value
      }
    }finally{browser.close()}
  }finally{rmSync(root,{recursive:true,force:true})}
}
