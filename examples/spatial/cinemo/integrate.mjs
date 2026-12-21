// Produce a self-contained Cinemo checkout for handoff without modifying a live editor.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const here=path.dirname(fileURLToPath(import.meta.url))
const source=path.resolve(process.argv[2])
const dest=path.resolve(process.argv[3])
const manifest=JSON.parse(fs.readFileSync(path.join(source,'package.json')))
assert.equal(manifest.name,'cinemo')
const lock=JSON.parse(fs.readFileSync(path.join(source,'package-lock.json')))
const retired = '@morvillestudios/maverick-render3d'
const sections=['dependencies','devDependencies','optionalDependencies','peerDependencies']
const legacyPin=sections.some(section=>Object.entries(manifest[section] ?? {}).some(
  ([name,pin])=>name===retired || pin==='npm:'+retired || pin.startsWith('npm:'+retired+'@')))
const legacyInstall=Object.entries(lock.packages).some(([key,pkg])=>
  key.endsWith('node_modules/'+retired) || pkg.name===retired)
assert.ok(!legacyPin && !legacyInstall,'Remove '+retired+' and regenerate the lockfile before verifying Maverick')
assert.ok(!fs.existsSync(dest),'Choose a fresh output directory')
assert.ok(!dest.startsWith(source+path.sep),'Output must be outside the source')
fs.mkdirSync(dest,{recursive:true})
for(const file of fs.readdirSync(source)){
  if(['src','assets','public','index.html','package.json','package-lock.json','tsconfig.json'].includes(file)||file.endsWith('.mjs'))
    fs.cpSync(path.join(source,file),path.join(dest,file),{recursive:true})
}
// Accept a local archive only for an explicitly requested packed rehearsal.
const release=process.argv[4] && JSON.parse(fs.readFileSync(process.argv[4],'utf8'))
const id='@morvillestudios/maverick'
const pin=lock.packages['node_modules/'+id]
assert.ok(pin?.integrity && !pin.link,'Install the unified Maverick package first')
assert.match(pin.version,/^0\.(?:1[1-9]|[2-9]\d+)\.\d+$/)
if(release){
  assert.deepEqual(release.packages.map(pkg=>pkg.name),[id])
  const [pkg]=release.packages
  assert.equal(pin.integrity,pkg.integrity)
  assert.equal(pin.version,pkg.version)
}else{
  assert.ok(pin.resolved.startsWith('https://registry.npmjs.org/'))
  assert.equal(pin.version,manifest.dependencies?.[id] ?? manifest.devDependencies?.[id])
}
manifest.scripts['test:cinema']='node verify-cinematic.mjs && node verify-looks.mjs'
for(const [file,data] of [['package.json',manifest],['package-lock.json',lock]])
  fs.writeFileSync(path.join(dest,file),JSON.stringify(data,null,2)+'\n')
function change(file,a,b){
  const full=path.join(dest,file)
  const before=fs.readFileSync(full,'utf8').replaceAll('\r\n','\n')
  const after=before.replace(a,b)
  assert.notEqual(before,after,'Unexpected host source '+file)
  fs.writeFileSync(full,after)
}
function add(file){
  const p=path.join(dest,file)
  fs.mkdirSync(path.dirname(p),{recursive:true})
  fs.copyFileSync(path.join(here,path.basename(file)),p,fs.constants.COPYFILE_EXCL)
}
// Keep the host pin test meaningful for both exact registry pins and packed rehearsals.
const pins={[id]:pin.version}
change('test.mjs',/Object.entries\(\{\s*"@morvillestudios\/maverick":[^}]+}\)/,'Object.entries('+JSON.stringify(pins)+')')
if(release){
  const hashes=Object.fromEntries(release.packages.map(p=>[p.name,p.integrity]))
  change('test.mjs','pinned registry packages','pinned archives')
  change('test.mjs',/    assert.equal\(manifest.devDependencies\[name\], version\);[\s\S]*?(?=    assert.ok\(pkg.integrity)/,
    '    assert.equal(packages[""].devDependencies[name], manifest.devDependencies[name]);\n'+
    '    assert.equal(pkg.version,version);\n    assert.equal(pkg.integrity,('+JSON.stringify(hashes)+')[name]);\n')
}
add('src/Cinematography.tsx')
add('src/cinematic.ts')
add('verify-cinematic.mjs')
add('verify-looks.mjs')
change('src/stage.ts','shot: Shot, keepPassers = false) {','shot: Shot, keepPassers = false, sample=performanceAt(f,t,keepPassers)) {')
change('src/stage.ts',/head } = performanceAt\(\s*f,\s*t,\s*keepPassers,?\s*\);/,'head } = sample;')
change('src/film.ts','export type Shot = {','export type Shot = {\n  cinema?: import("@morvillestudios/maverick/cinematic").Settings;')
for(const file of ['src/main.tsx','src/film.ts'])
 change(file,'"keys" | "lens" | "linear"','"keys" | "lens" | "linear" | "cinema"')
change('src/keys.ts','    camera: shot.second','    cinema: shot.right?.cinema,\n    camera: shot.second')
change('src/main.tsx',/^/,'import {Cinematography} from "./Cinematography.tsx";\n')
change('src/main.tsx',/([ ]+)<label>\n +Focal length/, '$1<Cinematography value={lensShot.cinema} change={cinema=>adjust({cinema})}/>\n$&')
change('src/project.ts',/^/,'import {validCinema} from "./cinematic.ts";\n')
change('src/project.ts','!Number.isFinite(s.lens)','!validCinema(s.cinema) || !validCinema(s.right?.cinema) ||\n          !Number.isFinite(s.lens)')
change('src/viewport.ts','import { frame }','import { frame,performanceAt }')
change('src/viewport.ts','const { createViewport } = await loadRenderer();','const [{ createViewport },{createCameraBank}] = await Promise.all([loadRenderer(),import("@morvillestudios/maverick/cinematic")]);')
change('src/viewport.ts','  function paint(', '  const bank=createCameraBank(view);\n  function paint(')
change('src/viewport.ts','const data = frame(f, t, shot, keepPassers);','const sample=performanceAt(f,t,keepPassers);\n    const data=frame(f,t,shot,keepPassers,sample);')
change('src/viewport.ts',/    \/\/ Public joints[\s\S]*?(?=  function render\()/,()=>fs.readFileSync(path.join(here,'draw.ts.inc'),'utf8')+'  }\n')
change('src/viewport.ts',/    const w = width,[\s\S]*?(?=  \/\/ One full-resolution)/,
 '    paint(f,t,shot);\n    ctx.clearRect(0,0,width,height);\n    ctx.drawImage(surface,0,0);\n    composite(ctx,f.graphics,t);\n  }\n')
change('src/viewport.ts','dispose: () => view.dispose(),','get evaluations(){return bank.evaluations},\n    joints:(id:string)=>view.joints(id),\n    dispose(){bank.dispose();view.dispose()},')
fs.appendFileSync(path.join(dest,'src/style.css'),'\n.cinematic-controls summary{cursor:pointer;padding:10px 0;font-weight:600}\n.cinematic-controls[open]{padding-bottom:12px}\n.cinematic-controls .tabs{display:flex;gap:4px;flex-wrap:wrap}\n')
console.log('Cinemo integration ready in',dest)
