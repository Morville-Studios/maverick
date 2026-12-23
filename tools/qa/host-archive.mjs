// Verify local trials separately from each host's registry and source pin checks.
// From Maverick run node --experimental-import-meta-resolve tools/qa/host-archive.mjs
// followed by the trusted candidate tarball, SHA-512 and trial roots.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,realpathSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

const [archive,expected,...hosts]=process.argv.slice(2)
assert(hosts.length)
const name='@morvillestudios/maverick'
const modules='node_modules/'+name
const sha=createHash('sha512').update(readFileSync(archive)).digest('base64')
assert.equal('sha512-'+sha,expected)
const tar=flags=>execFileSync('tar',[flags,resolve(archive)],{maxBuffer:32*1024*1024})
const files=tar('-tf').toString().trim().split(/\r?\n/)
assert(files.includes('package/package.json'))
const bytes=tar('-xOf')
for(const directory of hosts){
  const root=realpathSync(directory)
  assert(root.startsWith(realpathSync('.artifacts')+sep))
  const json=file=>JSON.parse(readFileSync(resolve(root,file),'utf8'))
  const lock=json('node_modules/.package-lock.json').packages
  assert(!lock[modules+'-render3d'])
  const pin=lock[modules]
  assert(!pin.link&&pin.resolved.startsWith('file:'))
  assert.equal(pin.integrity,expected)
  const folder=resolve(root,modules)
  assert.equal(realpathSync(folder),folder)
  const pkg=json(modules+'/package.json')
  assert.equal(pkg.version,pin.version)
  assert.equal(pkg.name,name)
  let offset=0
  for(const entry of files){
    assert(entry.startsWith('package/'))
    const path=resolve(folder,entry.slice(8))
    assert(path.startsWith(folder+sep)&&realpathSync(path)===path)
    const installed=readFileSync(path)
    assert(installed.equals(bytes.subarray(offset,offset+installed.length)),entry)
    offset+=installed.length
  }
  assert.equal(offset,bytes.length)
  const from=pathToFileURL(resolve(root,'package.json')).href
  assert.equal(import.meta.resolve('./package.json',from),from,
    'Enable --experimental-import-meta-resolve to resolve imports from the host')
  for(const key of Object.keys(pkg.exports)){
    const target=fileURLToPath(import.meta.resolve(name+key.slice(1),from))
    assert(realpathSync(target).startsWith(folder+sep),key)
  }
  console.log(directory,pkg.version,files.length,'files matched, all exports resolved locally')
}
