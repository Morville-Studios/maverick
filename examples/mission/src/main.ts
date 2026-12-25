import {Game,SaveManager,captureInputFrame} from '@morvillestudios/maverick'
import {prepareGLB} from '@morvillestudios/maverick/render3d'
import {Mission,type Stage} from './mission.js'
import {configure,Showcase} from './controls.js'
import {Crossing} from './area.js'
import {Presentation} from './art.js'

const descriptions:Record<Stage,string>={
  core:'Pick up the sun core',relay:'Place it on the central relay',detour:'Carrier detour   ·   Wait for the blue courier to unlock the gate',
  portal:'Go through the red gate',cross:'Travel to the observatory',intro:'Restore both pylons to open the final gate.',
  west:'Light the west pylon',east:'Light the east pylon',summit:'Send the beacon through the gate',won:'Two islands connected. The sky post is open!'
}
const params=new URLSearchParams(location.search)
const areaUrl=new URL('observatory.json',document.baseURI).href

class DawnRelay extends Game {
  private saves=new SaveManager('dawn-relay')
  private mission=new Mission(this.saves)
  private crossing=new Crossing()
  private view=new Presentation()
  private hud=document.createElement('div')
  private title=document.createElement('strong')
  private hint=document.createElement('output')
  private demo=params.has('demo')?new Showcase(params.has('cancel')):undefined
  private note=''
  private restoring=false

  onReady(){
    configure(this.Input)
    this.hud.className='hud'
    this.hud.append(this.title,this.hint)
    this.Shell!.surface.append(this.hud)
  }
  private loading?:AbortController
  private releaseAvatar?:()=>void
  private loadAvatar(){
    const view=this.Viewport.Three
    if(!view||this.loading)return
    this.loading=new AbortController()
    const {signal}=this.loading
    this.hud.dataset.avatar='loading'
    void prepareGLB(view,'celia',new URL(document.documentElement.dataset.celia || 'celia.glb',document.baseURI),{signal,clips:['idle','walk','run']})
      .then(({release})=>{
        if(signal.aborted)return release()
        this.releaseAvatar=release
        this.hud.dataset.avatar='celia'
      }).catch(error=>{
        if(signal.aborted)return
        this.hud.dataset.avatar='robot'
        console.warn('Celia unavailable, keeping the robot',error)
      })
  }
  onDisengaged(){
    this.loading?.abort()
    this.loading=undefined
    this.releaseAvatar?.()
    this.releaseAvatar=undefined
    this.crossing.dispose()
    this.hud.remove()
  }
  private restore(){
    const area=this.crossing.area
    try{
      this.note=area && this.mission.restore(area)?'Arrival restored':'No usable checkpoint'
    }catch{this.note='Checkpoint unavailable'}
    this.restoring=false
  }
  onUpdate(){
    const game=this.mission
    this.demo?.feed(game,this.Input,!!this.crossing.area)
    const frame=captureInputFrame(this.Input)
    const tap=(key:string)=>frame.pressed.includes(key)
    const last=game.stage
    if(last==='won' && tap('use')){
      this.demo=undefined
      this.crossing.cancel()
      this.mission=new Mission(this.saves)
      this.note=''
      return
    }
    if(this.restoring)return
    if(tap('restore') && last!=='cross'){
      if(this.crossing.area)this.restore()
      else{
        this.restoring=true
        this.note='Loading checkpoint…'
        void this.crossing.start(areaUrl).then(()=>this.restore())
      }
      return
    }
    if(last==='cross' && this.crossing.failed && tap('use')){
      void this.crossing.start(areaUrl)
      return
    }
    game.tick(frame,this.crossing.area)
    if(game.stage!==last){
      this.note=''
      if(game.stage==='cross')void this.crossing.start(areaUrl)
      if(last==='cross' && game.stage==='portal')this.crossing.cancel()
      if(game.stage==='intro')this.note=game.saved?'Checkpoint saved':'Storage unavailable'
    }
  }
  onDraw(){
    const game=this.mission
    this.Viewport.clear()
    this.loadAvatar()
    this.Viewport.draw3D(this.view.frame(game,!!this.Shell?.settings.reducedMotion,!!this.releaseAvatar))
    const stage=game.stage
    this.hud.dataset.missionStage=stage
    this.hud.dataset.events=game.events.join(',')
    this.hud.toggleAttribute('data-won',stage==='won')
    const title=stage==='won'?'✦ Route complete ✦':(game.night?'02  /  Observatory':'01  /  Sun orchard')+'   ·   '+game.events.length+'/9'
    const use=this.Input.currentDevice==='gamepad'?'A':'E'
    const cancel=this.Input.currentDevice==='gamepad'?'B':'C'
    let hint=descriptions[stage]
    if(game.near)hint='['+use+']  '+hint
    if(stage==='cross')hint=(this.crossing.failed?'Visit failed · '+use+' retry':this.crossing.area?use+'   Travel to the observatory':'Loading observatory…')+'    /    '+cancel+'   Cancel'
    if(stage==='intro')hint+='   ·   '+use+' to skip'
    if(stage==='won')hint+='   ·   '+use+' to replay'
    if(this.note)hint=this.note+'   ·   '+hint
    if(this.title.textContent!==title)this.title.textContent=title
    if(this.hint.textContent!==hint)this.hint.textContent=hint
  }
}

const game=new DawnRelay({name:'Dawn Relay',viewport:{fps:60,width:960,height:540,dpr:1,showFocusIndicator:false}})
const canvas=game.mount(document.querySelector('#game')!,{shell:{title:'Dawn Relay',storageKey:'dawn-relay',accessibility:{}}})
canvas.focus()
window.addEventListener('pagehide',()=>game.unmount(),{once:true})
