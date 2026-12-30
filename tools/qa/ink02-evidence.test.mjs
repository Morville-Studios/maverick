import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// Check the frozen measurements without requiring any production files.
const read = ext => readFileSync(new URL('../../docs/benchmarks/ink02.' + ext, import.meta.url), 'utf8')
const shots = ['crossing', 'caution', 'laugh', 'shock', 'contact1']

test('Shibuya original plates, repeat counts and camera returns agree with the published comparison', () => {
  const [header, ...rows] = read('csv').trim().split(/\r?\n/)
  const fields = header.split(',')
  const report = read('md')
  const hashes = new Map()
  assert.equal(rows.length, 20)
  for (const [version, label] of [['1.2.1', '1.2.1'], ['1.3.0-local', 'Candidate']]) {
    for (const width of [1440, 2880]) {
      const height = width * 9 / 16
      let repeats = 0, returns = 0
      for (const shot of shots) {
        const key = [shot, width, height].join(',')
        const id = version + ',' + key
        const values = rows.find(row => row.startsWith(id + ','))?.split(',')
        assert.equal(values?.length, fields.length, id)
        const r = Object.fromEntries(fields.map((key, i) => [key, values[i]]))
        for (const ms of [r.prepareMs, r.firstCaptureMs, r.p50Ms, r.p95Ms]) {
          assert.ok(Number.isFinite(Number(ms)) && Number(ms) > 0, id)
        }
        assert.ok(Number(r.p50Ms) <= Number(r.p95Ms), id)
        const counts = r.repeatChangedChannels.split('|')
        assert.equal(counts.length, 12, id)
        assert.equal(r.outputBytes, String(width * height * 4))
        for (const n of [...counts, r.returnChangedChannels]) {
          assert.match(n, /^(0|[1-9]\d*)$/)
          assert.ok(Number(n) <= Number(r.outputBytes))
        }
        assert.equal(r.exactOf12, String(counts.filter(n => n === '0').length))
        assert.equal(r.returnPeak, r.returnChangedChannels === '0' ? '0' : '1')
        assert.equal(r.plateChangedChannels, width === 1440 ? '0' : '')
        assert.match(r.firstSHA256, /^[a-f0-9]{64}$/)
        if (version === '1.2.1') hashes.set(key, r.firstSHA256)
        else assert.equal(hashes.get(key) === r.firstSHA256,
          width !== 2880 || shot !== 'shock', id)
        repeats += Number(r.exactOf12)
        if (r.returnChangedChannels === '0') returns++
      }
      const line = report.split(/\r?\n/).find(s => s.startsWith(`| ${label} | ${width} × ${height} |`))
      assert.ok(line?.endsWith(`| ${repeats}/60 | ${returns}/5 |`), line)
    }
  }
})
