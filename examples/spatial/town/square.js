import {batchScenery3D} from '@morvillestudios/maverick/production'
import * as T from 'three'
import {pads,home,basket,basketPost,rimRadius,maxPeople} from './model.js'

export function square(batch=false) {
  const scenery=[]
  const roofShape=new T.ConeGeometry(3.52,1.5,4),flagShape=new T.ConeGeometry(.23,.48,3)
  const root=new T.Group(), targets=[]
  const box=new T.BoxGeometry(), ball=new T.SphereGeometry(.5,24,16)
  const palette=new Map()
  function item(parent,geo,x,y,z,w,h,d,color) {
    if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.84}))
    const m=new T.Mesh(geo,palette.get(color))
    m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m)
    return m
  }
  const block=(p,...a)=>item(p,box,...a)
  const orb=(p,...a)=>item(p,ball,...a)
  const cylinder=new T.CylinderGeometry(.5,.5,1,32)
  const column=(...a)=>item(root,cylinder,...a)
  const dark=0x164052, cream=0xffedc5, teal=0x107d83, roof=0xc35d46
  const floor=block(root,0,-.1,0,38,.2,38,0xe0c9aa)
  floor.receiveShadow=true
  const ring=(x,z,r,w,c)=>{
    const mesh=item(root,new T.RingGeometry(r-w,r,64),x,.012,z,1,1,1,c)
    mesh.rotation.x=-Math.PI/2
    return mesh
  }
  for(const r of [1.5,3,5.9,6.3,7.4])ring(0,0,r,.08,0xba9479)
  for(let i=0;i<4;i++){
    const row=new T.Group()
    root.add(row);row.rotation.y=i*Math.PI/2
    for(let j=-2;j<=2;j++) {
      const x=j*4.7,h=5.1+((i+j+6)%3)*.85
      const wall=[0xf4b872,0xde806e,0x78bba8,0xf7dda4,0x80b5cf][(j+i+2)%5]
      block(row,x,h/2,-11,4.64,h,4,wall)
      block(row,x,h,-11,4.85,.25,4.5,cream)
      const cap=item(row,roofShape,x,h+.85,-11,1,1,1,roof)
      cap.rotation.y=Math.PI/4
      block(row,x,1.18,-8.96,1.45,2.36,.16,dark)
      for(const dx of [-1.15,1.15]) {
        block(row,x+dx,h-1.6,-8.98,1.18,1.76,.14,cream)
        block(row,x+dx,h-1.6,-8.88,.94,1.54,.12,dark)
        block(row,x+dx,h-1.6,-8.79,.065,1.54,.08,cream)
        block(row,x+dx,h-2.5,-8.85,1.45,.15,.52,cream)
      }
      for(let k=-3;k<=3;k++)block(row,x+k*.55,2.65,-8.55,.56,.14,1.35,k%2?cream:(i%2?teal:roof)).rotation.x=.34
    }
    for(const x of [-5,5]){
      block(row,x,1,-6.35,.25,2,.25,0x865439)
      orb(row,x,2.5,-6.35,2.4,3,2.4,0x418868)
      orb(row,x+.54,3.22,-6.28,1.65,1.85,1.64,0x76ae54)
      block(row,x,.27,-6.35,1.35,.54,1.35,roof)
    }
    for(let j=-8;j<=8;j++){
      const y=4.55+j*j*.018
      const flag=item(row,flagShape,j*.76,y,-4.8,1,1,1,[teal,roof,0xffbc27,cream][(j+8)%4])
      flag.rotation.z=Math.PI
      block(row,j*.76,y+.25,-4.8,.82,.026,.026,dark).rotation.z=j*.046
    }
    if(batch)scenery.push(batchScenery3D(row))
  }
  column(0,.27,0,2.25,.54,2.25,cream)
  column(0,.52,0,2,.03,2,0x29bcc5)
  column(0,.94,0,.34,.84,.34,cream)
  column(0,1.32,0,1.12,.15,1.12,cream)
  orb(root,0,1.63,0,.42,.52,.42,0x27b6c3)
  const prop=orb(root,...home,.38,.38,.38,0xffb200)
  prop.userData.action='ball';targets.push(prop)
  column(home[0],.46,home[2],.52,.92,.52,teal)
  column(home[0],.915,home[2],.7,.07,.7,cream)
  pads.forEach(([x,z],i)=>{
    const rim=ring(x,z,.75,.15,0x016cb2)
    const inner=ring(x,z,.6,.07,0x00eaff)
    rim.userData.action=inner.userData.action='pad'+i
    const hit=column(x,.005,z,1.52,.01,1.52,0x98e6f3)
    hit.material=hit.material.clone()
    hit.userData.action='pad'+i;targets.push(hit)
  })
  const [bx,by,bz]=basket
  const post=block(root,...basketPost,.14,2*basketPost[1],.14,teal)
  const backboard=block(root,bx,by+.34,bz-.5,1.64,1.1,.09,cream)
  block(root,bx,by+.34,bz-.45,.75,.56,.02,roof)
  block(root,bx,by+.34,bz-.43,.67,.48,.02,cream)
  const rim=item(root,new T.TorusGeometry(rimRadius,.032,10,48),bx,by,bz,1,1,1,0xff5111)
  rim.rotation.x=Math.PI/2
  // The painted rectangles sit on the board and need no extra shadow draws.
  const basketCasters=[post,backboard,rim]
  const people=Array.from({length:maxPeople},(_,i)=>{
    const hit=new T.Object3D()
    const shadow=column(0,.025,0,.86,.008,.46,0xb59e88)
    shadow.material=shadow.material.clone()
    return {hit,shadow}
  })
  return {root,prop,people,targets,basketCasters,releaseScenery:()=>scenery.forEach(group=>group.dispose())}
}
