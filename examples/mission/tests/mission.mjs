import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {SaveManager,FixedReplay,captureInputFrame,InputManager} from '@morvillestudios/maverick'
import {Mission,dt} from '../.mission-check/mission.js'
import {Showcase,configure} from '../.mission-check/controls.js'
import {validateArea,day,Crossing} from '../.mission-check/area.js'

const stage=JSON.parse(readFileSync('public/observatory.json','utf8'))
assert.throws(()=>validateArea({...stage,route:['missing','east','summit']}),/route\[0\].*missing/)
assert.deepEqual(validateArea({...stage,palette:null}).palette,day)
const arrival=validateArea(stage)
const crossing=new Crossing()
const url='data:application/json,'+encodeURIComponent(JSON.stringify(stage))
const cancelled=crossing.start(url)
crossing.cancel()
await cancelled
assert.equal(crossing.area,undefined)
await crossing.start(url)
assert.deepEqual(crossing.area,arrival)
crossing.dispose()

const summary=game=>({events:game.events.slice(),stage:game.stage,position:[game.hero.state.x,game.hero.state.z],detour:game.detoured})
function run(cancel){
  const game=new Mission(new SaveManager('example'))
  const demo=new Showcase(cancel),input=new InputManager()
  configure(input)
  let restored=0,aborts=0
  const tape=new FixedReplay(dt,summary(game))
  for(let i=0;i<900 && game.stage!=='won';i++){
    demo.feed(game,input,true)
    input.update()
    const f=captureInputFrame(input)
    tape.record(f)
    if(f.pressed.includes('restore')){assert.ok(game.restore(arrival));restored++}
    else game.tick(f,arrival)
    if(f.pressed.includes('cancel'))aborts++
    if(i%60===0)tape.checkpoint(summary(game))
  }
  tape.checkpoint(summary(game))
  console.log(tape.length,'ticks',summary(game))
  assert.equal(game.stage,'won')
  assert.ok(game.saved && game.detoured)
  assert.equal(restored,1)
  assert.equal(aborts,Number(cancel))
  assert.equal(game.ball.state('core').position[1],.39)
  assert.deepEqual(game.events,['core','relay','detour','portal','cross','intro','west','east','summit'])
  const replay=FixedReplay.restore(JSON.parse(JSON.stringify(tape.snapshot())))
  const copy=new Mission(new SaveManager('repeat'))
  assert.equal(replay.firstDivergence((sample,f)=>{
    if(f.pressed.includes('restore'))copy.restore(arrival)
    else copy.tick(f,arrival)
    Object.assign(sample,summary(copy))
  }),null)
  return summary(game)
}
assert.deepEqual(run(false),run(true))
