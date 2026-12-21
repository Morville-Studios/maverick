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
for(const [id,v] of Object.entries({'maverick':'0.8.2','maverick-render3d':'0.1.0-alpha.8'}))
  assert.equal(manifest.devDependencies['@morvillestudios/'+id],v)
assert.ok(!fs.existsSync(dest),'Choose a fresh output directory')
assert.ok(!dest.startsWith(source+path.sep),'Output must be outside the source')
fs.mkdirSync(dest,{recursive:true})
for(const file of fs.readdirSync(source)){
  if(['src','assets','public','index.html','package.json','package-lock.json','tsconfig.json'].includes(file)||file.endsWith('.mjs'))
    fs.cpSync(path.join(source,file),path.join(dest,file),{recursive:true})
}
// The adapter imports Three directly. Promote the exact renderer dependency
// without changing the lockfile's resolved files or their integrity.
const lock=JSON.parse(fs.readFileSync(path.join(dest,'package-lock.json')))
assert.equal(lock.packages['node_modules/three'].version,'0.180.0')
for(const name of ['maverick','maverick-render3d']){
 const id='@morvillestudios/'+name
 const pin=lock.packages['node_modules/'+id]
 assert.ok(pin.resolved.startsWith('https://registry.npmjs.org/')&&pin.integrity&&pin.version===manifest.devDependencies[id])
}
manifest.devDependencies.three=lock.packages[''].devDependencies.three='0.180.0'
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
for(const f of ['views.js','views.d.ts','bridge.js','bridge.d.ts','surface-plugin.mjs','optics.js','capture.js','finishing.js','finishing.d.ts','lighting.js','motion.js']){
 const folder=path.join(dest,'src/maverick')
 fs.mkdirSync(folder,{recursive:true})
 fs.copyFileSync(path.join(here,'..',f),path.join(folder,f),fs.constants.COPYFILE_EXCL)
}
add('src/Cinematography.tsx')
add('src/cinematic.ts')
add('verify-cinematic.mjs')
add('verify-looks.mjs')
change('vite.config.mjs',/^/,'import {cinematicSurface} from "./src/maverick/surface-plugin.mjs";\n')
change('vite.config.mjs','    localSpeech(),','    cinematicSurface(),\n    localSpeech(),')
change('src/stage.ts','t: number, shot: Shot) {','t: number, shot: Shot, sample=performanceAt(f,t)) {')
change('src/stage.ts','head } = performanceAt(f, t);','head } = sample;')
change('src/film.ts','export type Shot = {','export type Shot = {\n  cinema?: import("./maverick/views.js").Settings;')
for(const file of ['src/main.tsx','src/film.ts'])
 change(file,'"keys" | "lens" | "linear"','"keys" | "lens" | "linear" | "cinema"')
change('src/keys.ts','    camera: shot.second','    cinema: shot.right?.cinema,\n    camera: shot.second')
change('src/main.tsx',/^/,'import {Cinematography} from "./Cinematography.tsx";\n')
change('src/main.tsx',/([ ]+)<label>\n +Focal length/, '$1<Cinematography value={lensShot.cinema} change={cinema=>adjust({cinema})}/>\n$&')
change('src/project.ts',/^/,'import {validCinema} from "./cinematic.ts";\n')
change('src/project.ts','!Number.isFinite(s.lens)','!validCinema(s.cinema) || !validCinema(s.right?.cinema) ||\n          !Number.isFinite(s.lens)')
change('src/viewport.ts','import { frame }','import { frame,performanceAt }')
change('src/viewport.ts','const { createViewport } = await loadRenderer();','const [{ createViewport },{createCameraBank},{surface:getSurface}] = await Promise.all([loadRenderer(),import("./maverick/views.js"),import("./maverick/bridge.js")]);')
change('src/viewport.ts',/  function paint\([\s\S]*$/,()=>fs.readFileSync(path.join(here,'draw.ts.inc'),'utf8'))
fs.appendFileSync(path.join(dest,'src/style.css'),'\n.cinematic-controls summary{cursor:pointer;padding:10px 0;font-weight:600}\n.cinematic-controls[open]{padding-bottom:12px}\n.cinematic-controls .tabs{display:flex;gap:4px;flex-wrap:wrap}\n')
console.log('Cinemo integration ready in',dest)
