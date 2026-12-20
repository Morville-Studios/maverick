import * as T from 'three'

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
  const controllers=[]
  for(let i=0;i<2;i++){
    const pointer=renderer.xr.getController(i),hand=renderer.xr.getHand(i)
    const color=i?0xffbd3a:0x3dedff
    const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1)]),
      new T.LineBasicMaterial({color}))
    pointer.line=line;pointer.add(line);rig.add(hand,pointer)
    const material=new T.MeshBasicMaterial({color})
    const held=new Set()
    function begin(kind){
      if(!live.has(pointer)||held.has(kind))return
      if(!held.size)press(pointer)
      held.add(kind)
    }
    function end(kind){
      if(held.delete(kind)&&!held.size)up(pointer)
    }
    function cancel(){
      if(held.size)up(pointer)
      held.clear()
    }
    pointer.addEventListener('connected',e=>live.set(pointer,e.data))
    pointer.addEventListener('disconnected',()=>{cancel();live.delete(pointer)})
    pointer.addEventListener('selectstart',()=>begin('select'))
    pointer.addEventListener('selectend',()=>end('select'))
    pointer.addEventListener('squeezestart',()=>{if(hit(pointer)==='ball')begin('squeeze')})
    pointer.addEventListener('squeezeend',()=>end('squeeze'))
    hand.addEventListener('pinchstart',()=>begin('pinch'))
    hand.addEventListener('pinchend',()=>end('pinch'))
    controllers.push({pointer,hand,material,cancel,latched:false})
  }
  function tracked(){
    for(const slot of controllers){
      const {pointer,hand,material}=slot,source=live.get(pointer)
      if(!source||!pointer.visible){slot.cancel();slot.latched=false;continue}
      if(source.hand){
        for(const bone of Object.values(hand.joints??{})){
          if(!bone.userData.marker){
            const marker=new T.Mesh(joint,material)
            bone.userData.marker=marker;bone.add(marker)
          }
        }
      }
      const axes=source.gamepad?.axes
      const x=axes?.[2]??axes?.[0]??0
      if(Math.abs(x)<.35)slot.latched=false
      if(!slot.latched&&Math.abs(x)>.75){turn(-Math.sign(x));slot.latched=true}
      hit(pointer)
    }
  }
  return {
    turning:false,
    update(){
      if(!menu.visible){menu.visible=true;town.targets.push(...buttons)}
      const camera=renderer.xr.getCamera()
      this.turning=previous.angleTo(camera.quaternion)>.012
      previous.copy(camera.quaternion)
      tracked()
    },
    reset(){
      for(const slot of controllers){slot.cancel();slot.latched=false}
      live.clear();menu.visible=false
      town.targets=town.targets.filter(m=>!buttons.includes(m))
    }
  }
}
