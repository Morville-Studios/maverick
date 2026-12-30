import {test} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {existsSync,readFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import {withTestBrowser} from './with-test-browser.mjs'

for(const kind of ['success','failure','timeout','socket'])test('owned process, socket, profile and server released on '+kind,{timeout:12000},async()=>{
  const server=createServer().listen(0,'127.0.0.1')
  await once(server,'listening')
  let profile,pid,done=false,sent
  const args=['-e',`require("node:fs").writeFileSync(process.argv[1].split("=")[1]+"/pid",String(process.pid));setInterval(()=>{},500)`,'--']
  const run=withTestBrowser(server,args,async(dir,track)=>{
    profile=dir
    for(let i=0;i<100&&!existsSync(dir+'/pid');i++)await wait(30)
    pid=Number(readFileSync(dir+'/pid','utf8'))
    track({readyState:1,send(s){sent=JSON.parse(s)},close(){done=true;if(kind==='socket')throw Error('socket error')}})
    if(kind==='timeout')return new Promise(()=>{})
    if(kind==='failure')throw Error('fixture failure')
  },{executable:process.execPath,grace:50,timeout:kind==='timeout'?3500:10000})
  if(kind!=='success')await assert.rejects(run,{failure:/fixture failure/,timeout:/timed out during: browser checks/,socket:/socket error/}[kind])
  else await run
  assert.equal(sent.method,'Browser.close')
  assert.ok(done)
  assert.throws(()=>process.kill(pid,0),{code:'ESRCH'})
  assert.equal(server.listening,false)
  assert.equal(existsSync(profile),false)
})
