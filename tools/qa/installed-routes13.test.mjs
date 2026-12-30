import {closeServer} from './with-test-browser.mjs'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {serve} from '../../packages/render3d/server.mjs'

test('an installed renderer never substitutes checkout Three.js modules', {timeout:10000}, async t=>{
  const modules=await mkdtemp(join(tmpdir(),'maverick-three-'))
  t.after(()=>rm(modules,{recursive:true,force:true}))
  const targets=[['three.module.js','build/three.module.js'],
    ['addons/loaders/GLTFLoader.js','examples/jsm/loaders/GLTFLoader.js']]
  for(const [route,file] of targets){
    const path=join(modules,'three',file)
    await mkdir(join(path,'..'),{recursive:true})
    await writeFile(path,'installed '+route)
  }
  const {server,url}=await serve(0,modules)
  try{
    for(const [route] of targets)assert.equal(await (await fetch(url+route)).text(),'installed '+route)
    assert.equal((await fetch(url+'three.core.js')).status,404)
  }finally{
    await closeServer(server)
  }
})

test('renderer-only override resolves all engine routes and Three from the consumer',async t=>{
  const root=await mkdtemp(join(tmpdir(),'maverick-consumer-'))
  t.after(()=>rm(root,{recursive:true,force:true}))
  const modules=join(root,'node_modules'),dist=join(modules,'@morvillestudios','maverick','dist')
  const renderer=join(dist,'render3d')
  for(const path of [join(renderer,'cinematic'),join(renderer,'xr'),join(dist,'esm'),join(modules,'three','build')])
    await mkdir(path,{recursive:true})
  await writeFile(join(dist,'esm','index.js'),'consumer engine')
  await writeFile(join(renderer,'character.js'),'consumer character')
  await writeFile(join(modules,'three','build','three.module.js'),'consumer three')
  const previous=process.env.MAVERICK_RENDERER_DIST
  process.env.MAVERICK_RENDERER_DIST=renderer
  t.after(()=>{
    if(previous===undefined)delete process.env.MAVERICK_RENDERER_DIST
    else process.env.MAVERICK_RENDERER_DIST=previous
  })
  const {server,url}=await serve()
  try{
    for(const [route,name] of [['engine.js','engine'],['browser.js','engine'],['esm/index.js','engine'],['three.module.js','three'],
        ['packages/render3d/dist/character.js','character']]){
      const body=await (await fetch(url+route)).text()
      assert.ok(body==='consumer '+name,route)
    }
    assert.equal((await fetch(url+'addons/loaders/GLTFLoader.js')).status,404)
  }finally{
    await closeServer(server)
  }
})
