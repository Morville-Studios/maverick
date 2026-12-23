import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')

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
