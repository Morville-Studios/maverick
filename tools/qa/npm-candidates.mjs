import {requiredAPIs} from './check-npm-consumer.mjs'
import {byteLimits,checkBytes,packageBytes} from './distribution-budgets12.mjs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { createGame, checkHeadlessGame, checkStartupGraph } from './npm-game.mjs'
import { inspectFiles, inspectGraph } from './npm-boundary.mjs'
import { installedGuides, publicEntries } from './release-docs.mjs'
import { candidates, destination, digest, missing, read, verify } from './npm-release.mjs'

const root = process.cwd()
const npm = (cwd, ...args) => execFileSync(process.execPath, [process.env.npm_execpath, ...args],
  { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim()
const [base] = candidates
fs.mkdirSync(destination, {recursive: true})
function packCandidate({directory, name, tag}) {
  const [preview] = JSON.parse(npm(directory,'pack','--dry-run','--json','--ignore-scripts'))
  const [pack] = JSON.parse(npm(directory, 'pack', '--json', '--ignore-scripts', '--pack-destination', destination))
  const {version, filename, integrity, size, files} = pack
  assert.deepEqual(pack.files, preview.files)
  assert.equal(pack.name, name)
  assert.equal(digest(filename), integrity)
  const paths = files.map(file => file.path)
  inspectFiles(directory,paths)
  const allowed = /^dist\/(?:esm\/TimersAndTweens\.(?:js|d\.ts)|(?:esm|cjs)\/(?:index\.js|package\.json)|index\.d\.ts|physics\/index\.(?:[mc]js|d\.[mc]ts)|render3d\/(?:package\.json|[\w/-]+(?:\.d\.ts|\.js)))$/
  const required = ['tools/strict-build.cjs','tools/strict-build.d.cts','tools/analysis.mjs','tools/desktop/deliver.mjs','tools/desktop/launcher.go','LICENSE','README.md','package.json','docs/AI-GUIDE.md','docs/DEVICE-SCORE.md','docs/HANDOFF-200.md','docs/HANDOFF-audio-life.md','docs/HANDOFF-gpu.md','dist/index.d.ts']
  for (const file of paths) assert.ok(required.includes(file) || allowed.test(file), file)
  for (const file of required) assert.ok(paths.includes(file), file)
  // Inspect both distribution formats, declarations and optional entry points.
  for (const file of paths.filter(name => /^dist\/.*\.(?:[cm]?js|[cm]?ts)$/.test(name))) {
    const body = fs.readFileSync(path.join(directory, file), 'utf8')
    assert.doesNotMatch(body, /\b(?:Canvas2DContext|canvasTextureSurface|present2D|native2D|ViewportRendererMode|WebGL2Renderer|ActiveRenderer|_overlayCanvas|_canvas2DCtx)\b/, file+' contains a retired drawing path')
  }
  for(const file of paths.filter(name=>name.endsWith('.js'))){
    const code=fs.readFileSync(path.join(directory,file),'utf8')
    assert.doesNotMatch(code,/^\s*\/\/[#@]\s*sourceMappingURL=/m,file+' references an unpublished source map')
  }
  const checkExports = item => {
    if(typeof item==='string')assert.ok(paths.includes(item.slice(2)),item)
    else Object.values(item).forEach(checkExports)
  }
  checkExports(read('package.json').exports)
  console.log(name, version, size, integrity)
  return {name, version, filename, tag, integrity, size, files: paths}
}
const revision = execFileSync('git', ['rev-parse','HEAD'], {encoding:'utf8'}).trim()
const reuse=process.argv.includes('--verified')
const portable=process.argv.includes('--portable')
if(portable)console.log('Portable package checks. Run npm run qualify:local for browser and runtime qualification.')
if(!reuse){
  const packages=candidates.map(packCandidate)
  fs.writeFileSync(path.join(destination,'release.json'), JSON.stringify({revision, packages}, null, 2)+'\n')
}
const packages=verify(revision)

// npm checks published versions even during --dry-run. Use the same integrity
// rules as publication, before running any publish command for this version.
if (!reuse && !process.argv.includes('--local-only')) {
  const pending = await missing(packages)
  for (const {filename, tag} of pending) {
    npm(destination, 'publish', filename, '--dry-run', '--ignore-scripts', '--access=public', '--tag', tag, '--loglevel=error')
  }
  console.log('Publication dry runs:', pending.length, 'Already published:', packages.length - pending.length)
}

async function render(dir) {
  const entry = path.join(dir, 'probe.js')
  fs.copyFileSync('tools/qa/npm-browser.mjs',entry)
  for(const file of ['animated-bounds.js','render-parity.js','glb-fixture.js','material-probe.js','cluster-probe.js']){
    fs.copyFileSync('packages/render3d/test/'+file,path.join(dir,file))
  }
  fs.copyFileSync('tools/qa/skin.browser.mjs',path.join(dir,'skin.browser.mjs'))
  fs.copyFileSync('test/gpu-drawing.browser.mjs',path.join(dir,'quad-check.mjs'))
  await build({root:dir, configFile:false, logLevel:'error', build:{
    outDir:'probe', lib:{entry, formats:['iife'], name:'Probe', fileName:()=>'probe.js'}
  }})
  const html = path.join(dir,'probe/index.html')
  fs.writeFileSync(html,'<main style="height:128px;width:128px"></main><script src="probe.js"></script>')
  const browser = process.env.CHROME_BIN || (process.platform === 'win32'
    ? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : 'google-chrome')
  const dom = execFileSync(browser, ['--headless=new',...(process.platform==='win32'?['--edge-skip-compat-layer-relaunch']:[]),'--use-angle=swiftshader','--enable-unsafe-swiftshader',
    '--no-first-run','--disable-background-networking','--user-data-dir='+path.join(dir,'profile'),
    '--virtual-time-budget=10000','--dump-dom',pathToFileURL(html).href], {encoding:'utf8',timeout:60000,stdio:['ignore','pipe','pipe']})
  assert.match(dom, /<body>render-ok<\/body>/)
}

async function checkConsumer(kind,scratch) {
  const dir=createGame(kind==='sprite'?'isometric':'starter',scratch)
  const manifest = read(path.join(dir,'package.json'))
  const pins={...manifest.dependencies,...manifest.devDependencies}
  assert.deepEqual(Object.keys(pins).filter(name=>name.startsWith('@morvillestudios/')),[base.name])
  for (const pkg of packages) assert.equal(pins[pkg.name],pkg.version)
  // Keep build tooling out of the dependency graph under inspection.
  fs.writeFileSync(path.join(dir,'package.json'),'{"private":true,"type":"module"}')
  npm(dir,'install','--include=dev','--ignore-scripts','--no-audit','--no-fund','--save-dev',...packages.map(p=>path.join(destination,p.filename)))
  const instructions = fs.readFileSync(path.join(dir,'AGENTS.md'),'utf8')
  const guide = 'node_modules/@morvillestudios/maverick/docs/AI-GUIDE.md'
  assert.ok(instructions.includes(']('+guide+'#morville-consumer-capability-brief)'),
    'Generated project must link to the installed capability brief')
  const guideText = fs.readFileSync(path.join(dir,guide),'utf8')
  assert.match(guideText, /^## Morville consumer capability brief\r?$/m)
  assert.match(guideText, /First step for every task/)
  const installed = read(path.join(dir,'package-lock.json')).packages
  assert.deepEqual(Object.keys(installed).sort(),['', ...packages.map(p=>'node_modules/'+p.name),
    'node_modules/three'].sort())
  const guideImports=new Set()
  for (const pkg of packages) {
    const key = 'node_modules/'+pkg.name
    assert.equal(installed[key].integrity,pkg.integrity)
    assert.equal(installed[key].version,pkg.version)
    inspectFiles(path.join(dir,key),pkg.files)
    const sizes=packageBytes(path.join(destination,pkg.filename),path.join(dir,key))
    for(const [metric,bytes] of Object.entries(sizes))checkBytes(metric,bytes)
    console.log('Verified package sizes',sizes)
    const config = read(path.join(dir,key,'package.json'))
    assert.equal(config.version,pkg.version)
    assert.deepEqual(config.exports,read('package.json').exports)
    publicEntries(config,pkg.files,requiredAPIs(config.name))
    for(const statement of installedGuides(path.join(dir,key),pkg))guideImports.add(statement)
    assert.equal(config.name,pkg.name)
    assert.deepEqual(config.dependencies ?? {},{three:'0.180.0'})
    assert.equal(fs.readFileSync(path.join(dir,key,'LICENSE'),'utf8'),fs.readFileSync('LICENSE','utf8'))
  }
  const run = (...args) => execFileSync(process.execPath,args,{cwd:dir,stdio:'inherit'})
  // Exercise each roadmap runtime family through installed public entries.
  if(kind==='rig'&&!portable){
    fs.copyFileSync('tools/qa/npm-analysis12.mjs',path.join(dir,'analysis-test.mjs'))
    run('analysis-test.mjs')
    fs.copyFileSync('tools/qa/rigid-sleep12.mjs',path.join(dir,'rigid-sleep.mjs'))
    run('rigid-sleep.mjs')
    const adaptive=fs.readFileSync('packages/render3d/test/character-budget.test.mjs','utf8')
      .replace('@maverick/renderer-internal/production',base.name+'/production')
      .replace('../../physics-contract/index.mjs',base.name+'/physics')
      .replace("new URL('../../../docs/tutorial/town/tiers/'+f,import.meta.url)",
        "path.join("+JSON.stringify(path.resolve('docs/tutorial/town/tiers'))+",f)")
    fs.writeFileSync(path.join(dir,'adaptive.mjs'),"import path from 'node:path'\n"+adaptive)
    // Exercise the installed public entry without staging engine source.
    const productionChecks=['animated-surface-pair','body-effectors','grip-track','transform-space',
      'character-quality','portrait11','joint-limit13','surface-regions13','room-traffic','room-checkpoint13'].map(name=>{
      const fixture=fs.readFileSync('packages/render3d/test/'+name+'.test.mjs','utf8')
        .replaceAll('@maverick/renderer-internal/production',base.name+'/production')
        .replace(/from '\.\.\/dist\/[\w-]+\.js'/g,"from '"+base.name+"/production'")
      assert.ok(fixture.includes(base.name+'/production'))
      fs.writeFileSync(path.join(dir,name+'.mjs'),fixture)
      return name+'.mjs'
    })
    run('--test','adaptive.mjs',...productionChecks)
    fs.copyFileSync('tools/qa/npm-lean.mjs',path.join(dir,'npm-lean.mjs'))
    run('npm-lean.mjs')
  }
  const expected = requiredAPIs(base.name)
  for(const [entry,apis] of Object.entries(expected)){
    run('-e',`const api=require('${entry}');
      for(const key of '${apis}'.split(' '))if(typeof api[key]!=='function')throw Error('Missing CJS '+key)`)
    run('--input-type=module','-e',`import * as api from '${entry}';
      for(const key of '${apis}'.split(' '))if(typeof api[key]!=='function')throw Error('Missing '+key)`)
  }
  // Only original data crosses into this project. Validation runs in the installed SDK.
  for(const part of ['physics','binding','manifest']){
    const file=kind+'.'+part+'.json'
    fs.copyFileSync('packages/physics-contract/fixtures/'+file,path.join(dir,file))
  }
  const snapshot=`
    import assert from 'node:assert/strict'
    import fs from 'node:fs'
    import {PhysicsError,openPhysics,validatePhysics,resolvePhysicsProfile,physicsSchemas} from '@morvillestudios/maverick/physics'
    const bytes=file=>fs.readFileSync(file)
    const data=part=>JSON.parse(bytes('${kind}.'+part+'.json'))
    const binding=data('binding'),descriptor=data('physics'),manifest=data('manifest')
    const snapshot=validatePhysics(descriptor,binding,'combat')
    assert.deepEqual(await openPhysics(manifest,binding,bytes,'combat'),snapshot)
    for(const profile of ['cinematic','gameplay','combat','crowd','lightweight']){
      const resolved=resolvePhysicsProfile(descriptor,binding,profile)
      assert.deepEqual(resolved.fallbacks,[])
      assert.deepEqual(resolved.snapshot,await openPhysics(manifest,binding,bytes,profile))
    }
    assert.ok(Object.isFrozen(snapshot.descriptor.shapes))
    for(const key of ['descriptor','binding','reference']){
      assert.equal(physicsSchemas[key].$id,'urn:maverick:physics:1:'+key)
      assert.ok(Object.isFrozen(physicsSchemas[key]))
    }
    assert.throws(()=>validatePhysics({...descriptor,version:2},binding),PhysicsError)
    assert.throws(()=>validatePhysics(descriptor,{...binding,assetId:'wrong'}),PhysicsError)
    await assert.rejects(openPhysics(manifest,binding,()=>new Uint8Array()),PhysicsError)
    assert.equal(await openPhysics({},binding,()=>assert.fail()),null)
  `
  run('-e',`
    const {validatePhysics}=require('@morvillestudios/maverick/physics')
    const read=part=>require('./${kind}.'+part+'.json')
    if(validatePhysics(read('physics'),read('binding'),'combat').profile.id!=='combat')throw Error('CJS physics')
  `)
  if(!portable)run('--input-type=module','-e',snapshot+(kind==='rig' ? `
    import {CharacterPhysics3D,GarmentLayer3D} from '@morvillestudios/maverick/production'
    const positions=Float32Array.of(0,0,0,1,0,0,0,1,0)
    const layer=new GarmentLayer3D({positions,indices:[0,1,2]})
    assert.equal(layer.correct(positions,[],{selfContact:true,foldRelaxation:'local'}),0)
    assert.throws(()=>layer.correct(positions,[],{foldRelaxation:'invalid'}),/fold relaxation/)
    layer.dispose()
    const pose={root:{position:[0,0,0]},anchors:{
      spine:{position:[0,1,0]},hand:{position:[.3,1.1,0]},
      blade:{position:[.4,1.1,0]},braid:{position:[0,1.28,-.12]}
    },clip:{id:'strike',frame:6}}
    const actor=new CharacterPhysics3D(snapshot,pose)
    if(actor.frame.shapes.length!==6)throw Error('Incomplete rig')
    actor.dispose()
  ` : `
    import {GameElement,GameLog,GameLogLevels,samplePhysics2D} from '@morvillestudios/maverick'
    class Sprite extends GameElement {onUpdate(){} onDraw(){}}
    const element=new Sprite(new GameLog('test',GameLogLevels.warn),{name:'test',pos:{x:0,y:0}})
    if(!samplePhysics2D({id:'test',snapshot,element,anchors:new Map([['hand',{x:10,y:-21}]])}).length)
      throw Error('Empty sprite')
  `))
  for (const spec of [base.name,base.name+'/dist']) {
    run('-e',`if(typeof require('${spec}').Game !== 'function') throw Error('CJS')`)
    run('--input-type=module','-e',`import {Game} from '${spec}'; if(typeof Game !== 'function') throw Error('ESM')`)
  }
  fs.writeFileSync(path.join(dir,'check.cts'),`import sdk = require('${base.name}'); import dist = require('${base.name}/dist'); import physics = require('@morvillestudios/maverick/physics'); const s:sdk.PhysicsSnapshot2D=physics.validatePhysics({},{}); const Game: typeof sdk.Game = dist.Game`)
  fs.writeFileSync(path.join(dir,'check.mts'),`import {Game} from '${base.name}'; import {Game as DistGame} from '${base.name}/dist'; import {type PhysicsSnapshot, type PhysicsDescriptor, type PhysicsBinding,validatePhysics} from '@morvillestudios/maverick/physics'; declare const d:PhysicsDescriptor,b:PhysicsBinding; const state:PhysicsSnapshot=validatePhysics(d,b);`+
    (kind==='rig' ? `import {mountViewport,prepareFrame,prepareFrameAsync,prepareGLB} from '${base.name}/render3d'; import {createCameraBank,createOfflineCapture3D,captureSequence} from '${base.name}/cinematic'; import {createHeadset} from '${base.name}/xr'; import {type RigPhysicsSnapshot,type GarmentCorrection3D,ParticleEmitter3D,WaterSurface3D,starterRoom,createRoomSimulation} from '${base.name}/production'; const correction:GarmentCorrection3D={selfContact:true,foldRelaxation:'local'}; declare const game:Game; if(game.Viewport.Three)createCameraBank(game.Viewport.Three).dispose(); const rig:RigPhysicsSnapshot=state; createRoomSimulation(starterRoom()).step(); const view=mountViewport(document.body,{shareActorMaterials:true}); new ParticleEmitter3D({preset:'snow'}).attach(view).update(1); new WaterSurface3D({reflection:256}).attach(view); const bank=createCameraBank(view); bank.dispose(); const offline=createOfflineCapture3D(document.createElement("canvas"),{studio:true}); offline.dispose(); view.dispose()` : ''))
  fs.writeFileSync(path.join(dir,'shared-draw.mts'),`
    import type {Game,Draw2D as RootDraw} from '@morvillestudios/maverick'
    import type {Draw2D,SamplingViewport3D} from '@morvillestudios/maverick/render3d'
    declare const game:Game, draw:Draw2D, world:SamplingViewport3D
    const a:RootDraw=draw, b:Draw2D=game.Viewport.Draw
    const c:SamplingViewport3D|null=game.Viewport.Three, d:typeof game.Viewport.Three=world
  `)
  const leanTypes = `
    import {TweenManager,Easing} from '@morvillestudios/maverick/tween'
    import {parseCubeData,kelvinSRGB,scopes} from '@morvillestudios/maverick/color'
    import {CastLibrary3D,inspectGLB} from '@morvillestudios/maverick/cast'
    import {createScreenViewport,worldToIso} from '@morvillestudios/maverick/screen'
    import {CharacterPhysics3D,cameraSegment3D} from '@morvillestudios/maverick/runtime-physics'
    import {PreviewQuality3D,GameVideo,transformSpace3D,solveBodyEffectors3D,gripTrack3D,sweepAnimatedSurfaces3D} from '@morvillestudios/maverick/production'
    import {rendererVersion3D,type Options,type Settings,type CameraDiagnostics3D} from '@morvillestudios/maverick/cinematic'
    import {limitJointRotation3D,closestSurfacePair3D,type SurfacePairOptions3D} from '@morvillestudios/maverick/production'
    import {validatePortrait3D,resolvePortrait3D,CharacterQuality3D,CharacterPreparation3D} from '@morvillestudios/maverick/production'
    import type {Actor3D,AssetInfo,ClipMorphBinding3D} from '@morvillestudios/maverick/render3d'
    import {createSessionSaveMenu,type SaveSession} from '@morvillestudios/maverick'
    const bindings=(asset:AssetInfo):readonly ClipMorphBinding3D[]|null|undefined=>asset.clips[0]?.morphBindings
    const resident=(profiler:FrameProfiler3D):number|undefined=>profiler.characterPasses()?.resident
    const menu=(storage:SaveSession<{tick:number}>)=>createSessionSaveMenu(storage,()=>({tick:0}),saved=>{void saved.tick})
    void [bindings,resident,menu]
    const preview:Actor3D={id:'a',asset:'hero',portrait:resolvePortrait3D({version:1,materials:{head:{role:'skin'}}},{})}
    validatePortrait3D(preview.portrait!)
    void [CharacterPreparation3D,new CharacterQuality3D()]
    const props:Options={batchShadows:true,attachments:[{node:'mug',actor:'lead',joint:'hand',space:'joint',pivot:[1,0,0]}]}
    const lighting:Settings={indirect:{denoise:true,samples:48},atmosphere:{
      seconds:1,softParticles:true,resolution:.5,volumes:[{center:[0,1,0],radii:[2,1,2],density:.2}]
    }}
    const feeds:Options={profile:true,feeds:[{node:'wall',width:320,height:180,panel:{
      id:'aux',rect:[0,0,1,1],position:[0,1,4],target:[0,1,0],fov:.8,settings:lighting
    }}]}
    const sameBuild=(report:CameraDiagnostics3D)=>report.version===rendererVersion3D
    const pair:SurfacePairOptions3D={regions:[{id:'left',mesh:'body'},{id:'right',mesh:'body'}]}
    void [feeds,sameBuild,pair,closestSurfacePair3D,limitJointRotation3D]
    const captureVideo=(source:GameVideo)=>source.snapshotAt(.5,{fps:24}).then(s=>s.frameNumber)
    void [transformSpace3D,solveBodyEffectors3D,gripTrack3D,sweepAnimatedSurfaces3D,captureVideo,props,lighting]
    void createScreenViewport
    void worldToIso
    void CharacterPhysics3D
    void cameraSegment3D
    new PreviewQuality3D({mode:'auto'}).observe(16)
    import {bindPoseBlend3D,bindPose3D,type LocalPose3D,type PoseClip3D,type PoseBinding3D} from '@morvillestudios/maverick/pose'
    declare const clip:PoseClip3D, binding:PoseBinding3D
    const localPose:LocalPose3D=bindPose3D(clip,binding).sampleInto(0)
    bindPoseBlend3D(localPose.joints,localPose.joints,localPose.joints).blendInto(localPose,localPose,.5)
    import {CrowdDirector3D,CrowdPlanner3D} from '@morvillestudios/maverick/crowd'
    new TweenManager().to({x:0},{x:1},1,Easing.linear)
    const data:Float32Array=parseCubeData('').data
    const color:[number,number,number]=kelvinSRGB(5500)
    scopes({width:1,height:1,rgba:new Uint8Array(4)})
    inspectGLB(new ArrayBuffer(0),{metadata:true})
    new CrowdPlanner3D()
    import {RuntimeTrace,RuntimeDiagnostics,ReplicationServer,ReplicationClient,type ReplicationRules} from '@morvillestudios/maverick'
    import {FrameProfiler3D,diagnoseShader3D,type ShaderGraph3D} from '@morvillestudios/maverick/production'
    import type {Viewport3D,LiveSkin} from '@morvillestudios/maverick/render3d'
    declare const surface:Viewport3D, skin:LiveSkin, shader:ShaderGraph3D
    diagnoseShader3D(shader)
    const meter=new FrameProfiler3D(surface)
    new RuntimeTrace(new RuntimeDiagnostics(),meter).record(0,16)
    declare const rules:ReplicationRules<{x:number},string>
    const authority=new ReplicationServer('match',1/60,rules)
    const peer=new ReplicationClient('match','p',rules)
    peer.receive(authority.packet('p'))
    void skin.bakedMotion
    void CrowdDirector3D
    void CastLibrary3D
  `
  for(const file of ['check.cts','check.mts']){
    const imports=Object.keys(expected).map((entry,i)=>file.endsWith('.cts')
      ?`import Entry${i} = require('${entry}')`
      :`import * as Entry${i} from '${entry}'`)
    fs.appendFileSync(path.join(dir,file),'\n'+leanTypes+'\n'+imports.join('\n')+'\n')
  }
  fs.writeFileSync(path.join(dir,'guides.mts'),[...guideImports].join('\n'))
  const tsc = path.join(root,'node_modules/typescript/bin/tsc')
  run(tsc,'--noEmit','--strict','--target','es2022','--module','nodenext','check.cts','check.mts','guides.mts','shared-draw.mts')
  if (!portable&&kind==='sprite') {
    // Compile and run the CLI's two physics starters against the installed archive.
    for (const template of ['platformer','top-down']) {
      const project=createGame(template,scratch)
      fs.copyFileSync(path.join(project,'src/content/scenes/StarterScene.ts'),path.join(dir,template+'.ts'))
      fs.rmSync(project,{recursive:true,force:true})
    }
    run(tsc,'--strict','--target','es2022','--module','nodenext','platformer.ts','top-down.ts')
    run('--input-type=module','-e',`
      import assert from 'node:assert/strict'
      import {Game} from '@morvillestudios/maverick'
      import {StarterScene as Platformer} from './platformer.js'
      import {StarterScene as TopDown} from './top-down.js'
      const game=new Game({viewport:{width:640,height:360}})
      const run=(scene,count,key)=>{
        game.Input.bindAction(key,[key])
        game.Input.setKeyState(key,true)
        for(let i=0;i<count;i++){ game.Input.update(); scene.onUpdate(game,1/60) }
        game.Input.setKeyState(key,false)
      }
      const platformer=new Platformer(game.Logger)
      platformer.onEnter(game)
      run(platformer,10,'jump')
      assert.ok(platformer.player.Config.pos.y<302)
      run(platformer,240,'right')
      assert.deepEqual(platformer.player.Config.pos,{x:604,y:302})
      const top=new TopDown(game.Logger)
      top.onEnter(game)
      run(top,100,'up')
      run(top,100,'left')
      assert.deepEqual(top.player.Config.pos,{x:12,y:48})
    `)
  }
  run(tsc,'--noEmit','-p','tsconfig.json')
  inspectGraph(await build({root:dir,configFile:false,logLevel:'error'}))
  if (kind==='rig'&&!portable) {
    await render(dir)
    const blank=createGame('blank',dir)
    const basic=await checkStartupGraph(blank,'blank',await build({root:blank,logLevel:'error'}),byteLimits.blank)
    console.log('Blank startup modules',basic.loaded.flatMap(file=>basic.modules[file]))
    // The starter's Vite plugin selects the room entry when a room is present.
    run('--input-type=module','-e',`
      import fs from 'node:fs'
      import {starterRoom} from '@morvillestudios/maverick/production'
      fs.mkdirSync('public',{recursive:true})
      fs.writeFileSync('public/room.json', JSON.stringify(starterRoom()))
    `)
    const room=await build({root:dir,logLevel:'error'})
    const mixed=await checkStartupGraph(dir,'room',room,byteLimits.room)
    console.log('Room startup modules',mixed.loaded.flatMap(file=>mixed.modules[file]))
    const output=[room].flat().flatMap(result=>result.output)
    assert.ok(output.some(chunk=>chunk.type==='chunk'&&
      Object.keys(chunk.modules).some(id=>id.endsWith('/tools/room-entry.js'))),'Missing room entry')
  }else if(kind!=='rig'){
    // The structured behavior game must compile and bundle without any Studio.
    const visual=path.join(dir,'visual')
    const template=createGame('visual-game',scratch)
    fs.cpSync(template,visual,{recursive:true})
    fs.rmSync(template,{recursive:true,force:true})
    run(tsc,'--noEmit','-p',path.join(visual,'tsconfig.json'))
    inspectGraph(await build({root:visual,configFile:false,logLevel:'error'}))
  }
  fs.rmSync(dir,{recursive:true,force:true,maxRetries:4})
  console.log(portable?kind+' portable package checks passed':kind==='rig'?'Unified consumer passed mixed rendering, actor loading, camera, particle and environment checks':'Isometric consumer passed')
}

const scratch=fs.mkdtempSync(path.join(tmpdir(),'maverick-package-'))
try{
  for(const kind of ['sprite','rig'])await checkConsumer(kind,scratch)
  const [engine]=packages
  if(!portable)await checkHeadlessGame(npm,path.join(destination,engine.filename),engine,scratch)
}finally{
  fs.rmSync(scratch,{recursive:true,force:true,maxRetries:4})
}
