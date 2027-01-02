import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {KinematicBody,CollisionSystem} from '@morvillestudios/maverick'
import {Playground} from './game.mjs'

test('portal playground draws through the current viewport',()=>{
  const page=readFileSync(new URL('../../docs/tutorial/controller/play.js',import.meta.url),'utf8')
  assert.match(page,/\.Viewport\.Draw\b/,'Run npm run build:controller before updating the portal')
})

function setup(){
  const game=new Playground()
  const pad={axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))}
  game.readController=()=>pad
  game.onReady()
  const step=(frames,...buttons)=>{
    pad.buttons.forEach((b,i)=>{b.pressed=buttons.includes(i); b.value=Number(b.pressed)})
    pad.buttons.forEach((button,i)=>game.Input.setGamepadButtonState(i,button.pressed,pad.index??0))
    for(let i=0;i<frames;i++){
      game.Input.update()
      game.onUpdate(1/60)
    }
  }
  return {game,step,pad}
}

test('Sky Runner jumps through a ledge, lands on top, then falls off its edge',()=>{
  const {game,step}=setup()
  const s=game.world
  assert.ok(s.body instanceof KinematicBody && s.collisions instanceof CollisionSystem)
  step(30,15)
  assert.equal(s.y,348)
  step(24,0)
  assert.ok(!s.ground && s.y<275)
  step(35)
  assert.equal(s.y,275)
  assert.equal(s.body.vy,0)
  assert.ok(s.ground)
  assert.ok(s.coins.some(c=>c.taken))
  step(40,15)
  step(30)
  assert.equal(s.y,348)
})

test('Sky Runner requires separate jump presses, limits air jumps and pauses gravity',()=>{
  const {game,step}=setup()
  const s=game.world
  step(12,0)
  assert.equal(s.jumps,1)
  step(1)
  step(1,0)
  assert.equal(s.jumps,2)
  step(1)
  const before=s.body.vy
  step(1,0)
  assert.ok(s.body.vy>before)
  const height=s.y
  step(1,9)
  step(30)
  assert.equal(s.y,height)
  step(1,9)
  step(120)
  assert.ok(s.ground)
  assert.equal(s.jumps,0)
})

test('Sky Runner dashes into level bounds and resets the physics body on restart',()=>{
  const {game,step}=setup()
  step(12,4)
  assert.equal(game.world.x,16)
  step(220,15,7)
  step(12,5)
  assert.equal(game.world.x,752)
  const old=game.world.body
  step(1,8)
  assert.notEqual(game.world.body,old)
  assert.equal(game.world.x,55)
  assert.equal(game.world.body.vy,0)
})

test('Sky Runner follows the selected controller and ignores the old pad',()=>{
  const {game,step,pad}=setup()
  step(2,15)
  const x=game.world.x
  pad.index=2
  step(3)
  assert.equal(game.world.x,x)
  step(3,14,0)
  assert.ok(game.world.x<x)
  assert.equal(game.world.jumps,1)
})

test('R13-18 fixed inputs reproduce the same platform landing with live controls reversed',()=>{
  const {game,step,pad}=setup()
  const state=()=>{
    const s=game.world
    return [s.x,s.y,s.body.vy,s.ground,s.aimX,s.time,s.coins.map(c=>c.taken)]
  }
  game.recordRun()
  pad.axes[2]=.75
  step(30,15)
  step(24,0)
  const air=state()
  step(35)
  const landing=state()
  assert.equal(game.world.y,275)
  game.replayRun()
  pad.axes[2]=-.8
  step(54,14,6,7)
  assert.deepEqual(state(),air)
  step(35,14,6,7)
  assert.deepEqual(state(),landing)
  game.recordRun()
  step(601)
  assert.equal(game.recording.length,600)
})
