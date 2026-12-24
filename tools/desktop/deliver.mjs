#!/usr/bin/env node
// Package only the authored web build. Never resolve project code or dependencies.
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'

const usage='maverick-deliver NAME WEB_DIST NEW_OUTPUT [all|windows|linux|mobile] [STEAM_APP_ID DEPOT_ID]'
const portable=s=>/^[a-z0-9_-][\w. -]*$/i.test(s)&&!/[. ]$/.test(s)&&
  !/^(?:com[1-9]|lpt[1-9]|aux|con|nul|prn)(?:\.|$)/i.test(s)
function inventory(dir){
  const result=[]
  const used=new Set()
  function walk(relative){
    for(const entry of fs.readdirSync(path.join(dir,relative),{withFileTypes:true})){
      const key=relative+entry.name
      assert.ok(portable(entry.name)&&!used.has(key.toLowerCase()),'Non-portable or duplicate filename '+key)
      assert.ok(entry.name!=='node_modules'&&!entry.isSymbolicLink(),'Expected a self-contained web build at '+key)
      used.add(key.toLowerCase())
      if(entry.isDirectory())walk(key+'/')
      else{
        assert.ok(entry.isFile(),'Unexpected file '+key)
        result.push(key)
      }
    }
  }
  walk('')
  assert.ok(result.includes('index.html'),'Missing index.html in web build')
  return result.sort()
}

// The browser keeps the old worker until all its clients close. Cache keys
// include the scope so two games on the same site never clean each other up.
function offlineWorker(files,revision){
  return `const prefix='maverick:'+self.registration.scope+':'
const key=prefix+'${revision}'
const files=${JSON.stringify(files)}
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(key)
  await cache.addAll(files.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
  e.respondWith((async()=>{
    const cache=await caches.open(key)
    const url=new URL(e.request.url)
    if(url.pathname===new URL(self.registration.scope).pathname)url.pathname+='index.html'
    return await cache.match(url.href,{ignoreSearch:true})??fetch(e.request)
  })())
})
`
}

function mobile(dir,files){
  const entry=path.join(dir,'index.html')
  const html=fs.readFileSync(entry,'utf8')
  assert.ok(/<\/body\s*>/i.test(html),'Mobile output requires a closing body tag')
  const registration='maverick-register.js',worker='maverick-offline.js'
  assert.ok(!files.some(f=>[registration,worker].includes(f.toLowerCase())),'Reserved offline filename')
  fs.writeFileSync(entry,html.replace(/<\/body\s*>/i,'<script src="./'+registration+'"></script></body>'))
  fs.writeFileSync(path.join(dir,registration),
    "if('serviceWorker'in navigator)navigator.serviceWorker.register('./maverick-offline.js').catch(console.error)\n")
  const hash=createHash('sha256')
  const paths=[...files,registration]
  for(const file of paths)hash.update(file+'\0').update(createHash('sha256').update(fs.readFileSync(path.join(dir,file))).digest())
  fs.writeFileSync(path.join(dir,worker),offlineWorker(paths,hash.digest('hex')))
}

function desktop(dir,output,name,platform,port,app,depot){
  const content=path.join(output,'content')
  fs.mkdirSync(content,{recursive:true})
  const file=name+(platform==='windows'?'.exe':'')
  const exe=path.resolve(content,file)
  execFileSync('go',['build','-trimpath','-buildvcs=false','-ldflags','-X main.title='+name+' -X main.port='+port,'-o',exe,'main.go'],
    {cwd:dir,env:{...process.env,GOOS:platform,GOARCH:'amd64',CGO_ENABLED:'0',GOPROXY:'off',GOTOOLCHAIN:'local',GOWORK:'off'},stdio:'inherit'})
  if((process.platform==='win32'?'windows':process.platform)===platform&&process.arch==='x64')
    execFileSync(exe,['--probe'],{stdio:'inherit'})
  if(app){
    const script=`"AppBuild"
{
  "AppID" "${app}"
  "Desc" "${name} ${platform} x64 preview"
  "Preview" "1"
  "ContentRoot" "content"
  "BuildOutput" "logs"
  "Depots"
  {
    "${depot}"
    {
      "FileMapping"
      {
        "LocalPath" "${file}"
        "DepotPath" "."
      }
    }
  }
}
`
    fs.writeFileSync(path.join(output,'preview.vdf'),script)
  }
  return exe
}

export function buildGame(name,input,out,target='all',app,depot,port){
  assert.ok(/^[a-z][a-z0-9_-]{0,47}$/i.test(name)&&portable(name),usage)
  assert.ok(['all','linux','windows','mobile'].includes(target),usage)
  if(app!==undefined||depot!==undefined){
    assert.ok(['windows','linux'].includes(target),'Use separate PC builds and depot IDs for Steam previews')
    for(const id of [app,depot])assert.match(id??'',/^[1-9]\d{0,9}$/)
  }
  const files=inventory(input)
  const dir=fs.mkdtempSync(path.join(tmpdir(),'maverick-deliver-'))
  try{
    const web=path.join(dir,'public')
    for(const file of files){
      const destination=path.join(web,file)
      fs.mkdirSync(path.dirname(destination),{recursive:true})
      fs.copyFileSync(path.join(input,file),destination)
    }
    if(target!=='mobile')fs.copyFileSync(new URL('./launcher.go',import.meta.url),path.join(dir,'main.go'))
    const address=port??49152+createHash('sha256').update(name).digest().readUInt16BE(0)%16384
    for(const platform of target==='all'?['windows','linux','mobile']:[target]){
      const dest=target==='all'?path.join(out,platform):out
      if(platform==='mobile'){
        mobile(web,files)
        fs.cpSync(web,dest,{recursive:true})
      }else{
        const exe=desktop(dir,dest,name,platform,address,app,depot)
        if(target!=='all')return exe
      }
    }
    return path.resolve(out)
  }finally{
    // Only the private staging directory created by this invocation.
    fs.rmSync(dir,{recursive:true,force:true})
  }
}

if(process.argv[1]&&fs.realpathSync(process.argv[1])===import.meta.filename){
  const [name,input,out,target,app,depot,...extra]=process.argv.slice(2)
  if(name==='--help')console.log(usage)
  else{
    assert.ok(name&&input&&out&&!extra.length,usage)
    fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true})
    fs.mkdirSync(out)
    console.log(buildGame(name,input,out,target,app,depot))
  }
}
