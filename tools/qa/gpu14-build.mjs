// Local qualification only. Build real game entry points in a disposable
// workspace. No game, registry pin or project source is edited in place.
import {build} from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {chunkBytes} from './gpu14-result.mjs'
import assert from 'node:assert/strict'

const [name,archive,...games]=process.argv.slice(2)
if(!name||!/^[a-z0-9-]+$/i.test(name)||!archive)throw Error('Expected run name and .tgz package')
const root=path.resolve(process.env.M14_ISOLATED==='1'?'.artifacts/gpu14-isolated':'.artifacts/gpu14-browser')
const work=path.join(root,name)
const pkg=path.join(work,'node_modules/@morvillestudios/maverick')
const read=file=>fs.readFileSync(file,'utf8')
const digest=file=>createHash('sha512').update(fs.readFileSync(file)).digest('base64')
function sourceDigest(root,office){
  const folder=office?root:path.join(root,'src')
  const hash=createHash('sha256')
  const files=office?['index.html','office.mjs','simulation.mjs']:fs.readdirSync(folder,{recursive:true}).sort()
  for(const entry of files){
    const file=path.join(folder,entry)
    const stat=fs.lstatSync(file)
    assert.ok(!stat.isSymbolicLink(),'Source links are not eligible for qualification')
    if(stat.isFile())hash.update(entry.replaceAll('\\','/')).update(fs.readFileSync(file))
  }
  return hash.digest('hex')
}
const integrity=digest(archive)
const baselines={
  prior:'GVHEhTtSeaEI53lGf5faA9ZQNx4fUXxvnKMTYUBA+SemagvnTHbQj3+UKzJtCWhx6Rm96pJukpFWo/vxJDBZiw==',
  prior121:'a52gg3dHNAkWiWDopg4fN5gRSRJyGtJa7wopRA9SG6ewow/hOhGV59KOS/xRAFzNxLxb96VVc9dTe1uKNY0uCA=='
}
const reference=Object.hasOwn(baselines,name)
if(reference)assert.equal(integrity,baselines[name],'wrong published baseline')
else assert.ok(!Object.values(baselines).includes(integrity),'label published packages as baselines')
if(!fs.existsSync(pkg)){
  fs.mkdirSync(pkg,{recursive:true})
  execFileSync('tar',['-xf',path.resolve(archive),'-C',pkg,'--strip-components=1'])
  fs.cpSync('node_modules/three',path.join(work,'node_modules/three'),{recursive:true})
  fs.writeFileSync(path.join(work,'integrity'),integrity)
}
assert.equal(read(path.join(work,'integrity')),integrity,'use a fresh run name for a new archive')
const diagnostic=name.startsWith('diagnostic-')
if(diagnostic)fs.cpSync('packages/render3d/dist',path.join(pkg,'dist/render3d'),{recursive:true})
const info=JSON.parse(read(path.join(pkg,'package.json')))
const three=JSON.parse(read(path.join(work,'node_modules/three/package.json'))).version
assert.equal(info.dependencies.three,three)
for(const game of games.length?games:['circus','kungfu','office3d','cards']){
  assert(['circus','kungfu','office3d','cards','arena'].includes(game))
  const cards=game==='cards'||game==='arena',office=game==='office3d'
  const snapshot=path.join(root,'reference',game)
  assert.ok(fs.existsSync(path.join(snapshot,'index.html')),'Supply the authorized original fixture under reference/'+game)
  const source=cards?snapshot:path.resolve('examples',game)
  if(cards){
    const fingerprint=createHash('sha256').update(fs.readFileSync(path.join(snapshot,'src/game/CardFinish.ts'))).digest('hex')
    assert.equal(fingerprint,game==='cards'?'bb1a2947f772df60dfbd693694dd442e13eb3830e60dac9cfa0e2e0da6457b90':
      '632afab20e4ade805998ac0d1eab6d02e27704f1ca590db4d036a5138bedb8ef','Wrong card coating fixture')
  }
  const from=cards||reference?snapshot:source
  const original=sourceDigest(from,office)
  if(game==='arena')assert.equal(original,'4074b93cb344f6269dcf01b9f75846ee62b0f96ddfcf53445996b6d05f6f1386')
  const dest=path.join(work,game)
  for(const item of ['src','package.json','index.html','tsconfig.json','office.mjs','simulation.mjs','maverick-logo.png',...(cards?['public']:[])]){
    if(fs.existsSync(path.join(from,item)))fs.cpSync(path.join(from,item),path.join(dest,item),{recursive:true})
  }
  if(office){
    const assets=path.join(dest,'public')
    fs.mkdirSync(assets,{recursive:true})
    for(const [file,src] of Object.entries({
      'logo.png':'docs/tutorial/logo.png','celia.glb':'examples/mission/public/celia.glb',
      'amara.glb':'docs/tutorial/office/amara.glb','rowan.glb':'docs/tutorial/office/rowan.glb'
    }))fs.copyFileSync(src,path.join(assets,file))
    const html=path.join(dest,'index.html')
    fs.writeFileSync(html,read(html).replace(/<script type="importmap">.*?<\/script>/,''))
  }
  if(cards&&!reference){
    assert(process.env.M14_CARD_MIGRATION,'Pass the approved local migration fixture as M14_CARD_MIGRATION')
    const script=path.resolve(root,process.env.M14_CARD_MIGRATION)
    assert.equal(path.dirname(script),root)
    ;(await import(pathToFileURL(script))).migrate(dest,game)
  }
  if(game==='arena'){
    const {inject}=await import(pathToFileURL(path.join(root,'inject.mjs')))
    inject(dest)
  }
  const main=path.join(dest,office?'office.mjs':'src/main.ts')
  fs.writeFileSync(main,read(main).replace(office?/new OfficeGame\(/:/const game = new /,
    office?'window.checkGame = new OfficeGame(':'const game = (window as Window & {checkGame?:unknown}).checkGame = new ')
    .replace("from '/engine.js'","from '@morvillestudios/maverick'"))
  // Use the same trial UI and local state in each arm, without a running API.
  if(cards){
    const session=path.join(dest,'src/game/Session.ts')
    fs.writeFileSync(session,read(session).replace(/const endpoint =[\s\S]*?\+ "\/arena";/,'const endpoint = "/arena";'))
  }
  // Do not let games without a manifest inherit Maverick's workspace self-reference.
  const manifestFile=path.join(dest,'package.json')
  if(!fs.existsSync(manifestFile))fs.writeFileSync(manifestFile,JSON.stringify({name:'qa-'+game,private:true,type:'module'}))
  const aliases=[
    {find:/^(?:\.\.\/)+maverick\.esm\.js$/,replacement:'@morvillestudios/maverick'},
    {find:'/office-simulation.mjs',replacement:path.join(dest,'simulation.mjs').replaceAll('\\','/')},
  ]
  const output=await build({root:dest,configFile:false,mode:cards?'trial':'production',logLevel:'error',
    resolve:{alias:aliases},build:{outDir:'dist',emptyOutDir:true}})
  const modules=(Array.isArray(output)?output:[output]).flatMap(o=>o.output)
    .flatMap(chunk=>Object.keys(chunk.modules??{}))
    .map(file=>file.replaceAll('\\','/').split('?')[0]).filter(file=>/^(?:[a-z]:)?\//i.test(file))
  const prefix=work.replaceAll('\\','/')+'/'
  const engine=prefix+'node_modules/@morvillestudios/maverick/'
  assert.ok(modules.some(file=>file.startsWith(engine)),'No installed engine in this game')
  for(const file of modules)assert.ok(file.startsWith(prefix),'Unexpected module outside isolated build: '+file)
  const files=fs.readdirSync(path.join(dest,'dist'),{recursive:true}).filter(f=>f.endsWith('.js'))
  const chunks=files.map(f=>fs.readFileSync(path.join(dest,'dist',f)))
  const manifest={name,game,version:info.version,three,integrity,diagnostic,archiveBytes:fs.statSync(archive).size,
    engineModules:modules.filter(file=>file.startsWith(engine)).length,original,fixture:sourceDigest(dest,office),
    bundles:Object.fromEntries(files.map(f=>[f,digest(path.join(dest,'dist',f))])),
    ...chunkBytes(chunks)}
  fs.writeFileSync(path.join(dest,'build.json'),JSON.stringify(manifest))
  console.log(manifest)
}
