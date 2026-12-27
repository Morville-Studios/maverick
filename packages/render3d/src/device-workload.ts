import {deviceGrades,deviceMemoryBytes,type DeviceGrade,type DeviceResource} from './device-score.js'
import type {Frame3D,Node3D,Stats,Viewport3D} from './index.js'
import {ThrowableSphere3D,type ThrowableOptions3D} from './throwable.js'

const blockBytes=1024*1024
const palette=[0x55d9dd,0x7365df,0xffb963,0x3e91dd]
const floor:ThrowableOptions3D={
  radius:.11,restitution:.98,
  obstacles:[{position:[0,.32,-4],rotation:[0,0,0,1],geometry:{kind:'box',halfExtents:[2,.12,1]}}]
}

// A fixed view keeps motion local to the objects. An active headset still owns both eyes.
function scene(level:number):Frame3D {
  const count=12*2**level,columns=[4,6,8,12,16,24][level]
  const rows=count/columns,diameter=Math.min(2.4/rows,3.2/columns)*.86
  const nodes=Array.from({length:count},(_,i):Node3D=>({
    id:'probe'+i,shape:'sphere',color:palette[(i+Math.floor(i/columns))%palette.length],
    scale:[diameter,diameter,diameter],roughness:.28,metalness:.22,
    position:[((i%columns+.5)/columns-.5)*3.2,.3+(Math.floor(i/columns)+.5)/rows*2.4,-4]
  }))
  return {
    nodes,camera:{kind:'perspective',position:[0,1.5,0],target:[0,1.5,-4],fov:1},
    sun:{position:[2,4,2],intensity:2.4,shadows:level>=3,shadowSize:512},
    ambient:1.2,background:0x0d1b2a
  }
}

/** Version 1 device probes. The caller owns the dedicated viewport and frame clock. */
export class DeviceWorkload3D {
  private frame?:Frame3D
  private readonly bodies:ThrowableSphere3D[]=[]
  private readonly blocks:Uint8Array[]=[]
  private disposed=false
  private tick=0

  constructor(private readonly view:Viewport3D){}

  prepare(resource:DeviceResource,grade:DeviceGrade){
    if(this.disposed)throw Error('Device workload disposed')
    const level=deviceGrades.indexOf(grade)
    if(level<0||level>5||!['cpu','graphics','memory'].includes(resource))throw RangeError('Invalid device stage')
    this.frame=undefined
    this.bodies.length=0
    this.tick=0
    const count=resource==='memory'?deviceMemoryBytes(grade)/blockBytes:0
    if(!Number.isInteger(count)||count<0||count>32)throw RangeError('Invalid device probe size')
    // Retain previously touched blocks across ascending levels. Never double the allocation on promotion.
    if(count<this.blocks.length)this.blocks.length=count
    while(this.blocks.length<count)this.blocks.push(new Uint8Array(blockBytes))
    const frame=scene(resource==='graphics'?level:0)
    if(resource==='cpu'){
      // Independent collision trajectories. Only twelve are drawn to hold rendering cost steady.
      for(let i=0;i<32*2**level;i++){
        this.bodies.push(new ThrowableSphere3D([((i%12)-5.5)*.24, .85+(i*17%61)*.03,-4],floor))
      }
      for(const node of frame.nodes)node.scale=[.22,.22,.22]
    }
    this.frame=frame
  }

  update(){
    if(!this.frame)throw Error('Device workload not prepared')
    this.tick++
    for(const [i,body] of this.bodies.entries()){
      const point=body.advance(1/60)
      if(i<this.frame.nodes.length)this.frame.nodes[i].position=point
    }
    // Write once per 4 KiB page to exercise the working set, without claiming physical RAM size.
    for(const block of this.blocks){
      for(let i=0;i<blockBytes;i+=4096)block[i]++
    }
    if(this.frame.sun)this.frame.sun.position=[2*Math.cos(this.tick/90),4,2]
  }

  draw():Stats{
    if(!this.frame)throw Error('Device workload not prepared')
    return this.view.render(this.frame)
  }

  dispose(){
    this.disposed=true
    this.frame=undefined
    this.blocks.length=0
    this.bodies.length=0
  }
}
