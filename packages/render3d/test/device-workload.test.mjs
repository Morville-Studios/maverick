import test from 'node:test'
import assert from 'node:assert/strict'
import {validateFrame} from '../dist/index.js'
import {deviceGrades,deviceMemoryBytes} from '../dist/device-score.js'
import {DeviceWorkload3D} from '../dist/device-workload.js'

test('device probes use real frames, escalating draw load and independent fixed-step physics',()=>{
  const probe=new DeviceWorkload3D({render(frame){validateFrame(frame);return frame}})
  assert.throws(()=>probe.draw(),/not prepared/)
  assert.throws(()=>probe.prepare('disk','A'),RangeError)
  assert.throws(()=>probe.prepare('graphics','S'),RangeError)
  for(const [level,grade] of deviceGrades.entries()){
    probe.prepare('graphics',grade)
    probe.update()
    const scene=probe.draw()
    assert.equal(scene.nodes.length,12*2**level)
    assert.equal(scene.sun.shadows,level>=3)
    assert.ok(scene.nodes.every(n=>n.shape==='sphere'))
    probe.prepare('cpu',grade)
    probe.update()
    const first=probe.draw()
    assert.equal(first.nodes.length,12)
    assert.equal(probe.bodies.length,32*2**level)
    const y=first.nodes[0].position[1]
    probe.update()
    assert.ok(probe.draw().nodes[0].position[1]<y)
  }
  probe.dispose()
  probe.dispose()
  assert.throws(()=>probe.update(),/not prepared/)
  assert.throws(()=>probe.prepare('memory','F'),/disposed/)
})

test('memory probe retains touched pages on promotion and releases all references on disposal',()=>{
  const probe=new DeviceWorkload3D({render:validateFrame})
  let first
  for(const [level,grade] of deviceGrades.entries()){
    probe.prepare('memory',grade)
    probe.update()
    probe.draw()
    // Inspect the actual typed buffers so a nominal byte count cannot pass by itself.
    first??=probe.blocks[0]
    assert.equal(probe.blocks[0],first)
    assert.equal(first[0],level+1)
    assert.equal(probe.blocks.reduce((sum,b)=>sum+b.byteLength,0),deviceMemoryBytes(grade))
    for(const block of probe.blocks)for(let i=0;i<block.length;i+=4096)assert.ok(block[i])
  }
  assert.equal(deviceMemoryBytes('A'),32*1024**2)
  probe.prepare('graphics','F')
  assert.equal(probe.blocks.length,0)
  probe.prepare('memory','F')
  probe.dispose()
  assert.equal(probe.blocks.length,0)
})
