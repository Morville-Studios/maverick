// Local fixtures only. Vite supplies the loopback WebSocket server.
import {createServer} from 'vite'
import {browserSession} from './browser-session.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
const root=resolve(process.argv[2]??'.')
const {GameAuthority}=createRequire(import.meta.url)(resolve(root,process.argv[2]?'dist/cjs/index.js':'.tmp-test/src/GameConnection.js'))
const bundle=readFileSync(process.argv[3]??'dist/browser/index.js')
async function tab(i,token){
  const {browserGamePipe,ReplicationClient}=await import('/engine.js')
  const fail=e=>fetch('/error',{method:'POST',body:String(e)})
  const settings={ordered:true,reliable:true,rejected:fail}
  const open=async()=>{
    const socket=new WebSocket('ws://'+location.host+'/?token='+token,'vite-hmr')
    await new Promise((ok,no)=>{socket.onmessage=ok;socket.onerror=no})
    return browserGamePipe(socket,settings)
  }
  const signal=new BroadcastChannel('maverick'+token)
  const mailbox=new Map(),pending=new Map()
  signal.onmessage=({data:[key,data]})=>{
    if(pending.has(key)){pending.get(key)(data);pending.delete(key)}
    else mailbox.set(key,data)
  }
  const put=(key,value)=>signal.postMessage([key,value])
  const take=key=>mailbox.has(key)?Promise.resolve(mailbox.get(key)):new Promise(ok=>pending.set(key,ok))
  async function exchange(pipe,key){
    const received=new Set()
    const complete=new Promise(ok=>pipe.listen(n=>{
      if(n!==received.size||n<0||n>=50)fail('order '+key+' '+n)
      received.add(n)
      if(received.size===50)ok()
    }))
    put(key+i,true)
    await take(key+(1-i))
    for(let n=0;n<50;n++)pipe.send(n)
    await complete
    put(key+'end'+i,true)
    await take(key+'end'+(1-i))
    pipe.close()
  }
  try{
    if(i<2){
      // Identical pending GETs may be coalesced by the browser. Each
      // participant needs its own arrival at this two-party barrier.
      await fetch('/ready/'+i,{cache:'no-store'})
      for(let cycle=0;cycle<=20;cycle++){
        const pipe=await open()
        pipe.send({relay:cycle,id:i})
        await exchange(pipe,'ws'+cycle+'-')
      }
      const certificate=await RTCPeerConnection.generateCertificate({name:'ECDSA',namedCurve:'P-256'})
      for(let cycle=0;cycle<=20;cycle++){
        const pc=new RTCPeerConnection({iceServers:[],certificates:[certificate]})
        const key='rtc'+cycle+'-'
        async function local(){
          await pc.setLocalDescription(i?await pc.createAnswer():await pc.createOffer())
          if(pc.iceGatheringState!=='complete')await new Promise(ok=>pc.onicegatheringstatechange=()=>{
            if(pc.iceGatheringState==='complete')ok()
          })
          put(key+'sdp'+i,pc.localDescription.toJSON())
        }
        const channel=i?new Promise(ok=>pc.ondatachannel=e=>ok(e.channel)):pc.createDataChannel('test',{ordered:true})
        if(!i)await local()
        await pc.setRemoteDescription(await take(key+'sdp'+(1-i)))
        if(i)await local()
        const dc=await channel
        if(dc.readyState!=='open')await new Promise(ok=>dc.onopen=ok)
        await exchange(browserGamePipe(dc,settings),key)
        pc.close()
      }
    }
    for(let cycle=0;cycle<20;cycle++){
      const pipe=await open()
      const client=new ReplicationClient('game'+cycle,String(i),{advance:s=>s.x++,interpolate:a=>a})
      await new Promise(ok=>{pipe.listen(packet=>{
        client.receive(packet)
        if(packet.tick===cycle){
          client.input({axes:[],held:[],pressed:[],released:[],touches:[]})
          pipe.send(client.packet())
        }else{
          if(client.sample().size!==8||Array.from(client.sample().values()).some(s=>s.x!==cycle+1))fail('state')
          pipe.send({done:true})
          ok()
        }
      })
      pipe.send({cycle,id:i})})
      pipe.close()
      while(await (await fetch('/next/'+cycle)).text()!=='ready')await new Promise(ok=>setTimeout(ok,15))
    }
    await fetch('/done')
  }finally{signal.close()}
}
let error,done=0,cycle=0,authority,save,inputs=0,confirmed=0
const ready=[],connections=new Set(),relays=new Map()
function start(){
  authority=new GameAuthority('game'+cycle,1/60,{advance:s=>s.x++,interpolate:a=>a},save)
  if(save)assert.equal(hash(authority.save()),hash(save))
  else for(let i=0;i<8;i++)authority.server.spawn(String(i),{x:0})
}
function hash(value){return createHash('sha256').update(JSON.stringify(value)).digest('hex')}
start()
const server=await createServer({configFile:false,appType:'custom',publicDir:false,
  server:{host:'127.0.0.1',port:0,watch:null},optimizeDeps:{noDiscovery:true}})
server.middlewares.use((req,res)=>{
  const url=req.url
  if(url==='/engine.js'){res.setHeader('Content-Type','text/javascript');return res.end(bundle)}
  if(url.startsWith('/tab/')){
    res.setHeader('Content-Type','text/html')
    return res.end('<script type="module">('+tab+')('+Number(url.slice(5))+',"'+server.config.webSocketToken+'").catch(e=>fetch("/error",{method:"POST",body:e.stack}))</script>')
  }
  if(url==='/ready/0'||url==='/ready/1'){
    ready.push(res)
    if(ready.length===2)ready.forEach(r=>r.end())
    return
  }
  if(url.startsWith('/next/')){
    res.end(cycle>Number(url.slice(6))?'ready':'wait')
    return
  }
  if(url==='/done')done++
  if(url==='/error')req.on('data',v=>error=Error(String(v)))
  res.end()
})
server.ws.on('vite:client:connect',(_,client)=>{
  const socket=client.socket
  connections.add(socket)
  socket.on('close',()=>connections.delete(socket))
  socket.once('message',raw=>{
    const hello=JSON.parse(String(raw))
    if('relay' in hello){
      const key=hello.relay+'-'+hello.id
      relays.set(key,socket)
      socket.on('close',()=>relays.delete(key))
      socket.on('message',v=>relays.get(hello.relay+'-'+(1-hello.id)).send(String(v)))
      return
    }
    assert.equal(hello.cycle,cycle)
    authority.connect(String(hello.id),{
      send:data=>socket.send(JSON.stringify(data)),close:()=>socket.close(),
      listen(fn){
        function receive(raw){
          const packet=JSON.parse(String(raw))
          if(packet.done){
            if(++confirmed===8){
              save=authority.save()
              authority.stop()
              assert.equal(authority.connections,0)
              cycle++
              inputs=confirmed=0
              start()
            }
          }else{
            fn(packet)
            if(++inputs===8)assert.equal(authority.step().size,0)
          }
        }
        socket.on('message',receive)
        return ()=>socket.off('message',receive)
      }
    },e=>error=e)
  })
})
await server.listen()
const browser=await browserSession(process.env.MAVERICK_CHROMIUM_PATH??(process.platform==='win32'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome'))
try{
  for(let i=0;i<8;i++)browser.socket.send(JSON.stringify({id:i+1,method:'Target.createTarget',
    params:{url:server.resolvedUrls.local[0]+'tab/'+i}}))
  for(let i=0;i<1200&&!error&&(done!==8||connections.size);i++)await wait(100)
  if(error)throw error
  console.log({done,cycle,inputs,confirmed,connections:connections.size,relays:relays.size,ready:ready.length})
  assert.equal(done,8)
  assert.equal(cycle,20)
  assert.equal(connections.size,0)
  assert.equal(relays.size,0)
}finally{authority.stop();browser.close();await server.close()}
