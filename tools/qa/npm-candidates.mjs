import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { renderWizardProject } from '../editor/project-wizard-files.mjs'
import { candidates, destination, digest, missing, read, verify } from './npm-release.mjs'

const root = process.cwd()
const npm = (cwd, ...args) => execFileSync(process.execPath, [process.env.npm_execpath, ...args],
  { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim()
const wizard = read('tools/editor/new-project-template.json')
const [base, renderer] = candidates
fs.mkdirSync(destination, {recursive: true})
const packages = candidates.map(({directory, name, tag}) => {
  const [preview] = JSON.parse(npm(directory,'pack','--dry-run','--json','--ignore-scripts'))
  const [pack] = JSON.parse(npm(directory, 'pack', '--json', '--ignore-scripts', '--pack-destination', destination))
  const {version, filename, integrity, size, files} = pack
  assert.deepEqual(pack.files, preview.files)
  assert.equal(pack.name, name)
  assert.equal(digest(filename), integrity)
  const paths = files.map(file => file.path)
  const allowed = name === base.name ? /^dist\/(?:esm\/index\.js|cjs\/index\.js|index\.d\.ts)$/ : /^dist\/[\w/-]+(?:\.d\.ts|\.js)$/
  for (const file of paths) assert.ok(['LICENSE','README.md','package.json'].includes(file) || allowed.test(file), file)
  for (const file of ['LICENSE','README.md','package.json','dist/index.d.ts']) assert.ok(paths.includes(file), file)
  console.log(name, version, size, integrity)
  return {name, version, filename, tag, integrity, size, files: paths}
})
const revision = execFileSync('git', ['rev-parse','HEAD'], {encoding:'utf8'}).trim()
fs.writeFileSync(path.join(destination,'release.json'), JSON.stringify({revision, packages}, null, 2)+'\n')
verify(revision)

// npm checks published versions even during --dry-run. Use the same integrity
// rules as publication, before running any publish command for this pair.
if (!process.argv.includes('--local-only')) {
  const pending = await missing(packages)
  for (const {filename, tag} of pending) {
    npm(destination, 'publish', filename, '--dry-run', '--ignore-scripts', '--access=public', '--tag', tag, '--loglevel=error')
  }
  console.log('Publication dry runs:', pending.length, 'Already published:', packages.length - pending.length)
}

async function render(dir) {
  const entry = path.join(dir, 'probe.js')
  fs.copyFileSync('tools/qa/npm-browser.mjs',entry)
  await build({root:dir, configFile:false, logLevel:'error', build:{
    outDir:'probe', lib:{entry, formats:['iife'], name:'Probe', fileName:()=>'probe.js'}
  }})
  const html = path.join(dir,'probe/index.html')
  fs.writeFileSync(html,'<main style="height:128px;width:128px"></main><script src="probe.js"></script>')
  const browser = process.env.CHROME_BIN || (process.platform === 'win32'
    ? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : 'google-chrome')
  const dom = execFileSync(browser, ['--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader',
    '--no-first-run','--disable-background-networking','--user-data-dir='+path.join(dir,'profile'),
    '--virtual-time-budget=10000','--dump-dom',pathToFileURL(html).href], {encoding:'utf8',timeout:60000,stdio:['ignore','pipe','pipe']})
  assert.match(dom, /<body>render-ok<\/body>/)
}

for (const three of [false,true]) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'maverick-consumer-'))
  const selected = packages.slice(0,three ? 2 : 1)
  const files = renderWizardProject(wizard,{projectName:'consumer',projectId:'consumer',
    width:640,height:360,renderer:three?'three':'canvas2d'}).files
  for (const file of files) {
    const target = path.join(dir,file.path)
    fs.mkdirSync(path.dirname(target),{recursive:true})
    fs.writeFileSync(target,file.bytes)
  }
  const manifest = read(path.join(dir,'package.json'))
  for (const pkg of packages) assert.equal(manifest.devDependencies[pkg.name],selected.includes(pkg)?pkg.version:undefined)
  // Keep build tooling out of the dependency graph under inspection.
  fs.writeFileSync(path.join(dir,'package.json'),'{"private":true,"type":"module"}')
  npm(dir,'install','--include=dev','--ignore-scripts','--no-audit','--no-fund','--save-dev',...selected.map(p=>path.join(destination,p.filename)))
  const installed = read(path.join(dir,'package-lock.json')).packages
  assert.deepEqual(Object.keys(installed).sort(),['', ...selected.map(p=>'node_modules/'+p.name),
    ...(three?['node_modules/three']:[])].sort())
  for (const pkg of selected) {
    const key = 'node_modules/'+pkg.name
    assert.equal(installed[key].integrity,pkg.integrity)
    assert.equal(installed[key].version,pkg.version)
    const config = read(path.join(dir,key,'package.json'))
    assert.equal(config.name,pkg.name)
    assert.deepEqual(config.dependencies ?? {},pkg===packages[0]?{}:{three:'0.180.0'})
    assert.equal(fs.readFileSync(path.join(dir,key,'LICENSE'),'utf8'),fs.readFileSync('LICENSE','utf8'))
  }
  const run = (...args) => execFileSync(process.execPath,args,{cwd:dir,stdio:'inherit'})
  // Exercise each roadmap runtime family through installed public entries.
  const expected = {
    [base.name]: 'Game GameLog Scene SceneManager SceneSerializer Camera2D GameViewport WebGL2Renderer InputManager CollisionSystem KinematicBody SpriteManager AnimationPlayer SoundMixer TileMap ManagedTileMap GridPathfinder worldToIso isoToWorld SaveManager AssetManifestLoader LoadingSession LoadingBatch LoadingError UIManager mountManagedUI mountManagedUIAccessibility createManagedLighting VisualBehaviorRunner createVisualSceneHost',
    [renderer.name]: 'createViewport mountViewport createNative2D validateScreen validateFrame CharacterAnimator3D CharacterController3D NavigationAgent3D NavigationGrid3D prepareGLB prepareFrame',
    [renderer.name+'/cinematic']: 'createCameraBank frameSeconds validateViews captureRange playback shutterSamples accumulate parseCube scopes safeAreas kelvin',
    [renderer.name+'/xr']: 'createHeadset'
  }
  for(const [entry,apis] of Object.entries(expected)){
    if(!three && entry!==base.name)continue
    run('--input-type=module','-e',`import * as api from '${entry}';
      for(const key of '${apis}'.split(' '))if(typeof api[key]!=='function')throw Error('Missing '+key)`)
  }
  for (const spec of [base.name,base.name+'/dist']) {
    run('-e',`if(typeof require('${spec}').Game !== 'function') throw Error('CJS')`)
    run('--input-type=module','-e',`import {Game} from '${spec}'; if(typeof Game !== 'function') throw Error('ESM')`)
  }
  fs.writeFileSync(path.join(dir,'check.cts'),`import sdk = require('${base.name}'); import dist = require('${base.name}/dist'); const Game: typeof sdk.Game = dist.Game`)
  fs.writeFileSync(path.join(dir,'check.mts'),`import {Game} from '${base.name}'; import {Game as DistGame} from '${base.name}/dist';`+
    (three ? `import {mountViewport,prepareFrame,prepareGLB} from '${renderer.name}'; import {createCameraBank} from '${renderer.name}/cinematic'; import {createHeadset} from '${renderer.name}/xr'; const view=mountViewport(document.body); const bank=createCameraBank(view); bank.dispose(); view.dispose()` : ''))
  const tsc = path.join(root,'node_modules/typescript/bin/tsc')
  run(tsc,'--noEmit','--strict','--target','es2022','--module','nodenext','check.cts','check.mts')
  run(tsc,'--noEmit','-p','tsconfig.json')
  await build({root:dir,configFile:false,logLevel:'error'})
  if (three) await render(dir)
  fs.rmSync(dir,{recursive:true,force:true,maxRetries:4})
  console.log(three?'Avatarium actor loading and Cinemo split camera passes verified':'Base-only consumer passed')
}
