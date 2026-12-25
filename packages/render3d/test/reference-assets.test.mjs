import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {testGLB} from './glb-fixture.js'
import {readGLBContainer} from '../dist/preflight.js'

const text=p=>readFileSync(new URL('../../../'+p,import.meta.url),'utf8').replaceAll('\r\n','\n')
const hash=b=>createHash('sha256').update(b).digest('hex')
const inventory=JSON.parse(text('docs/benchmarks/reference-assets-019.json'))
test('019-G3 starter sources, license and reusable GLB bytes are pinned',()=>{
  assert.match(text(inventory.licenseFile),/^MIT License/)
  const pkg=JSON.parse(text('packages/create-maverick/package.json'))
  assert.equal(pkg.license,inventory.license)
  assert.equal(pkg.version,inventory.template.version)
  for(const [path,expected] of Object.entries(inventory.sources))assert.equal(hash(text(path)),expected,path)
  assert.ok(inventory.sources[inventory.template.path+'/src/main.ts'])
  const ids=new Set([inventory.template.id])
  for(const model of inventory.models){
    assert.ok(!ids.has(model.id)&&inventory.sources[model.source])
    ids.add(model.id)
    const bytes=testGLB(...model.args)
    assert.equal(hash(Buffer.from(bytes)),model.sha256)
    const {doc}=readGLBContainer(bytes)
    assert.deepEqual((doc.animations??[]).map(c=>c.name),model.clips)
    assert.equal(doc.meshes[0].name,'shell')
  }
})
