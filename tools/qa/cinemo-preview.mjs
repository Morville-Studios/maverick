// Run from a disposable Cinemo snapshot. Preserve its assertions in the unmodified strict run.
import {readFileSync, writeFileSync, unlinkSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'

function instrument(source, needle, replacement){
  assert.equal(source.split(needle).length,2,'Check Cinemo revision for '+needle)
  return source.replace(needle, replacement)
}
function experiment(mode){
  return {
    name:'preview-study', enforce:'pre',
    transform(code,id){
      const replace=(needle,replacement)=>{code=instrument(code,needle,replacement)}
      if(id.endsWith('/src/main.tsx')){
        if(mode==='noDeadline') replace('deadline === undefined','false')
        replace('player.current?.present(frame);',
          'window.m.events.push([frame,"present",performance.now()]); player.current?.present(frame);')
      }else if(id.endsWith('/src/viewport.ts')){
        if(mode==='noBuffer') replace('if (output || !width || !height) return;', 'return;')
        if(mode==='noWarmup') replace('if (keepPassers) {','if (false) {')
        if(mode==='noParking') replace('sampleFrame(f, t, shot, keepPassers)','sampleFrame(f, t, shot, false)')
        replace('paint(f, t, shot, cc);','window.m.events.push([t,"paint",performance.now()]); paint(f, t, shot, cc);')
        replace('const result = bank.render(', 'window.m.events.push([t,"bank",performance.now()]); const result = bank.render(')
        replace('if (result.status !== "ready")','window.m.events.push([t,"returned",performance.now()]); if (result.status !== "ready")')
      }else return
      return code
    }
  }
}
const file='.maverick-preview.mjs'
const failures=[]
// Observe the built host without replacing its scheduling or rendering code.
// Record when the offscreen copy returns. GPU completion is not implied.
const production=process.argv.includes('--production')
for (const mode of production?['production']:['control','noDeadline','noBuffer','noWarmup','noParking']){
  let src=readFileSync('profile-night.mjs','utf8')
  const replace=(needle,replacement)=>{src=instrument(src,needle,replacement)}
  if(production){
    replace('const intermediates = new WeakSet();','const intermediates = new WeakSet(), copied = new WeakMap();')
    replace('intermediates.add(this.canvas);','{intermediates.add(this.canvas);copied.set(this.canvas,performance.now())}')
    replace('m.copy.push(performance.now() - start);',`m.copy.push(performance.now() - start);
        m.events.push([Number(this.canvas.dataset.sceneTime),"source",copied.get(a[0])??null,start]);`)
  }else replace('createServer({ server: options })','createServer({server:options, plugins:[experiment('+JSON.stringify(mode)+')]})')
  replace('copy: [],','events: [], copy: [],')
  replace('m.draw.push(performance.now());','m.draw.push(performance.now());m.events.push([Number(this.canvas.dataset.sceneTime),"copied",performance.now()]);')
  replace('console.log(label, result);',`console.log(label,result);
    const log=await p.evaluate(()=>window.m)
    writeFileSync('.artifacts/preview-${mode}-'+label+'.json', JSON.stringify({result,log}))
    if('${mode}'==='production'){
      assert.equal(result.buffered,152)
      assert.deepEqual(result.missing,[])
      assert.deepEqual(result.outOfOrder,[])
      const sources=log.events.filter(e=>e[1]==='source')
      assert.equal(sources.length,log.draw.length)
      for(const [i,[t,,source,start]] of sources.entries()){
        assert(Number.isFinite(source)&&source<=start)
        if(i&&(log.draw[i]-log.draw[i-1]>55||Math.abs(t-104/24)<.05)){
          console.log({t,interval:log.draw[i]-log.draw[i-1],sourceAfterPrior:source-log.draw[i-1],wait:start-source,copy:log.draw[i]-start})
        }
      }
    }
    console.log('around 4.333s',log.events.filter(([t])=>Math.abs(t-104/24)<0.05));`)
  if(mode==='noBuffer') replace('result.buffered > 0','result.buffered === 0')
  writeFileSync(file,"import {writeFileSync} from 'node:fs'\n"+instrument+'\n'+experiment+'\n'+src,{flag:'wx'})
  try{
    console.log(mode)
    const run=spawnSync(process.execPath,[file,...(production?[]:['--dev']),'--reaction'],{stdio:'inherit'})
    if(run.status!==0) failures.push({mode,status:run.status,reason:run.error?.message??run.signal})
  }finally{unlinkSync(file)}
}
assert.deepEqual(failures,[], 'One or more preview experiments failed. See each mode above.')
