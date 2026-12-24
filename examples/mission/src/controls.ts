import type {InputManager} from '@morvillestudios/maverick'
import type {Mission} from './mission.js'

export function configure(input:InputManager){
  input.applyProfile({actions:{
    up:['w','W','ArrowUp',{gamepadButton:12}],down:['s','S','ArrowDown',{gamepadButton:13}],
    left:['a','A','ArrowLeft',{gamepadButton:14}],right:['d','D','ArrowRight',{gamepadButton:15}],
    leftCam:['q','Q'],rightCam:['r','R'],use:['e','E','Enter',{gamepadButton:0}],
    cancel:['c','C',{gamepadButton:1}],jump:[' ',{gamepadButton:2}],run:['Shift',{gamepadButton:10}],
    paint:['m','M',{gamepadButton:3}],restore:['l','L',{gamepadButton:8}]
  }})
}

// Optional public demonstration. Drive the same bindings as a keyboard user.
export class Showcase {
  private wait=0
  private last=''
  private reloaded=false
  constructor(private cancelOnce:boolean){}
  feed(game:Mission,input:InputManager,ready:boolean){
    const {stage,target,hero}=game
    if(this.last!==stage){this.last=stage;this.wait=0}
    this.wait++
    const keys:string[]=[]
    if(stage==='cross'){
      if(this.cancelOnce){keys.push('c');this.cancelOnce=false}
      else if(ready && this.wait>5)keys.push('e')
    }else if(stage==='intro'){
      if(!this.reloaded){keys.push('l');this.reloaded=true}
      else if(this.wait>25)keys.push('e')
    }else if(target){
      const dx=target.x-hero.state.x, dz=target.z-hero.state.z
      if(game.near && this.wait>2)keys.push('e')
      else {
        if(Math.abs(dz)>.08)keys.push(dz>0?'s':'w')
        if(Math.abs(dx)>.08)keys.push(dx>0?'d':'a')
      }
    }
    for(const k of ['e','c','w','s','a','d','l'])input.setKeyState(k,keys.includes(k))
  }
}
