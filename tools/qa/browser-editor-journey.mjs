import { editorBrowser, editorBrowserFlags } from './editor-browser.mjs';
// Pass a disposable editor-qa starter or a prepared example under .artifacts.
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict';
import fs from 'node:fs';

import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';


const project=path.resolve(process.argv[2])
const read=file=>fs.readFileSync(path.join(project,file),'utf8')
const {projectId,resources}=JSON.parse(read('maverick.project.json'))
const pilot=['circus','kungfu','management'].includes(projectId)
if(pilot)assert.ok(fs.realpathSync(project).startsWith(fs.realpathSync('.artifacts')+path.sep),'Use a disposable project')
else assert.equal(projectId,'editor-qa')
const sceneId=pilot&&projectId!=='management'?'title':'starter'
const scene=resources.find(r=>r.kind==='scene'&&r.id===sceneId).script
assert.ok(scene)
let built
const {createServer,preview}=await import(pathToFileURL(path.join(project,'node_modules/vite/dist/node/index.js')))
const server=await createServer({root:project,server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
await server.listen()
const origin='http://127.0.0.1:'+server.httpServer.address().port+'/tools/editor/'
fs.mkdirSync('.artifacts',{recursive:true});
const profile = fs.mkdtempSync(path.resolve('.artifacts/editor-journey-'));
const child = spawn(editorBrowser, [...editorBrowserFlags, '--remote-debugging-port=0','--user-data-dir='+profile,
  'http://127.0.0.1:'+server.httpServer.address().port+'/tools/editor/code-studio.html'],{ windowsHide:true,stdio:'ignore' });
let socket, failure;
child.on('error',error => { failure=error; });
try {
  const portFile = path.join(profile,'DevToolsActivePort');
  for(let i=0;i<100 && !failure && !fs.existsSync(portFile);i++)await wait(100);
  if(failure)throw failure;
  const port = parseInt(fs.readFileSync(portFile,'utf8'),10);
  let target;
  for (let i=0; i<100 && !target; i++) {
    const targets = await (await fetch('http://127.0.0.1:'+port+'/json')).json();
    target = targets.find(item=>item.type==='page' && item.url.endsWith('/code-studio.html'));
    if (!target) await wait(100);
  }
  if (!target) throw Error('No Code Studio target');
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});

  let serial=0
  const errors=[],pending=new Map()
  socket.onmessage=({data})=>{
    const {id,method,result,error,params}=JSON.parse(data)
    if(method==='Runtime.exceptionThrown'){
      const detail=params.exceptionDetails
      errors.push(detail.exception?.description??detail.text)
      console.error(errors.at(-1))
    }
    pending.get(id)?.(result,error)
  }
  function send(method,params={}){
    return new Promise((resolve,reject)=>{
      const id=++serial,timer=setTimeout(()=>reject(Error('Timeout '+method)),150000)
      pending.set(id,(result,error)=>{
        clearTimeout(timer);pending.delete(id)
        if(error||result.exceptionDetails)reject(Error(error?.message??result.exceptionDetails.exception?.description))
        else resolve(result)
      })
      socket.send(JSON.stringify({id,method,params}))
    })
  }
  const evaluate=async expression=>(await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.value
  console.log((await send('Browser.getVersion')).product)
  await send('Page.enable')
  await send('Runtime.enable')
  await send('Network.enable')
  await send('Network.setCacheDisabled',{cacheDisabled:true})
  await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:profile})
  for(const step of ['save','arm','debug','clear','play']){
    const page=['debug','play'].includes(step)?'index.html':'code-studio.html'
    await send('Page.navigate',{url:origin+page+'?test='+step})
    for(let i=0;i<150;i++){
      if(await evaluate("document.readyState==='complete' && location.search==='?test="+step+"'").catch(()=>false))break
      await wait(100)
    }
    const files=['maverick.project.json',...fs.readdirSync(path.join(project,'src'),{recursive:true})
      .map(f=>'src/'+f.replaceAll('\\','/')).filter(f=>fs.statSync(path.join(project,f)).isFile())]
    const contents=files.map(f=>[f,fs.readFileSync(path.join(project,f)).toString('base64')])
    const arg={contents,scene,step,sceneId,pilot}
    const result=await evaluate('('+exercise.toString()+')('+JSON.stringify(arg)+')')
    console.log(step,result)
    assert.equal(result,true)
  }
  for(let i=0;i<100&&!fs.readdirSync(profile).some(f=>f.endsWith('.zip'));i++)await wait(100)
  const zip=fs.readdirSync(profile).find(f=>f.endsWith('.zip'))
  assert.equal(fs.readFileSync(path.join(profile,zip)).readUInt32LE(0),0x04034b50)
  const assets=fs.readdirSync(path.join(project,'dist/assets')).filter(f=>f.endsWith('.js'))
  assert.ok(assets.length>0)
  for(const file of assets)assert.doesNotMatch(read('dist/assets/'+file),/__maverickPlayLine/)
  built=await preview({root:project,configFile:false,preview:{host:'127.0.0.1',port:0}})
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.draws=0
    for(const method of ['drawElements','drawArrays','drawElementsInstanced']){
      const original=WebGL2RenderingContext.prototype[method]
      WebGL2RenderingContext.prototype[method]=function(...args){window.draws++;return original.apply(this,args)}
    }
  `})
  await send('Page.navigate',{url:'http://127.0.0.1:'+built.httpServer.address().port+'/'})
  for(let i=0;i<300;i++){
    if(await evaluate("window.draws>0 && document.querySelectorAll('#game-root canvas').length===1 && !document.querySelector('[data-maverick-loading]')").catch(()=>false))break
    await wait(100)
  }
  const before=await evaluate('window.draws')
  assert.ok(before>0,await evaluate('location.href+document.body.innerText.slice(0,300)+window.draws'))
  await wait(700)
  assert.ok(await evaluate("window.draws>"+before+" && document.querySelectorAll('#game-root canvas').length===1 && !document.querySelector('[data-maverick-loading]') && document.querySelector('#game-root canvas').getContext('webgl2').getError()===0"))
  assert.deepEqual(errors,[])
  console.log('Checked web ZIP and production scripts and running preview')
}finally{
  if(socket?.readyState===1)socket.send(JSON.stringify({id:2147483647,method:'Browser.close'}));
  socket?.close();child.kill();await built?.close();await server.close()
}

async function exercise({contents,scene,step,sceneId,pilot}){
  const $=id=>document.getElementById(id)
  const status=()=>($('editor-status')??$('status'))?.textContent
  async function until(test,n=300){
    while(n--){if(test())return;await new Promise(resolve=>setTimeout(resolve,50))}
    throw Error('Waiting for '+test+' '+status()+' '+$('play-inspector')?.textContent+' '+$('ide-check-output')?.textContent)
  }
  // Populate the browser's private filesystem. Only the native picker is substituted.
  const folder=await (await navigator.storage.getDirectory()).getDirectoryHandle('starter',{create:true})
  for(const [file,data] of contents){
    const parts=file.split('/');let dir=folder
    for(const name of parts.slice(0,-1))dir=await dir.getDirectoryHandle(name,{create:true})
    const writer=await (await dir.getFileHandle(parts.at(-1),{create:true})).createWritable()
    await writer.write(Uint8Array.from(atob(data),c=>c.charCodeAt(0)));await writer.close()
  }
  window.showDirectoryPicker=async()=>folder
  if(step==='debug'||step==='play'){
    if(!pilot){
      const settings=$('ins-state')
      const original=settings.value
      settings.value=JSON.stringify({color:'#ac4321'})
      settings.dispatchEvent(new Event('change'))
      if(!status().includes('instance state overrides'))throw Error('Could not edit hero settings: '+status())
      $('btn-undo').click()
      if(settings.value!==original)throw Error('Undo did not restore hero settings')
      $('btn-redo').click()
      if(JSON.parse(settings.value).color!=='#ac4321')throw Error('Redo did not restore edited hero settings')
    }
    $('btn-open-project').click()
    await until(()=>!$('btn-export-web').disabled)
    if(pilot&&sceneId==='title')$('full-launch').checked=true
    const inspector=()=>$('play-inspector').textContent
    const paused=()=>$('btn-pause').textContent.includes('Resume')
    for(let i=0;i<2;i++){
      $('btn-play').click()
      await until(()=>inspector().includes('Scene: '+sceneId)&&$('play-root').querySelector('canvas'))
      if(step==='debug'){
        await until(()=>paused()&&inspector().includes('Before '+scene+':')&&inspector().includes('dt = '))
      }else{
        await until(()=>inspector().includes('Last draw:'))
        if(paused()||inspector().includes('Before '))throw Error('Breakpoint remained active')
        $('btn-pause').click()
        await until(paused)
      }
      if($('btn-step').disabled)throw Error('Step disabled: '+status())
      $('btn-step').click()
      await until(()=>status().includes('Stepped 1 fixed frame.'))
      $('btn-pause').click()
      await until(()=>step==='debug'?paused()&&status().includes('Paused after frame'):!paused())
      $('btn-play').click()
      await until(()=>!$('play-root').querySelector('canvas')&&inspector().includes('Start Play'))
    }
    if(step==='play'){
      $('btn-export-web').click()
      await until(()=>status().includes('for web hosting'),2200)
    }
  }else{
    await $('open').onclick()
    $('files').value=scene;await $('files').onchange()
    const source=$('source')
    if(step==='save'){
      if(pilot){
        // Make a visible, reversible code edit without changing the game clock.
        const comment=source.value.includes('// Editor QA update 1')?'// Editor QA update 2':'// Editor QA update 1'
        source.value=source.value.replace(/ *\/\/ Editor QA update.*\n/g,'\n')
          .replace(/(onUpdate\([^)]*\)[^{]*\{)\s*/, '$1\n    '+comment+'\n    ')
      }else source.value=source.value.includes('Editor QA starter')?source.value.replace('Editor QA starter','Editor QA repeat'):source.value.replace(/Maverick starter|Editor QA repeat/,'Editor QA starter')
      source.dispatchEvent(new Event('input'))
      await $('export').onclick()
      await until(()=>status().includes('Saved '+scene))
    }else if(step==='arm'){
      if(!source.value.includes('Editor QA '))throw Error('Edit was not saved')
      const line=source.value.split('\n').findIndex(v=>v.includes(pilot?'// Editor QA update':'this.elapsed += dt'))+(pilot?2:1)
      $('line-number').value=line;$('go-line').click();$('break-line').click()
      await until(()=>status().includes('Breakpoint before '+scene+':'+line))
    }else{
      $('clear-line').click()
      await until(()=>status().includes('Line breakpoint cleared'))
    }
  }
  return true
}
