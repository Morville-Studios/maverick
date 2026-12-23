'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const digest=data=>createHash('sha256').update(data).digest('hex')

// Resolve project assets without following links outside the game.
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
// Resolve the engine only when a room is present.
async function checkRoom(root,room){
  const {validateRoom,inspectGLB}=await import('@morvillestudios/maverick/production')
  validateRoom(room)
  for(const item of room.assets){
    const data=fs.readFileSync(model(root,item.sha256))
    const info=inspectGLB(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
    for(const actor of room.actors.filter(a=>a.asset===item.id))
      for(const name of [actor.idle,actor.walk,actor.run,actor.jump])
        if(name&&!info.clips.includes(name))throw Error('Missing clip '+actor.id+'/'+name)
    if(data.length!==item.bytes||digest(data)!==item.sha256)throw Error('Changed model '+item.id)
  }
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
      const room=JSON.parse(fs.readFileSync(roomPath(root)))
      await checkRoom(root,room)
      for(const {sha256} of room.assets){
        this.emitFile({type:'asset',fileName:'models/'+sha256+'.glb',source:fs.readFileSync(model(root,sha256))})
      }
    },
    transformIndexHtml:{order:'pre',handler(html,ctx){
      if(ctx.filename===path.join(root,'index.html')||path.resolve(ctx.filename)===path.resolve(root,'index.html')){
        if(exists(root))return html.replace('/src/main.ts','/tools/room-entry.js')
      }
      return html
    }}
  }
}
module.exports={checkRoom,roomEntry,roomPath,model,digest}
