import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'

// Follow master through merges. Only a version change resets the patch counter.
// An unrelated package.json edit or a GitHub Actions retry must not reset it.
const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).trim()
export function releaseDistance(run=git) {
  assert.equal(run('rev-parse','--is-shallow-repository'),'false','Release requires full history')
  const changes=run('log','--first-parent','--format=%H','HEAD','--','package.json')
  const versionAt=ref=>JSON.parse(run('show',ref+':package.json')).version
  const version=versionAt('HEAD')
  let anchor
  for(const ref of changes.split(/\r?\n/)) {
    if(versionAt(ref)!==version)break
    anchor=ref
  }
  assert.ok(anchor,'Missing release baseline')
  const count=run('rev-list','--first-parent','--count',anchor+'..HEAD')
  assert.match(count,/^\d+$/)
  return Number(count)
}

export function advance(version, distance) {
  assert.match(version,/^\d+\.\d+\.\d+$/)
  assert.ok(Number.isSafeInteger(distance) && distance >= 0)
  return version.replace(/\d+$/, n => String(Number(n) + distance))
}

export function stamp(distance,root='.') {
  const update = (file,fn) => {
    const name=path.join(root,file)
    const source=fs.readFileSync(name,'utf8')
    const next=fn(source)
    assert.notEqual(next,source,'Unexpected or stale version in '+file)
    fs.writeFileSync(name,next)
  }
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'))
  const {name,version}=manifest
  const next=advance(version,distance)
  console.log(name+'@'+next)
  if(!distance)return
  for(const filename of ['package.json','package-lock.json'])
    update(filename, text=>{
      const pkg=JSON.parse(text)
      assert.equal(pkg.version,version)
      pkg.version=next
      if(pkg.packages){
        assert.equal(pkg.packages[''].version,version)
        pkg.packages[''].version=next
      }
      return JSON.stringify(pkg,null,2)+'\n'
    })
  update('packages/create-maverick/bin/create-maverick.js',
    text=>text.replaceAll("'"+version+"'","'"+next+"'"))
  // Keep the exact package install examples aligned with per-push patch versions.
  // Only update current labels. Historical sections retain their original dates.
  update('README.md',text=>text.replace('These examples target ['+version+']','These examples target ['+next+']')
    .replaceAll(name+'@'+version,name+'@'+next))
  update('docs/AI-GUIDE.md',text=>text.replace('For the '+version+' ','For the '+next+' '))
  update('docs/HANDOFF-200.md',text=>text
    .replace('# Maverick '+version+' developer handoff','# Maverick '+next+' developer handoff')
    .replaceAll(name+'@'+version,name+'@'+next))
  for(const file of ['docs/HANDOFF-gpu.md','docs/HANDOFF-audio-life.md'])
    update(file,text=>text.replace(version+' candidate',next+' candidate'))
}

if (process.argv[1] && import.meta.url===pathToFileURL(fs.realpathSync.native(process.argv[1])).href) {
  const distance=releaseDistance()
  stamp(distance)
}
