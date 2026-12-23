import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

const read = path => readFileSync(new URL('../../../' + path, import.meta.url), 'utf8')

test('project generators carry the same product ownership instructions as the repository', () => {
  const boundary = read('AGENTS.md').split(/\r?\n/)[2].split(' Follow ')[0]
  for (const product of ['Maverick', 'Avatarium', 'Cinemo']) assert.ok(boundary.includes(product))
  for (const path of ['README.md', 'docs/PROJECT.md', 'docs/USAGE.md', 'packages/create-maverick/template/AGENTS.md']) {
    assert.ok(read(path).includes(boundary), path)
  }
  for (const path of ['tools/editor', 'docs/tutorial/editor', 'examples/management/tools/editor',
    'packages/create-maverick/template/tools/editor']) {
    const manifest = JSON.parse(read(path + '/new-project-template.json'))
    const instructions = manifest.files.find(file => file.path === 'AGENTS.md')
    assert.ok(instructions?.text.includes(boundary), path)
  }
})

test('installed AI guide and architecture decision agree on product responsibilities', () => {
  const table = path => read(path).match(/^\| (?:Maverick|Avatarium|Cinemo) \|.*$/gm)
  const owners = table('docs/adr/0043-product-ownership.md')
  assert.equal(owners.length, 3)
  assert.deepEqual(table('docs/AI-GUIDE.md'), owners)
  const handoff = read('AGENTS.md').split('## Cross-project handoff')[1].split('## ')[0].trim()
  assert.ok(handoff.length > 0)
  for (const path of ['docs/AI-GUIDE.md', 'docs/adr/0043-product-ownership.md']) {
    assert.ok(read(path).includes(handoff), path)
  }
})
