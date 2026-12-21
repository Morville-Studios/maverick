'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {createHash,randomUUID}=require('node:crypto')
const digest=data=>createHash('sha256').update(data).digest('hex')

// Only the fixed room document and content-addressed, embedded GLBs are writable.
function location(root,...parts){
  let current=root
  for(const part of parts){
    current=path.join(current,part)
    if(fs.lstatSync(current,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Linked room path')
  }
  return current
}
function roomPath(root){return location(root,'public','room.json')}
function model(root,hash){
  if(!/^[a-f0-9]{64}$/.test(hash))throw Error('Invalid model fingerprint')
  return location(root,'.maverick-room','models',hash+'.glb')
}
function exists(root){
  return fs.existsSync(roomPath(root))
}
// Defer resolution until a Three project actually requests room operations.
const loadModule=specifier=>import(specifier)
async function roomRequest(root,input){
  const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'))
  if(!pkg.devDependencies?.['@morvillestudios/maverick-render3d'])throw Error('Room Studio requires a Three.js project')
  const {validateRoom,starterRoom,inspectGLB}=await loadModule('@morvillestudios/maverick-render3d/production')
  const file=roomPath(root)
  if(input.kind==='model'){
    const bytes=Buffer.from(input.base64,'base64')
    if(bytes.length<28||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||
      bytes.readUInt32LE(8)!==bytes.length||digest(bytes)!==input.hash)throw Error('Invalid model')
    inspectGLB(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
    const target=model(root,input.hash)
    fs.mkdirSync(path.dirname(target),{recursive:true})
    if(!fs.existsSync(target))fs.writeFileSync(target,bytes,{flag:'wx'})
    if(digest(fs.readFileSync(target))!==input.hash)throw Error('Corrupt local model')
    return {hash:input.hash}
  }
  const source=exists(root)?fs.readFileSync(file):null
  const revision=source?digest(source):null
  if(input.kind==='open')return {revision,room:source?JSON.parse(source):starterRoom()}
  if(input.kind!=='save'&&input.kind!=='check')throw Error('Unknown room operation')
  if(input.kind==='save'&&revision!==input.revision)throw Error('Room changed. Reopen before saving.')
  const room=input.kind==='save'?input.room:JSON.parse(source)
  validateRoom(room)
  for(const item of room.assets){
    const data=fs.readFileSync(model(root,item.sha256))
    const info=inspectGLB(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
    for(const actor of room.actors.filter(a=>a.asset===item.id))
      for(const name of [actor.idle,actor.walk,actor.run,actor.jump])
        if(name&&!info.clips.includes(name))throw Error('Missing clip '+actor.id+'/'+name)
    if(data.length!==item.bytes||digest(data)!==item.sha256)throw Error('Changed model '+item.id)
  }
  if(input.kind==='check')return {revision}
  const data=JSON.stringify(room,null,2)+'\n'
  fs.mkdirSync(path.dirname(file),{recursive:true})
  const tmp=file+'.'+randomUUID()+'.tmp'
  fs.writeFileSync(tmp,data,{flag:'wx'})
  try{fs.renameSync(tmp,file)}finally{fs.rmSync(tmp,{force:true})}
  return {revision:digest(data)}
}

function roomEntry(){
  let root,build
  return {
    name:'maverick-room',
    configResolved(config){root=config.root;build=config.command==='build'},
    configureServer(server){
      server.middlewares.use((req,res,next)=>{
        const match=/^\/models\/([a-f0-9]{64})\.glb$/.exec(req.url)
        if(!match||req.method!=='GET')return next()
        const file=model(root,match[1])
        if(!fs.existsSync(file))return next()
        res.setHeader('Content-Type','model/gltf-binary')
        fs.createReadStream(file).on('error',next).pipe(res)
      })
    },
    async buildStart(){
      if(!build||!exists(root))return
      await roomRequest(root,{kind:'check'})
      for(const {sha256} of JSON.parse(fs.readFileSync(roomPath(root))).assets){
        this.emitFile({type:'asset',fileName:'models/'+sha256+'.glb',source:fs.readFileSync(model(root,sha256))})
      }
    },
    transformIndexHtml:{order:'pre',handler(html,ctx){
      if(ctx.filename===path.join(root,'index.html')||path.resolve(ctx.filename)===path.resolve(root,'index.html')){
        if(exists(root))return html.replace('/src/main.ts','/tools/editor/room-entry.js')
      }
      return html
    }}
  }
}
module.exports={roomRequest,roomEntry}
