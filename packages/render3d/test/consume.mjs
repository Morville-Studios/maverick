import {readFileSync,writeFileSync,mkdtempSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const npm=process.env.npm_execpath
// Keep the consumer outside the renderer package so its ambient @types do not
// leak into the independent consumer, and avoid URL-sensitive OS temp paths.
const artifacts=resolve('../..','.artifacts','render3d-consumer')
mkdirSync(artifacts,{recursive:true})
const temp=mkdtempSync(resolve(artifacts,'consumer-'))
const run=(args,cwd=process.cwd())=>execFileSync(process.execPath,args,{cwd,encoding:'utf8'})
const [tar]=JSON.parse(run([npm,'pack','--json','--pack-destination',temp],resolve('../..')))
const example=readFileSync('README.md','utf8').replaceAll('\r\n','\n').split('```ts\n')[1].split('```')[0]
writeFileSync(resolve(temp,'package.json'),'{"private":true,"type":"module"}')
writeFileSync(resolve(temp,'example.ts'),example)
const cinema=readFileSync('README.md','utf8').replaceAll('\r\n','\n').split('## Cinematic views and capture')[1].split('```ts\n')[1].split('```')[0]
writeFileSync(resolve(temp,'cinema.ts'),cinema)
writeFileSync(resolve(temp,'mounted.ts'),`
import {prepareGLB, prepareFrame, prepareFrameAsync, createNative2D, mountViewport, type ScreenPass, type MountedViewport3D} from '@morvillestudios/maverick/render3d'
const view: MountedViewport3D = mountViewport(document.body, {studio: true})
view.canvas.addEventListener('pointerdown', event => console.log(event.clientX))
view.resize(100, 60, 2)
const pass: ScreenPass = {width: 100, height: 60, items: [{x:5,y:5,width:8,height:8,color:0xff0000}]}
prepareFrame(view, pass)
await prepareFrameAsync(view,{nodes:[],camera:{kind:'perspective',position:[0,0,2],target:[0,0,0],fov:1}})
const lease = await prepareGLB(view, 'actor', './actor.glb', {clips:['walk']})
lease.release()
view.render2D(pass)
view.pickScreen(.5, .5)
view.dispose()
const native = createNative2D(document.createElement("canvas"))
native.flush({vignette:.3, glow:.1, tint:"#fff"})
native.dispose()
`)
run([npm,'install','--no-audit','--no-fund','--ignore-scripts','./'+tar.filename],temp)
run([resolve('../../node_modules/typescript/bin/tsc'),'--noEmit','--strict','--typeRoots','./node_modules/@types','--target','es2022','--module','nodenext','example.ts','mounted.ts','cinema.ts'],temp)
const deps=JSON.parse(run([npm,'ls','--json','--all'],temp))
assert.deepEqual(Object.keys(deps.dependencies['@morvillestudios/maverick'].dependencies),['three'])
run(['--input-type=module','-e',"import {createViewport,mountViewport} from '@morvillestudios/maverick/render3d';if(typeof createViewport!=='function'||typeof mountViewport!=='function')throw Error()"],temp)
console.log(tar.filename,tar.size,'bytes. Isolated ESM and TypeScript consumer passed.')
