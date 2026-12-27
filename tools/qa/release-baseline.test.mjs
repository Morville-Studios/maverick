// Check the source version before CI assigns the per-push patch number.
import test from 'node:test'
import {readFileSync, readdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const root = new URL('../../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const {name, version} = JSON.parse(read('package.json'))

test('standalone examples use the engine release baseline', () => {
  for (const game of ['management', 'mission']) {
    const path = 'examples/' + game + '/package.json'
    assert.equal(JSON.parse(read(path)).dependencies[name], version, path)
  }
})

test('install commands and public tutorial pages match the release baseline', () => {
  for (const path of ['README.md', 'docs/tutorial/01-quick-start.html', 'docs/HANDOFF-110.md', 'docs/engineering/npm-release.md', 'docs/CINEMO-11.md']) {
    assert.ok(read(path).includes(name + '@' + version), path)
  }
  const dir = 'docs/tutorial/'
  for (const file of readdirSync(new URL(dir, root))) {
    if (/^(index|[0-9]{2}-.*)\.html$/.test(file)) {
      assert.ok(read(dir + file).includes('v' + version), file)
    }
  }
})
