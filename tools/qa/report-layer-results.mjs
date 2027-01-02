// Verify archived or freshly captured MAV-111 evidence. Run at repository root.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'
const base = 'docs/benchmarks/mav111/'
const files = process.argv.slice(2)
function read(file) {
  const bytes = fs.readFileSync(file)
  return JSON.parse(file.endsWith('.gz') ? gunzipSync(bytes) : bytes)
}
function hash(name) {
  return createHash('sha256').update(fs.readFileSync(base + name + '.png')).digest('hex')
}
if (!files.length) {
  const reference = read(base + 'reference.json')
  const fixed = read(base + 'fixed-reference.json')
  for (const [name, expected] of Object.entries(reference.frames)) assert.equal(hash(name), expected, name)
  for (const game of ['circus','kungfu']) for (const phase of ['title','interaction']) {
    const expected = hash('fixed-' + game + '-before-' + phase)
    for (const variant of ['before-', 'after-', 'compat-']) {
      const key = game+'-'+variant+phase
      assert.equal(fixed.frames[key], expected, key)
      if (variant === 'compat-') assert.equal(fixed.frames[key+'-source'], expected, key)
    }
  }
  files.push(base + 'paired.json.gz', base + 'matrix.json.gz')
}
const samples = files.flatMap(file => read(file).samples)
const rows = []
for (const mode of ['rect', 'iso', 'mixed']) {
  const group = samples.filter(s => (s.mode ?? 'rect') === mode)
  assert.equal(new Set(group.map(s => s.digest)).size, 1, mode + ' framebuffer mismatch or missing samples')
  const fresh = group.some(sample=>sample.backend==='commands')
  const expected = fresh ? ['commands','screen'] : mode === 'mixed' ? ['stacked', 'three'] : ['canvas2d', 'webgl2', 'three']
  assert.deepEqual(new Set(group.map(s=>s.backend)),new Set(expected))
  for (const backend of expected) {
    const runs = group.filter(s => s.backend === backend)
    assert.deepEqual(runs.map(r => r.pair).sort(), [0,1,2,3,4])
    for (const run of runs) {
      assert.ok(run.dt.reduce((a,b) => a+b, 0) >= 60000)
      assert.equal(run.dt.length, run.cpu.length)
      assert.equal(run.misses, run.dt.filter(t => t > 16.67).length)
    }
    const median = select => +runs.map(select).sort((a,b) => a-b)[2].toFixed(3)
    rows.push({ mode, backend, p50: median(s => s.frame[0]), p95: median(s => s.frame[1]),
      p99: median(s => s.frame[2]), misses: runs.reduce((n,s) => n+s.misses, 0),
      update95: median(s => s.update[1]), draw95: median(s => s.draw[1]),
      peakMB: Math.round(Math.max(...runs.map(s => s.peakHeap))/1e6) })
  }
}
console.table(rows)
