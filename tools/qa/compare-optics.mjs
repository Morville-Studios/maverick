import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// Run against private Cinemo study outputs. No films or host code enter the package.
const [reference, pictures, pane, software] = process.argv.slice(2)
assert.ok(pane, 'Expected controls-C.json, directory of native frame PNGs and glass.json')
const frames = JSON.parse(readFileSync(reference, 'utf8'))
const width = 1280
function decode(dir, key) {
  const bytes = execFileSync('ffmpeg', ['-v', 'error', '-threads', '1', '-i',
    join(dir, key+'.png'), '-frames:v', '1', '-pix_fmt', 'rgba', '-f', 'rawvideo', '-'],
    {maxBuffer: 4e6})
  assert.equal(bytes.length, width*720*4)
  return bytes
}
function rgba(group,key) {
  const bytes=decode(pictures,key)
  assert.equal(createHash('sha256').update(bytes).digest('hex'), frames[group].frames[key].hash, key)
  return bytes
}
function difference(a,b,x,y,w,h) {
  let total=0, count=0
  for(let j=y;j<y+h;j+=2) for(let i=x;i<x+w;i+=2) {
    const p=(width*j+i)*4
    for(let c=0;c<3;c++) {
      total+=Math.abs(a[p+c]-b[p+c])
      count++
    }
  }
  return total/count
}
function bright(bytes) {
  let count=0
  for(let y=110;y<160;y++) for(let x=725;x<745;x++) {
    const i=4*(width*y+x)
    if(Math.min(bytes[i],bytes[i+1],bytes[i+2])>=150) count++
  }
  return count
}
const sharp=rgba('bed','focus-0-3')
const depth=rgba('bed','focus-1-1')
const glasses=difference(depth,sharp,562,226,170,68)
const wall=difference(depth,sharp,385,120,110,100)
console.log({glasses,wall})
assert.ok(glasses<=0.47923875432525953 && wall>15)
for(const t of ['3.95','4.05']) {
  const left=rgba('bed','focus-move-0-'+t)
  const right=rgba('bed','focus-move-1-'+t)
  console.log(t,'edge mode delta',difference(left,right,562,226,170,68))
}
for(const [name,expected] of [['bright',237],['noLamp',237],['noRim',0],['hair',0]]) {
  if(software){
    const measured=bright(decode(software,'desk-'+name))
    const target=({bright:28,noLamp:25,noRim:0,hair:0})[name]
    console.log('SwiftShader',name,measured)
    assert.ok(target ? Math.abs(measured-target)<=1 : measured===0)
  }
  const actual=bright(rgba('desk','desk-'+name))
  console.log(name,actual)
  assert.ok(expected ? Math.abs(actual-expected)<=1 : actual===0)
}
assert.ok(rgba('stand','armor').equals(rgba('stand','armor-local')))
const rows=JSON.parse(readFileSync(pane,'utf8'))
const sample=mode=>rows.find(row=>row.mode===mode && row.depthAwareFocus)
assert.ok(sample('blend').hits>0)
for(const mode of ['removed','opaque']) assert.notDeepEqual(sample(mode).sample,sample('blend').sample)
console.log('Matched reference frames, armor and separate transparent-pane checks passed')
