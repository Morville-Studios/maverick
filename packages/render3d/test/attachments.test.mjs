import test from 'node:test'
import assert from 'node:assert/strict'
import { Group } from 'three'
import { attachProps } from '../dist/cinematic/attachments.js'

function root(frameNodeId) {
  const object = new Group()
  object.userData.frameNodeId = frameNodeId
  return object
}

test('joint attachments distinguish identical groups and sample each actor once', () => {
  const left=root('left'), right=root('right')
  const pose={hand:[1,2,3],foot:[4,5,6]}
  let reads=0
  const viewport={joints(id){reads++;assert.equal(id,'actor');return pose}}
  attachProps([right,new Group(),left],viewport,[
    {node:'left',actor:'actor',joint:'foot'},
    {node:'right',actor:'actor',joint:'hand',offset:[1,-1,2]}
  ])
  assert.equal(reads,1)
  assert.deepEqual(left.position.toArray(),[4,5,6])
  assert.deepEqual(right.position.toArray(),[2,1,5])
  assert.deepEqual(pose.hand,[1,2,3])
})

test('invalid attachments never leave a partially applied pose', () => {
  const left=root('left'),right=root('right')
  const viewport={joints:()=>({hand:[1,2,3]})}
  const binding={node:'left',actor:'actor',joint:'hand'}
  for(const invalid of [
    {node:'missing'}, {node:'left'}, {joint:'toString'}, {joint:'absent'},
    {offset:[0,0,Infinity]}, {offset:[0,0]}, {pivot:[0,1]}, {pivot:[0,Infinity,0]}, {space:'camera'}
  ]){
    assert.throws(()=>attachProps([left,right],viewport,[binding,{...binding,node:'right',...invalid}]),/attachment/)
    assert.deepEqual(left.position.toArray(),[0,0,0])
  }
})
