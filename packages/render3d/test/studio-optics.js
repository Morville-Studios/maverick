import {createViewport} from '/dist/index.js'
import * as api from '/dist/cinematic/index.js'
import * as T from 'three'

const check=(value,label)=>{if(!value)throw Error(label)}
const match=(a,b)=>a.every((v,i)=>b[i]===v)
const sample=(image,x,y)=>Array.from(image.slice(4*(x+y*256),4*(x+y*256)+3))
export function verifyStudio({baseline=false}={}){
  const canvas=document.createElement('canvas'),view=createViewport(canvas)
  view.resize(256,128,1)
  const camera={kind:'perspective',position:[0,0,2],target:[0,0,0],fov:2*Math.atan(.5)}
  const frame={camera,nodes:[],ambient:Math.PI}
  const panel={...camera,id:'studio',rect:[0,0,1,1]}
  const scene=new T.Group(),plane=new T.PlaneGeometry(2,2)
  function card(name,x,z,color,lit=false){
    const m=lit?new T.MeshStandardMaterial({color}):new T.MeshBasicMaterial({color})
    m.name=name
    const card=new T.Mesh(plane,m)
    card.position.set(x,0,z)
    scene.add(card)
    return card
  }
  const gray=card('card',-1,0,0x808080),skin=card('skin',1,0,0xb78365)
  const bank=api.createCameraBank(view,world=>{world.add(scene);return ()=>scene.removeFromParent()})
  const render=(settings={},extra={})=>bank.capture(frame,[{...panel,settings,...extra}]).rgba
  const lut=api.parseCube('LUT_3D_SIZE 2\n'+Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,i>>2].join(' ')).join('\n'))
  try{
    const neutral=render(),warm=render({temperature:.52}),cool=render({temperature:-.52})
    check(match(neutral,render({temperature:6500})),'neutral temperature')
    const swatches=image=>[sample(image,64,64),sample(image,192,64)]
    const stats={neutral:swatches(neutral),legacy:swatches(warm),legacyCool:swatches(cool)}
    if(!baseline)for(const grade of [undefined,lut]){
      const corrected=value=>swatches(render({temperature:api.temperatureFromWarmth(value)},{lut:grade}))
      const red=corrected(.52),blue=corrected(-.52)
      for(let i=0;i<2;i++){
        check(red[i][0]>stats.neutral[i][0] && blue[i][0]<stats.neutral[i][0],'red response')
        check(red[i][2]<stats.neutral[i][2] && blue[i][2]>stats.neutral[i][2],'blue response')
      }
      stats[grade?'grade':'corrected']={red,blue}
    }
    gray.visible=skin.visible=false
    const front=card('frames',-1,0,0xeeeeee)
    const wall=card('wall',0,-2,0x241310)
    wall.scale.set(4,2,1)
    const glasses=card('lens',1,.1,0x818181)
    glasses.material.transparent=true
    glasses.material.opacity=.25
    glasses.material.depthWrite=false
    const optical={focus:2.15,aperture:.85,focalLength:45}
    stats.edges=[]
    for(const [focus,aperture] of [[2.55,2.75],[2.12,2.1],[2.15,.85],[2.15,0]]){
      const image=render({...optical,focus,aperture})
      stats.edges.push([sample(image,127,64)[0],sample(image,128,64)[0]])
    }
    if(!baseline){
      const original=render(optical)
      const guarded=render({...optical,depthAwareFocus:true})
      check(match(original,render({...optical,depthAwareFocus:false})),'default after focus switch')
      check(match(guarded,render({...optical,depthAwareFocus:true})),'repeat guarded focus')
      stats.guarded=[sample(guarded,127,64)[0],sample(guarded,128,64)[0]]
      check(stats.guarded[0]>stats.edges[2][0]&&stats.guarded[1]<=stats.edges[2][1],'focus preserves foreground '+stats.guarded)
      const guide=render({focus:2,focusGuide:.1})
      check(sample(guide,64,64)[1]>sample(guide,64,64)[0],'in focus')
      check(sample(guide,192,64)[2]>sample(guide,192,64)[0],'through glass')
      glasses.material.depthWrite=true;glasses.material.transparent=false
      const opaque=render({focus:2,focusGuide:.01})
      check(sample(opaque,192,64)[0]>sample(opaque,192,64)[2],'opaque foreground')
      glasses.visible=false
      const open=render({focus:2,focusGuide:.1})
      check(sample(open,192,64)[2]>sample(open,192,64)[0],'background')
    }
    if(baseline)return stats
    front.visible=wall.visible=false
    const hair=card('hair',-1,0,0x47352a,true),armor=card('metal',1,0,0x878787,true)
    const lamp={kind:'point',position:[-1,0,1],color:0xffffff,intensity:15}
    const lights=[lamp]
    const direct=render({detail:true},{lights})
    const override=render({detail:true},{lights,surfaces:{hair:{detail:false}}})
    const plain=render({detail:false},{lights})
    check(match(sample(override,64,64),sample(plain,64,64)),'detail opt-out')
    check(match(sample(override,192,64),sample(direct,192,64)),'untouched metal')
    const softened=render({detail:true},{lights,surfaces:{hair:{roughness:.91,specularIntensity:0,sheen:0,anisotropy:0}}})
    stats.highlight=[direct,softened].map(i=>sample(i,64,64))
    check(stats.highlight[0][0]>stats.highlight[1][0],'hair specular')
    check(match(render({detail:true},{lights}),direct),'no material state leak')
    const rig={key:3.4,window:1.65}
    check(match(render(rig,{lights}),render({}, {lights})),'preserve explicit light list')
    const combined=render(rig,{lights,lightMode:'append'})
    check(!match(combined,render(rig))&&!match(combined,render(rig,{lights})),'studio plus practicals')
    const moved=render(rig,{lights:[{...lamp,position:[1,0,1]}],lightMode:'append'})
    check(!match(combined,moved),'moving practical light')
    hair.visible=armor.visible=false
    gray.visible=skin.visible=true
    const style={brush:1,brushSpace:'surface',ink:0}
    const painted=render(style,{look:'anime'})
    const movedPaint=render(style,{look:'anime',position:[.25,0,2],target:[.25,0,0]})
    let changed=0,min=255,max=0
    for(let y=4;y<124;y++)for(let x=20;x<120;x++){
      const a=sample(painted,x,y)[0],b=sample(movedPaint,x-16,y)[0]
      if(Math.abs(a-b)>1)changed++
      min=Math.min(min,a);max=Math.max(max,a)
    }
    stats.brush={changed,min,max}
    check(max-min>4&&changed<60,'brush drift '+JSON.stringify(stats.brush))
    const inked=render(style,{look:'anime',surfaces:{skin:{ink:1,inkWidth:3}}})
    check(!match(inked,painted),'material ink')
    check(match(painted,render(style,{look:'anime'})),'repeated frame')
    check(match(neutral,render()),'original look restored')
    return stats
  }finally{
    bank.dispose();view.dispose();plane.dispose();lut.dispose()
    for(const mesh of scene.children)mesh.material.dispose()
  }
}
