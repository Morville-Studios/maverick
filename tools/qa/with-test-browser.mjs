import {spawn} from 'node:child_process'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
import {resolve} from 'node:path'

async function bounded(promise,ms){
  let timer
  try{
    return await Promise.race([promise.then(()=>true),new Promise(done=>{timer=setTimeout(()=>done(false),ms)})])
  }finally{clearTimeout(timer)}
}

export async function closeServer(server){
  const pending=server.httpServer?server.close():new Promise((done,fail)=>{
    server.close(error=>error?fail(error):done())
  })
  ;(server.httpServer??server).closeAllConnections?.()
  if(!await bounded(pending,5000))throw Error('QA server failed to close')
}

// A CDP close request is asynchronous. Wait for the exact spawned process
// before removing its private profile. Never search by browser name or PID.
export async function withTestBrowser(server,args,run,{
  timeout=1800000,phase=()=>'browser checks',
  executable=process.env.EDGE||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  grace=3000
}={}){
  let profile,child,closed,socket,closing,timer
  async function dispose(){
    clearTimeout(timer)
    let socketError
    try{
      if(child){
        if(socket?.readyState===1){
          try{socket.send(JSON.stringify({id:2147483647,method:'Browser.close'}))}catch{}
          await bounded(closed,grace)
        }
        // A broken debugging socket must not strand the owned child.
        try{socket?.close()}catch(error){socketError=error}
        if(child.pid&&child.exitCode===null&&child.signalCode===null)child.kill('SIGKILL')
        // Under CPU pressure Windows can deliver the child close notification
        // late. Keep the profile until the owned process confirms shutdown.
        if(!await bounded(closed,15000))throw Error('Test browser shutdown unconfirmed, retained '+profile)
      }
      if(profile)await rm(profile,{recursive:true,force:true,maxRetries:8,retryDelay:150})
      if(socketError)throw socketError
    }finally{
      try{await closeServer(server)}
      finally{
        process.off('SIGINT',interrupt)
        process.off('SIGTERM',terminate)
      }
    }
  }
  const close=()=>closing??=dispose()
  const cancel=code=>close().catch(console.error).finally(()=>process.exit(code))
  const interrupt=()=>cancel(130),terminate=()=>cancel(143)
  try{
    const root=resolve('.artifacts')
    await mkdir(root,{recursive:true})
    profile=await mkdtemp(resolve(root,'edge-'))
    child=spawn(executable,[...args,'--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'})
    closed=new Promise(done=>child.once('close',done))
    process.once('SIGINT',interrupt)
    process.once('SIGTERM',terminate)
    const failure=new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Error('Browser regression timed out during: '+phase())),timeout)
      child.once('error',reject)
      child.once('exit',code=>reject(Error('Unexpected browser exit '+code)))
    })
    return await Promise.race([failure,run(profile,ws=>socket=ws)])
  }finally{await close()}
}
