import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'

// Run 10 was the last workflow before the 0.10.0 baseline. A new push gets a
// distinct run number even for the same tree. Reruns retain the original number.
export function releaseDistance(runNumber) {
  assert.match(runNumber ?? '',/^[1-9]\d*$/,'Expected a GitHub workflow run number')
  const distance=Number(runNumber)-11
  assert.ok(Number.isSafeInteger(distance) && distance>=0,'Invalid release sequence')
  return distance
}

export function advance(version, distance) {
  assert.match(version,/^\d+\.\d+\.\d+(?:-alpha\.\d+)?$/)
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
  for(const [dir,files] of [
    ['.', ['packages/create-maverick/bin/create-maverick.js']],
    ['packages/render3d',['packages/create-maverick/bin/create-maverick.js',
      'tools/editor/project-wizard-files.mjs','packages/create-maverick/template/tools/editor/project-wizard-files.mjs','docs/tutorial/editor/project-wizard-files.mjs']]
  ]) {
    const manifest=path.join(dir,'package.json')
    const {name,version}=JSON.parse(fs.readFileSync(path.join(root,manifest),'utf8'))
    const next=advance(version,distance)
    console.log(name+'@'+next)
    if(!distance) continue
    for(const filename of [manifest,path.join(dir,'package-lock.json')])
      update(filename, text=>{
        const pkg=JSON.parse(text)
        assert.equal(pkg.version,version)
        pkg.version=next
        if (pkg.packages) {
          assert.equal(pkg.packages[''].version,version)
          pkg.packages[''].version=next
        }
        return JSON.stringify(pkg,null,2)+'\n'
      })
    for(const file of files) update(file, text=>text.replaceAll("'"+version+"'","'"+next+"'"))
  }
}

if (process.argv[1] && import.meta.url===pathToFileURL(fs.realpathSync.native(process.argv[1])).href) {
  const distance=releaseDistance(process.env.GITHUB_RUN_NUMBER)
  stamp(distance)
  if(distance && !process.argv.includes('--publish-check'))
    execFileSync(process.execPath,['tools/qa/sync-project-wizard-template.mjs','--write'],{stdio:'inherit'})
}
