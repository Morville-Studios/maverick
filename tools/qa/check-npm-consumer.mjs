// Copy this file and the approved release.json to the consuming project root.
// Requires only Node. Run after installing both exact versions from npm.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

assert.ok(!('MAVERICK_ROOT' in process.env),'Unset MAVERICK_ROOT')
const root = fs.realpathSync(process.cwd())
assert.equal(fs.realpathSync(path.dirname(fileURLToPath(import.meta.url))),root)
const read = file => JSON.parse(fs.readFileSync(file,'utf8'))
const release = read('release.json')
const lock = read('package-lock.json').packages
const manifest = read('package.json')
const names = ['@morvillestudios/maverick','@morvillestudios/maverick-render3d']
assert.deepEqual(release.packages.map(pkg=>pkg.name),names)
for (const {name,version,integrity} of release.packages) {
  assert.equal(manifest.devDependencies[name],version)
  const key = 'node_modules/'+name
  const installed = lock[key]
  assert.equal(installed.version,version)
  assert.equal(installed.integrity,integrity)
  assert.equal(new URL(installed.resolved).origin,'https://registry.npmjs.org')
  assert.ok(!installed.link)
  const entry = fs.realpathSync(fileURLToPath(import.meta.resolve(name)))
  assert.ok(entry.startsWith(path.join(root,key)+path.sep))
  assert.equal(read(path.join(key,'package.json')).version,version)
  console.log('Verified',name,version,integrity,entry)
}
const {Game} = await import(names[0])
const {mountViewport} = await import(names[1])
assert.equal(typeof Game,'function')
assert.equal(typeof mountViewport,'function')
