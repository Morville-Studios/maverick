// Pass the absolute path to the installed scoped candidate, never the repository.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync,writeFileSync,realpathSync,mkdtempSync,rmSync} from 'node:fs'
import {dirname,isAbsolute,join,basename} from 'node:path'
import {execFileSync} from 'node:child_process'

assert.ok(process.argv[2]&&isAbsolute(process.argv[2]),'Expected absolute installed package directory')
const pkg=realpathSync(process.argv[2])
const modules=dirname(dirname(pkg))
assert.equal(basename(modules),'node_modules')
const metadata=JSON.parse(readFileSync(join(pkg,'package.json'),'utf8'))
assert.equal(metadata.name,'@morvillestudios/maverick')
const root=mkdtempSync(join(dirname(modules),'maverick-examples-'))
writeFileSync(join(root,'package.json'),JSON.stringify({private:true}))
const require=createRequire(import.meta.url)
const compiler=require.resolve('typescript/bin/tsc')
const examples={
  gameplay:`import {GameplayTags,EntityQueries,mountRuntimeExtensions} from '@morvillestudios/maverick'

const tags=new GameplayTags([{id:'actor'},{id:'hero',parents:['actor']}])
const world=new EntityQueries()
const stop=mountRuntimeExtensions(world,[{
  id:'hero',
  setup(index,defer){
    index.set('player',['movement','actor'])
    defer(()=>index.remove('player'))
  }
}])
try {
  if(!tags.matches(['hero'],'actor') || world.query({all:['movement']})[0]!=='player')
    throw Error('Missing player')
} finally { stop() }
if(world.query().length)throw Error('Leaked actor')
`,
  preview:`import {bindPose3D,warpMotion3D,AnimationGraph3D} from '@morvillestudios/maverick/production'

const pose=bindPose3D({
  root:'hips',duration:1,loop:false,linear:true,
  tracks:{hips:[{time:0,pos:[0,0,0]},{time:1,pos:[1,0,0]}]}
},{joints:{hips:{target:'hips'}}})
const cursor=warpMotion3D(pose.cursor(),.25,1,{position:[1,0,0],yaw:0})
const goal={position:[1.25,0,0] as const,yaw:.5}
const first=cursor.advance(.5,goal),last=cursor.advance(1,goal)
if(first.delta[0]+last.delta[0]!==1.25)throw Error('Root displacement mismatch')
const graph=new AnimationGraph3D({samples:[{clip:'walk',at:0}]})
if(graph.step(.1,0).weights.get('walk')!==1)throw Error('Missing preview weight')
if(cursor.advance(1,goal).delta[0]!==0)throw Error('Repeated root displacement')
`,
  camera:`import {CameraPriority3D,frameGroup3D,GameCamera3D} from '@morvillestudios/maverick/production'

const player=new GameCamera3D()
const base=player.step(1/60,{focus:[0,0,0],view:'third-person'})
const group=frameGroup3D([{center:[0,0,0],radius:.5},{center:[1,0,0],radius:.5}],
  {direction:[0,0,-1],fov:1,aspect:16/9})
if(!group.fits)throw Error('Group exceeded camera bounds')
const camera=new CameraPriority3D()
const normal={id:'play',camera:base,priority:0,seconds:.5}
const close={id:'group',camera:group.camera,priority:1,seconds:.5}
camera.step(0,[normal])
camera.step(0,[normal,close])
if(camera.step(.5,[normal,close]).id!=='group')throw Error('Wrong camera')
camera.step(0,[normal])
if(camera.step(.5,[normal]).camera.target[0]!==0)throw Error('Return failed')
player.reset()
`
}

try {
  if(process.argv.includes('--019')){
    const cells=join(root,'visibility-cells.test.mjs')
    const source=readFileSync('packages/render3d/test/visibility-cells.test.mjs','utf8')
    const specifier='../dist/production.js'
    assert.ok(source.includes(specifier))
    writeFileSync(cells,source.replace(specifier,metadata.name+'/production'))
    execFileSync(process.execPath,['--test',cells],{cwd:root,stdio:'inherit'})
    const tiles=readFileSync('docs/engineering/TILES-019.md','utf8').replaceAll('\r','')
    examples.tiles=tiles.split('\x60\x60\x60ts\n')[1].split('\x60\x60\x60')[0]+`
if(cell.x!==1||cell.y!==0||center.x!==44||center.y!==24||
   level.getDisplayTile('ground',1,0)!==6||level.getTile('ground',1,0)!==5)
  throw Error('Projected tile or animation mismatch')
level.setAnimationTime(200)
if(level.getDisplayTile('ground',1,0)!==5)throw Error('Tile loop mismatch')
`
  }
  const snippets=[]
  // Compile additions automatically. One guide cannot mask a missing example in another.
  for(const [file,minimum] of [
    ['docs/MAVERICK-018.md',5],
    ...(process.argv.includes('--019')?[['docs/MAVERICK-019.md',3],['docs/COMPETITOR-REVIEW-019.md',2],
      ['docs/engineering/TILES-019.md',1],['docs/engineering/BAKE-019.md',1],['docs/engineering/MASKS-019.md',1]]:[]),
    ['docs/engineering/PHYSICS-018.md',4],
    ['docs/benchmarks/renderer-018.md',3]
  ]){
    const start=snippets.length
    const markdown=readFileSync(file,'utf8').replaceAll('\r','')
    for(const [,code] of markdown.matchAll(/\x60{3}ts\n([\s\S]*?)\x60{3}/g)){
      const source=join(root,basename(file,'.md')+'-'+(snippets.length-start+1)+'.mts')
      writeFileSync(source,code)
      snippets.push(source)
    }
    assert.ok(snippets.length-start>=minimum,file+' must contain at least '+minimum+' TypeScript examples')
  }
  execFileSync(process.execPath,[compiler,'--target','es2022','--module','nodenext',
    '--strict','--typeRoots',join(root,'empty-types'),'--noEmit',...snippets],{cwd:root,stdio:'inherit'})
  console.log('PASS',snippets.length,'guide examples')
  for(const [name,code] of Object.entries(examples)){
    const source=join(root,name+'.mts')
    writeFileSync(source,code)
    const installed=createRequire(source)
    for(const match of code.matchAll(/from '([^']+)'/g)){
      assert.ok(match[1]===metadata.name||match[1]===metadata.name+'/production')
      assert.ok(realpathSync(installed.resolve(match[1])).startsWith(join(pkg,'dist')))
    }
    execFileSync(process.execPath,[compiler,'--target','es2022','--module','nodenext',
      '--moduleResolution','nodenext','--strict','--typeRoots',join(root,'empty-types'),source],{cwd:root,stdio:'inherit'})
    execFileSync(process.execPath,[join(root,name+'.mjs')],{cwd:root,stdio:'inherit'})
    console.log('PASS',name,metadata.version)
  }
} finally {
  rmSync(root,{recursive:true,force:true})
}
