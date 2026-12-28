import assert from 'node:assert/strict'
import {installedGuides} from './release-docs.mjs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import {setTimeout as sleep} from 'node:timers/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

export const candidates = [
  {name:'@morvillestudios/maverick', directory:'.', tag:'latest'}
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
    assert.match(config.version,/^\d+\.\d+\.\d+$/)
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
  const conflicts = []
  for (const pkg of packages) {
    const existing = await findVersion(pkg)
    if (!existing) pending.push(pkg)
    else if (existing.dist.integrity !== pkg.integrity) conflicts.push(pkg.name+'@'+pkg.version)
  }
  assert.equal(conflicts.length, 0, 'Immutable version differs: '+conflicts.join(', ')+'. Bump the version before publishing changed files.')
  return pending
}

async function lookup({name,version}) {
  const response = await fetch(registry+name.replace('/','%2f')+'/'+version,{signal:AbortSignal.timeout(20000)})
  if (response.status===404) return null
  if (!response.ok) throw Error('npm lookup failed: '+response.status)
  return response.json()
}

// npm can acknowledge a signed upload before its install metadata is visible.
// Poll the same package index used for installs. Never retry the upload here.
async function installMetadata({name,version,tag,integrity}) {
  const response = await fetch(registry+name.replace('/','%2f'), {
    headers:{accept:'application/vnd.npm.install-v1+json','cache-control':'no-cache'},
    signal:AbortSignal.timeout(20000)
  })
  if (response.status === 404) return null
  if (!response.ok) throw Error('npm install metadata lookup failed: '+response.status)
  return taggedVersion(await response.json(),{version,tag,integrity})
}

export function taggedVersion(index,{version,tag,integrity}) {
  const entry=index.versions[version]
  // A stale tag can propagate after the version. Never mask conflicting bytes.
  if(entry?.dist.integrity===integrity && index['dist-tags'][tag]!==version)return null
  return entry
}

export async function waitForRegistry(packages, {
  findVersion = installMetadata, install, now = Date.now, pause = sleep, timeoutMs = 15*60*1000, log = console.log,
} = {}) {
  const deadline = now() + timeoutMs
  const specs = packages.map(p=>p.name+'@'+p.version)
  const names = specs.join(', ')
  while (now() < deadline) {
    const pending = await missing(packages,findVersion)
    if (!pending.length) {
      try {
        await install?.(specs)
        return
      } catch (error) {
        // The CLI can see stale metadata even after the tag and integrity match.
        // Only retry ETARGET for this release, never for a dependency.
        const stderr = String(error.stderr ?? '')
        if (!stderr.includes('ETARGET') ||
            !specs.some(spec=>stderr.includes('No matching version found for '+spec+'.'))) throw error
      }
    }
    const remaining = deadline - now()
    if (remaining <= 0) break
    log('Waiting for npm to make these versions installable: '+names)
    await pause(Math.min(15000,remaining))
  }
  throw Error('npm processing timeout for '+names+'. Check registry integrity before retrying.')
}

export function assertReleaseEvent(env) {
  assert.equal(env.GITHUB_REF,'refs/heads/master')
  assert.equal(env.GITHUB_REPOSITORY,'Morville-Studios/maverick')
  assert.equal(env.GITHUB_EVENT_NAME,'push')
}

if (process.argv[1] && import.meta.url===pathToFileURL(fs.realpathSync.native(process.argv[1])).href) {
  const packages = verify(process.env.GITHUB_SHA)
  assertReleaseEvent(process.env)
  const pending = await missing(packages)
  console.log('Uploads required:', pending.length, 'Already present with matching integrity:', packages.length-pending.length)
  if(process.env.GITHUB_RUN_ATTEMPT==='1')
    assert.equal(pending.length,packages.length,'Fresh push must allocate an unpublished version')
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(),'npm-registry-'))
  const npm = (...args) => execFileSync('npm',[...args,'--ignore-scripts','--registry='+registry],{cwd,stdio:'inherit'})
  for (const pkg of pending) {
    npm('publish',path.join(destination,pkg.filename),'--access=public','--tag='+pkg.tag,...(process.env.REPOSITORY_VISIBILITY==='private'?[]:['--provenance']))
  }
  fs.writeFileSync(path.join(cwd,'package.json'),'{"private":true,"type":"module"}')
  await waitForRegistry(packages,{install(specs) {
    const cache = fs.mkdtempSync(path.join(cwd,'cache-'))
    execFileSync('npm',['install','--cache='+cache,'--prefer-online','--no-audit','--no-fund',
      '--save-dev','--save-exact',...specs,'--ignore-scripts','--registry='+registry],
      {cwd,stdio:['ignore','inherit','pipe']})
  }})
  fs.copyFileSync(path.join(destination,'release.json'),path.join(cwd,'release.json'))
  fs.copyFileSync('tools/qa/check-npm-consumer.mjs',path.join(cwd,'check-npm-consumer.mjs'))
  execFileSync(process.execPath,['check-npm-consumer.mjs'],{cwd,stdio:'inherit'})
  for(const pkg of packages)installedGuides(path.join(cwd,'node_modules',pkg.name),pkg)
  if(process.env.GITHUB_STEP_SUMMARY) {
    for(const pkg of packages)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,
      'Verified registry install of '+pkg.name+'@'+pkg.version+' ('+pkg.tag+') '+pkg.integrity+'\n\n')
  }
}
