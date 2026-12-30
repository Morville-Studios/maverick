import {Game,gamepadStick,BoxCollider2D,withinRadius2D,CollisionSystem,KinematicBody,captureInputFrame,FixedReplay} from '@morvillestudios/maverick'
import {paint} from './art.mjs'

const platforms = [[0,348,768],[130,275,130],[324,208,128],[532,144,116],[600,282,120]]
  .map(([x,y,w])=>({x,y,w}))
// Logical pixels, with the runner's origin at the centre of its feet.
function start(logger){
  const runner=new BoxCollider2D(logger,'runner',{x:55,y:348,width:12,height:36},{xOffset:-6,yOffset:-36})
  const body=new KinematicBody({gravityY:1080})
  const collisions=new CollisionSystem()
  const solids=platforms.map(({x,y,w},i)=>new BoxCollider2D(logger,'ledge-'+i,{x,y,width:w,height:24},{oneWay:true}))
  solids.push(new BoxCollider2D(logger,'left',{x:-10,y:-384,width:20,height:768}),
    new BoxCollider2D(logger,'right',{x:758,y:-384,width:20,height:768}))

  const coins = platforms.flatMap(({x,y,w})=>[.25,.75].map(t=>({x:x+w*t,y:y-30,taken:false})))
  return {runner,body,collisions,solids,
    get x(){return runner.Config.pos.x},get y(){return runner.Config.pos.y},
    get vx(){return body.vx},face:1,time:0,ground:true,jumps:0,crouch:false,shield:false,
    aimX:0,aimY:0,pulse:0,boost:0,trail:0,platforms,coins,paused:false}
}

export class Playground extends Game {
  world = start(this.Logger)
  recordRun(){
    this.world=start(this.Logger)
    this.stickUp=false
    this.recording=new FixedReplay(1/60,{})
    this.playing=undefined
  }
  replayRun(){
    if(!this.recording?.length) return
    this.world=start(this.Logger)
    this.stickUp=false
    this.playing=this.recording.snapshot().frames
    this.cursor=0
  }
  bindPad(index) {
    this.padIndex = index
    for (let button=0; button<16; button++) {
      this.Input.bindAction('button'+button,[{gamepadIndex:index,gamepadButton:button}])
    }
  }
  onReady(){
    this.bindPad(0)
    for (const key of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ']) this.Input.bindAction(key,[key])
  }
  onDisengaged(){}
  onDraw(){
    this.Viewport.clear()
    paint(this.Viewport.Canvas2DContext,this.world)
  }
  onUpdate(dt){
    const pad = this.readController()
    const index = pad?.index ?? 0
    const active = pad && index === this.padIndex
    if (pad && !active) this.bindPad(index)
    const replay=this.playing?.[this.cursor]
    if (this.recording && !this.playing && this.recording.length<600) {
      const input=captureInputFrame(this.Input,[0,1,2,3],index)
      // Preserve the selected raw pair before radial deadzone processing, plus
      // both analog triggers. Digital bindings alone lose partial presses.
      const axes=input.controls.indices.map(i=>pad?.axes[i]??0)
      const values={...input.controls.values,slow:pad?.buttons[6]?.value??0,
        sprint:pad?.buttons[7]?.value??0,active:Number(!!active)}
      this.recording.record({...input,axes,controls:{...input.controls,values}})
    }
    if(replay) this.cursor++
    const controls=replay?.controls.values
    const enabled=controls?controls.active:active
    const held = key=>replay?replay.held.includes(key):this.Input.isActionPressed(key)
    const pressed = key=>replay?replay.pressed.includes(key):this.Input.isActionJustPressed(key)
    const tap = i=>enabled && pressed('button'+i)
    const down = i=>enabled && held('button'+i)
    if(tap(8)) this.world = start(this.Logger)
    const s = this.world
    if(tap(9)) s.paused = !s.paused
    if(s.paused) return
    const axes = replay?.axes ?? pad?.axes
    const left = gamepadStick(axes?.[0]??0,axes?.[1]??0)
    const aim = gamepadStick(axes?.[2]??0,axes?.[3]??0)
    s.aimX = aim.x
    s.aimY = aim.y
    dt *= 1 - .7*(controls?.slow??pad?.buttons[6]?.value??0)
    s.time += dt
    s.crouch = down(13) || held('ArrowDown') || left.y>.6
    s.shield = down(3)
    s.boost = Math.max(controls?.sprint??pad?.buttons[7]?.value??0,down(10)?1:0)
    if(tap(2)||tap(11)) s.pulse = 1
    if(tap(0)||tap(12)||pressed(' ')||pressed('ArrowUp')||(left.y<-.6&&!this.stickUp)){
      if(s.jumps<2){
        s.jumps++
        s.ground=false
        s.body.vy=-440
      }
    }
    this.stickUp = left.y<-.6
    const axis = Number(!!down(15)||held('ArrowRight')) - Number(!!down(14)||held('ArrowLeft')) || left.x
    if(tap(1)||tap(4)||tap(5)){
      if(tap(4)||tap(5)) s.face=tap(4)?-1:1
      s.trail=1
    }
    if(s.trail<=0 && axis) s.face=Math.sign(axis)
    s.body.vx=s.trail>0 ? 570*s.face : axis*(s.crouch?75:215+150*s.boost)
    const contact=s.body.step(s.runner,s.solids,dt,s.collisions)
    s.ground=contact.onFloor
    if(s.ground) s.jumps=0
    for(const coin of s.coins){
      if(!coin.taken && withinRadius2D(s.x,s.y-20,coin.x,coin.y,26+50*s.pulse,'strict')) coin.taken=true
    }
    s.trail=Math.max(0,s.trail-dt*6)
    s.pulse=Math.max(0,s.pulse-dt*2)
  }
}
