import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import path from 'node:path'

const temp=mkdtempSync(path.resolve('.consumer-'))
const npm=(cwd,...args)=>execFileSync(process.execPath,[process.env.npm_execpath,...args],{cwd,encoding:'utf8'}).trim()
try {
  const archive=npm('.', 'pack','--ignore-scripts','--silent','--pack-destination',temp)
  const bytes=readFileSync(path.join(temp,archive))
  writeFileSync(path.join(temp,'package.json'),'{"private":true,"type":"module"}')
  npm(temp,'install','--ignore-scripts','--offline','--no-audit','--no-fund','./'+archive)
  writeFileSync(path.join(temp,'consumer.mjs'),`
    import {openPhysics,validatePhysics} from '@maverick/physics-contract'
    import assert from 'node:assert/strict'
    import {readFileSync} from 'node:fs'
    const bytes=name=>readFileSync(new URL(import.meta.resolve('@maverick/physics-contract/fixtures/'+name)))
    for (const name of ['sprite','rig']) {
      const host=JSON.parse(bytes(name+'.binding.json'))
      const manifest=JSON.parse(bytes(name+'.manifest.json'))
      const opened=await openPhysics(manifest,host,bytes,'combat')
      assert.deepEqual(opened.descriptor,JSON.parse(bytes(name+'.physics.json')))
      const copy=JSON.parse(JSON.stringify(opened.descriptor))
      assert.deepEqual(validatePhysics(copy,host,'combat'),opened)
      assert.throws(()=>validatePhysics({...copy,version:2},host))
      assert.equal(await openPhysics({},host,bytes),null)
    }
  `)
  execFileSync(process.execPath,['consumer.mjs'],{cwd:temp,stdio:'inherit'})
  writeFileSync(path.join(temp,'consumer.mts'),`
    import {openPhysics, type PhysicsDescriptor} from '@maverick/physics-contract'
    const state = await openPhysics({}, {}, () => new Uint8Array())
    if (state) {
      const d: PhysicsDescriptor = state.descriptor
      if (d.dimension === '3d') {
        const z: number = d.shapes[0].offset[2]
        // @ts-expect-error A caller must never mutate a validated descriptor.
        d.shapes[0].offset[2] = z
      } else {
        const angle: number = d.shapes[0].rotation
      }
    }
  `)
  execFileSync(process.execPath,[path.resolve('../../node_modules/typescript/bin/tsc'),
    '--noEmit','--strict','--typeRoots','./node_modules/@types','--target','ES2022','--module','NodeNext','consumer.mts'],{cwd:temp,stdio:'inherit'})
  console.log(archive,bytes.length,createHash('sha256').update(bytes).digest('hex'),'offline consumer passed')
} finally {
  rmSync(temp,{recursive:true,force:true})
}
