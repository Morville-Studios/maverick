// Compare the same treatment in two disposable Cinemo output directories.
// Run after the host's full export and playback checks. No media is bundled.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'

const [before,after]=process.argv.slice(2)
assert(before && after && resolve(before)!==resolve(after),'Supply two different film directories')
function inventory(dir){
  const rows=JSON.parse(readFileSync(join(dir,'checks.json'),'utf8'))
  const movies=new Map()
  for(const row of rows){
    assert.match(row.file,/^[^/\\:]+\.mp4$/i)
    assert(!movies.has(row.file),'Repeated movie '+row.file)
    assert(Number.isSafeInteger(row.frames)&&row.frames>0)
    movies.set(row.file,row)
  }
  assert.equal(movies.size,10,'Expected a complete ten-film export')
  return movies
}
function frames(dir,file){
  const table=execFileSync('ffmpeg',['-v','error','-xerror','-threads','2','-i',resolve(dir,file),
    '-map','0:v:0','-fps_mode','passthrough','-f','framehash','-'],{encoding:'utf8',maxBuffer:32*1024*1024})
  // Include timestamps, frame lengths and SHA-256 values for decoded pixels.
  return table.split(/\r?\n/).filter(line=>/^\s*0,/.test(line))
}
const reference=inventory(before),candidate=inventory(after)
let total=0,changed=0
for(const [file,a] of reference){
  const b=candidate.get(file)
  assert(b,'Missing movie '+file)
  for(const key of ['width','height','frames','duration','channels']){
    assert(Number.isFinite(a[key])&&a[key]>0,file+' invalid '+key)
    assert.equal(a[key],b[key],file+' '+key)
  }
  const first=frames(before,file),second=frames(after,file)
  assert.equal(first.length,a.frames,file)
  assert.equal(second.length,b.frames,file)
  const diff=first.flatMap((row,i)=>row===second[i]?[]:[i])
  total+=a.frames
  changed+=diff.length
  console.log(JSON.stringify({file,frames:a.frames,changed:diff.length,first:diff[0]??null}))
}
console.log({total,changed})
assert.equal(changed,0,'Investigate changed frames before declaring parity')
