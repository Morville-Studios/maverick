import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,Scene} from 'three'
import {captureMaterials} from '../src/cinematic/capture.js'

test('capture resolves repeated paths by authored owner, including actor and node ID collisions',()=>{
  const renderer={getClearAlpha:()=>1,getClearColor:c=>c,setClearColor(){}}
  const scene=new Scene(),capture=captureMaterials(renderer)
  const node=new Group(),actor=new Group()
  node.name=actor.name='shared'
  node.userData.frameNodeId=actor.userData.actorId='character'
  for(const group of [node,actor]){
    const child=new Mesh()
    child.name='same'
    group.add(child)
    scene.add(group)
  }
  const inspect=()=>{
    const ids=[node,actor].map(group=>group.children[0].material.color.getHex())
    assert.notEqual(...ids)
    assert.deepEqual(ids.map(id=>capture.objects.get(id)),[
      {kind:'node',id:'character'},{kind:'actor',id:'character'}
    ])
  }
  try{
    capture.draw('id',scene,null,inspect)
    capture.draw('id',scene,null,inspect)
  }finally{capture.dispose()}
  assert.equal(capture.objects.size,0)
})
