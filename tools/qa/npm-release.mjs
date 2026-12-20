import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const candidates = [
  {name:'@morvillestudios/maverick', directory:'.', tag:'latest'},
  {name:'@morvillestudios/maverick-render3d', directory:'packages/render3d', tag:'next'}
]
const registry = 'https://registry.npmjs.org/'
export const destination = path.resolve('.artifacts/npm')
export const read = file => JSON.parse(fs.readFileSync(file,'utf8'))
export const digest = file => 'sha512-'+createHash('sha512').update(fs.readFileSync(path.join(destination,file))).digest('base64')

export function verify(revision) {
  const manifest = read(path.join(destination,'release.json'))
  assert.equal(manifest.revision, revision)
  assert.equal(manifest.packages.length, candidates.length)
  for (const [i,{name,directory,tag}] of candidates.entries()) {
    const config = read(path.join(directory,'package.json'))
    assert.equal(config.name,name)
    assert.ok(!config.private)
    assert.equal(config.license,'MIT')
    assert.equal(config.repository.url,'git+https://github.com/Morville-Studios/maverick.git')
    assert.equal(config.repository.directory ?? '.', directory)
    assert.deepEqual(config.publishConfig,{access:'public',registry,tag})
    assert.match(config.version, tag==='latest'?/^\d+\.\d+\.\d+$/:/^\d+\.\d+\.\d+-alpha\.\d+$/)
    const pkg = manifest.packages[i]
    assert.equal(pkg.name,name)
    assert.equal(pkg.tag,tag)
    assert.equal(pkg.version,config.version)
    assert.equal(pkg.filename,name.slice(1).replace('/','-')+'-'+pkg.version+'.tgz')
    assert.equal(digest(pkg.filename),pkg.integrity)
  }
  return manifest.packages
}

export async function missing(packages, findVersion = lookup) {
  const pending = []
  for (const pkg of packages) {
    const existing = await findVersion(pkg)
    if (!existing) pending.push(pkg)
    else assert.equal(existing.dist.integrity,pkg.integrity,'Immutable version differs: '+pkg.name+'@'+pkg.version+'. Bump the version before publishing changed files.')
  }
  return pending
}

async function lookup({name,version}) {
  const response = await fetch(registry+name.replace('/','%2f')+'/'+version,{signal:AbortSignal.timeout(20000)})
  if (response.status===404) return null
  if (!response.ok) throw Error('npm lookup failed: '+response.status)
  return response.json()
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const packages = verify(process.env.GITHUB_SHA)
  assert.equal(process.env.GITHUB_REF,'refs/heads/master')
  assert.equal(process.env.GITHUB_EVENT_NAME,'workflow_dispatch')
  assert.equal(process.env.GITHUB_REPOSITORY,'Morville-Studios/maverick')
  assert.equal(process.env.MAVERICK_RELEASE,'publish-both')
  const pending = await missing(packages)
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(),'npm-registry-'))
  const npm = (...args) => execFileSync('npm',[...args,'--ignore-scripts','--registry='+registry],{cwd,stdio:'inherit'})
  for (const pkg of pending) {
    npm('publish',path.join(destination,pkg.filename),'--access=public','--tag='+pkg.tag,...(process.env.REPOSITORY_VISIBILITY==='private'?[]:['--provenance']))
  }
  for (let attempt=0; (await missing(packages)).length; attempt++) {
    if (attempt>=12) throw Error('Registry propagation incomplete. Inspect both versions before retrying.')
    await new Promise(resolve=>setTimeout(resolve,5000))
  }
  fs.writeFileSync(path.join(cwd,'package.json'),'{"private":true,"type":"module"}')
  npm('install','--no-audit','--no-fund','--save-dev','--save-exact',...packages.map(p=>p.name+'@'+p.version))
  fs.copyFileSync(path.join(destination,'release.json'),path.join(cwd,'release.json'))
  fs.copyFileSync('tools/qa/check-npm-consumer.mjs',path.join(cwd,'check-npm-consumer.mjs'))
  execFileSync(process.execPath,['check-npm-consumer.mjs'],{cwd,stdio:'inherit'})
}
