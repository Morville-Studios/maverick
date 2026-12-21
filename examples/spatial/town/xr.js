import * as T from 'three'
import {attachXRInput} from '@morvillestudios/maverick-render3d/xr'

export function attachXR({renderer,rig,town,press,up,turn,hit,live}) {
  const menu=new T.Group(),previous=new T.Quaternion()
  rig.add(menu)
  const buttons=[]
  for(const [action,label,x] of [['left','↶ 30°',-.38],['exit','EXIT',0],['right','30° ↷',.38]]){
    const canvas=document.createElement('canvas')
    canvas.width=256;canvas.height=100
    const ctx=canvas.getContext('2d')
    ctx.fillStyle=action==='exit'?'#ac3421':'#153747';ctx.fillRect(0,0,256,100)
    ctx.fillStyle='#fff';ctx.font='bold 60px sans-serif';ctx.textAlign='center';ctx.fillText(label,128,72)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
    const m=new T.Mesh(new T.PlaneGeometry(.34,.14),new T.MeshBasicMaterial({map,depthTest:false}))
    m.position.set(x,1.15,-1.35);m.renderOrder=100;m.userData.action=action
    buttons.push(m);menu.add(m)
  }
  menu.visible=false
  const joint=new T.SphereGeometry(.012,8,6)
  const materials=[]
  for(let i=0;i<2;i++){
    const pointer=renderer.xr.getController(i),hand=renderer.xr.getHand(i)
    const color=i?0xffbd3a:0x3dedff
    const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1)]),
      new T.LineBasicMaterial({color}))
    pointer.line=line;pointer.add(line);rig.add(hand,pointer)
    materials.push(new T.MeshBasicMaterial({color}))
  }
  const input=attachXRInput(renderer.xr,{
    sources:live,press,up,turn,canSqueeze:pointer=>hit(pointer)==='ball',
    tracked(pointer,hand,source,index){
      if(source.hand){
        for(const bone of Object.values(hand.joints??{})){
          if(!bone.userData.marker){
            const marker=new T.Mesh(joint,materials[index])
            bone.userData.marker=marker;bone.add(marker)
          }
        }
      }
      hit(pointer)
    }
  })
  return {
    turning:false,
    update(){
      if(!menu.visible){menu.visible=true;town.targets.push(...buttons)}
      const camera=renderer.xr.getCamera()
      this.turning=previous.angleTo(camera.quaternion)>.012
      previous.copy(camera.quaternion)
      input.update()
    },
    reset(){
      input.dispose()
      menu.visible=false
      town.targets=town.targets.filter(m=>!buttons.includes(m))
    }
  }
}
