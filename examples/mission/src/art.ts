import {GameCamera3D,validateMaterial3D,type MaterialProgram3D} from '@morvillestudios/maverick/production'
import type {Frame3D,Node3D,Vec3} from '@morvillestudios/maverick/render3d'
import {Mission,dt} from './mission.js'

const ink=0x19283e, brass=0xffb236, mint=0x92ffdc, pearl=0xffedd1
const lands:MaterialProgram3D={layers:[{op:'multiply',pattern:'checker',frequency:14,color:0xa6e0d7,amount:.3}]}
const tiles:MaterialProgram3D={layers:[{op:'multiply',pattern:'stripes',frequency:6,color:0xb57e60,amount:.25}]}

class Models {
  constructor(private prefix='tile'){}
  nodes:Node3D[]=[]
  piece(shape:'box'|'sphere',position:Vec3,scale:Vec3,color:number,parent?:string,materialProgram?:MaterialProgram3D,rotation?:Vec3){
    this.nodes.push({id:this.prefix+this.nodes.length,shape,position,scale,color,parent,materialProgram,rotation})
  }
  robot(id:string,position:Vec3,heading:number,trim:number,step:number){
    this.nodes.push({shape:'group',position,rotation:[0,heading,0],id})
    this.piece('sphere',[0,.025,0],[1.08,.04,.78],ink,id)
    this.piece('box',[0,.73,0],[.61,.62,.44],trim,id)
    this.piece('box',[0,.81,.23],[.4,.32,.21],ink,id)
    this.piece('box',[0,.81,.35],[.27,.075,.06],mint,id)
    this.piece('box',[0,1.29,0],[.83,.55,.65],pearl,id)
    this.piece('box',[0,1.31,-.22],[.85,.31,.25],ink,id)
    this.piece('box',[0,1.57,0],[.28,.06,.5],trim,id)
    for(const d of [-1,1]){
      this.piece('box',[.18*d,1.32,-.356],[.09,.14,.04],mint,id)
      this.piece('box',[.44*d,.74,.08*d*step],[.18,.48,.31],pearl,id,undefined,[d*step*.52,0,0])
      this.piece('box',[.175*d,.29,-.14*d*step],[.21,.44,.29],ink,id,undefined,[-d*step*.48,0,0])
      this.piece('box',[.175*d,.13,-.065-.24*d*step],[.28,.19,.4],trim,id)
      this.piece('box',[.45*d,1.31,0],[.11,.33,.33],trim,id)
    }
  }
}

function district(game:Mission) {
  const world=new Models()
  const p=game.area.palette
  const box=(pos:Vec3,size:Vec3,col:number,paint?:MaterialProgram3D)=>world.piece('box',pos,size,col,undefined,paint)
  box([0,-.45,0],[11.6,.83,13.1],p.grass,lands)
  box([0,-1.3,0],[11,1,12.6],p.rock)
  box([0,-.01,0],[3,.025,12],0xdfb684,tiles)
  box([0,.001,0],[10,.02,2.1],0xeac38c,tiles)
  for(const side of [-1,1]){
    for(let i=-3;i<=3;i++){
      box([side*5.32,.36,i*2],[.4,.77,.45],ink)
      box([side*5.32,.78,i*2],[.36,.15,.42],brass)
    }
    box([side*5.32,.52,0],[.14,.12,12],0xc25a40)
    for(const z of [-5,-3,2,5]){
      box([side*5.65,1,z],[.43,2,.45],0x783e37)
      world.piece('sphere',[side*5.65,2.1,z],[1.8,2,1.9],p.pines)
      world.piece('sphere',[side*5.65,2.8,z],[1.5,1.55,1.45],p.leaves)
    }
    for(let i=0;i<11;i++) {
      const x=side*(7+(i*7)%13), z=-7-i*1.8, height=2+(i*13)%7
      box([x,-1,z],[3,2*height,3],i%2?p.rock:p.pines)
      box([x,height-1,z],[3.3,.58,3.3],p.leaves)
    }
    box([side*1.76,1.65,-5.25],[.45,3.3,.52],ink)
    box([side*1.76,1.65,-4.95],[.12,2.7,.11],brass)
    for(let i=0;i<4;i++) box([side*1.2,.035,i*2-3],[.075,.02,.6],pearl)
  }
  // Painted sun and distant terraces are part of the sky island set.
  world.piece('sphere',[-5,5,-26],[7,7,7],p.sun)
  for(let i=0;i<7;i++) box([i*4-12,-2,-22],[4.2,4+((i*11)%6),4],p.rock)
  for(let i=0;i<5;i++) world.piece('sphere',[i*7-14,3+i%2,-18],[7,.6,1],p.sun)
  box([0,3.5,-5.25],[4.7,.38,.7],0xd95138)
  box([0,3.81,-5.25],[5.4,.23,.92],ink)
  box([0,3.15,-5.25],[.65,.65,.54],brass)
  for(const pad of game.area.pads){
    box([pad.x,.052,pad.z],[1.4,.09,1.4],ink)
    box([pad.x,.116,pad.z],[1.1,.052,1.1],game.night?0x59568d:0xbf6a42)
  }
  return world.nodes
}

export class Presentation {
  private camera=new GameCamera3D()
  private environment:Node3D[]=[]
  private loaded=''
  frame(game:Mission,reduce:boolean,celia=false):Frame3D{
    if(this.loaded!==game.area.id){
      this.environment=district(game)
      this.loaded=game.area.id
      this.camera.reset()
    }
    const hero=game.hero.state, drone=game.courier.state
    const t=reduce?0:game.elapsed
    const pulse:MaterialProgram3D={enabled:game.pulse,layers:[{op:'add',pattern:'pulse',color:0xe4ffff,amount:.42,phase:t*4}]}
    validateMaterial3D(pulse)
    const actors=new Models('actor')
    if(!celia)actors.robot('hero',[hero.x,hero.y,hero.z],hero.heading+Math.PI,0xf25d3e,hero.moving&&!reduce?Math.sin(hero.distance*6):0)
    if(!game.night){
      actors.robot('carrier',[drone.x,0,drone.z],drone.heading+Math.PI,0x2386b9,drone.moving&&!reduce?Math.sin(drone.distance*6):0)
      actors.piece('sphere',game.core,[.8,.8,.8],brass,undefined,pulse)
    }
    for(const pad of game.area.pads){
      if(game.events.includes(pad.id)){
        actors.piece('box',[pad.x,.17,pad.z],[1,.05,1],mint,undefined,pulse)
      }
      if(pad.id===game.target?.id){
        actors.piece('box',[pad.x,2.1+.14*Math.sin(4*t),pad.z],[.43,.43,.43],brass,undefined,pulse,[.785,t,.785])
        for(const d of [-1,1]) actors.piece('box',[pad.x+d*.74,.25,pad.z],[.09,.4,1.55],brass)
      }
    }
    const open=['portal','cross','summit','won'].includes(game.stage)
    actors.piece('box',[0,open?3.05:1.65,-5.35],[3.16,open?.16:2.94,.14],open?mint:0xa04c39,undefined,open?pulse:tiles)
    const intro=game.stage==='intro'&&!reduce
    const camera=this.camera.step(dt,{view:'third-person',focus:intro?[0,.5,-2]:[hero.x,hero.y+1.05,hero.z-.8],
      distance:intro?10:5.8,pitch:intro?.64:.4,yaw:intro?.65-game.intro*.13:game.yaw,fov:.97})
    return {camera,actors:celia?[{id:'hero',asset:'celia',position:[hero.x,hero.y,hero.z],
      rotation:[0,hero.heading,0],motion:{clip:reduce||!hero.moving?'idle':hero.running?'run':'walk',seconds:t}}]:[],
      nodes:[...this.environment,...actors.nodes],background:game.area.palette.sky,ambient:1.75,
      sun:{position:[6,9,5],intensity:2.6}}
  }
}
