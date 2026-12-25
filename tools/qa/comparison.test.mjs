import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

const read = path => readFileSync(new URL('../../docs/' + path, import.meta.url), 'utf8')
const numbers = n => Array.from({length:n}, (_,i) => i+1)

test('0.18 comparison retains each approved case and all platform exclusions', () => {
  const rows = read('ENGINE-PARITY.md').split(/\r?\n/)
    .filter(line => /^\| G\d{3} /.test(line))
    .map(line => line.split('|').slice(1,-1).map(cell => cell.trim()))
  const ids = numbers(116).map(n => 'G'+String(n).padStart(3,'0'))
  assert.deepEqual(rows.map(row => row[0]), ids)
  const scenarios = numbers(36).filter(n => ![12,13,14,35].includes(n))
    .map(n => 'P'+String(n).padStart(2,'0'))
  for (const row of rows) {
    const [id,feature,criterion,result] = row
    assert.equal(row.length,7,id)
    assert.ok(feature && criterion && result,id)
    const excluded = id >= 'G097' && id <= 'G103'
    assert.equal(result === 'Excluded',excluded,id)
    if (!excluded) scenarios.push(id)
  }
  const [header,...runs] = read('engineering/reference-018.csv').trim().split(/\r?\n/)
  assert.equal(header,'scenario,Unity,Unreal,Godot')
  assert.deepEqual(runs.map(line => line.split(',')[0]),scenarios)
  for (const line of runs) {
    const columns = line.split(',')
    assert.equal(columns.length,4,line)
    assert.ok(columns.every(cell => cell.trim()),line)
  }
})
