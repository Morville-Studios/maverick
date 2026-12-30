import test from 'node:test'
import assert from 'node:assert/strict'
import {validateViews} from '../dist/cinematic/views.js'
import {activeAtmosphere} from '../dist/cinematic/atmosphere.js'

const region={center:[0,.25,0],radii:[2,.5,2],density:1}
const field={seconds:2,volumes:[region]}
function validate(atmosphere){
  validateViews([{id:'main',rect:[0,0,1,1],position:[0,0,3],target:[0,0,0],fov:.8,settings:{atmosphere}}])
}
test('local atmosphere has explicit bounded quality and physical inputs',()=>{
  validate(undefined)
  validate({...field,samples:32,volumes:Array(4).fill(region)})
  validate({...field,softParticles:true,resolution:.5,samples:4,volumes:[]})
  for(const patch of [{seconds:Infinity},{resolution:.75},{softParticles:1},{samples:4.5},
    {samples:33},{samples:0},{volumes:Array(5).fill(region)},{softness:-1},{ambient:NaN}])
    assert.throws(()=>validate({...field,...patch}),/atmosphere|particles/)
  for(const patch of [{wind:[1,2]},{center:[0,Infinity,0]},{seed:.1},{density:-1},
    {radii:[0,2,3]},{lifetime:0},{color:0x1000000},{cellSize:0},{turbulence:2}])
    assert.throws(()=>validate({...field,volumes:[{...region,...patch}]}),/atmosphere/)
})

test('one-shot density fields switch off outside their lifetime even on reverse seek',()=>{
  const volumes=[{...region,start:4,lifetime:1}]
  const active=seconds=>activeAtmosphere({seconds,volumes})
  assert.deepEqual([0,4,4.75,5,4,-1].map(active),[false,true,true,false,true,false])
  assert.equal(activeAtmosphere({...field,volumes:[{...region,density:0}]}),false)
})
