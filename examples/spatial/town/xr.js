import * as T from 'three'
import {attachXRInput} from '@morvillestudios/maverick/xr'

export function attachXR({renderer:{xr},rig,press,up,grab,release,cancel,turn,hit,live,menu,exit}) {
  const previous=new T.Quaternion()
  const joint=new T.SphereGeometry(.012,8,6)
  const materials=[]
  for(let i=0;i<2;i++){
    const pointer=xr.getController(i),hand=xr.getHand(i),grip=xr.getGrip?.(i)
    const color=i?0xffbd3a:0x3dedff
    const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-1)]),
      new T.LineBasicMaterial({color}))
    const dot=new T.Mesh(joint,new T.MeshBasicMaterial({color}))
    pointer.line=line;pointer.dot=dot;pointer.add(line,dot);rig.add(hand,pointer)
    materials.push(new T.MeshBasicMaterial({color}))
    if(grip)rig.add(grip)
    pointer.grip=grip
    const model=new T.Group()
    const handle=new T.Mesh(new T.CapsuleGeometry(.023,.092,6,12),materials[i])
    handle.rotation.x=-.56
    const ring=new T.Mesh(new T.TorusGeometry(.047,.006,6,24),materials[i])
    ring.position.set(0,.04,-.05)
    model.add(handle,ring)
    model.visible=false
    pointer.add(model)
    pointer.model=model
  }
  // Record the final release before ending the session. A forced up after
  // tracking loss must never confirm a menu request.
  let exitPointer
  const input=attachXRInput(xr,{
    sources:live,turn,grab,release,menu,canSqueeze:pointer=>hit(pointer)==='ball',
    press(pointer,kind){
      if(press(pointer,kind)==='exit')exitPointer??=pointer
    },
    cancel(pointer){
      if(exitPointer===pointer)exitPointer=undefined
      cancel?.(pointer)
    },
    up(pointer){
      up(pointer)
      if(exitPointer===pointer){
        exitPointer=undefined
        exit()
      }
    },
    tracked(pointer,hand,source,index){
      const anchor=pointer.grip?.visible?pointer.grip:pointer
      if(pointer.model.parent!==anchor)anchor.add(pointer.model)
      pointer.model.visible=!source.hand
      if(source.hand){
        pointer.tip=hand.joints?.['index-finger-tip']
        for(const bone of Object.values(hand.joints??{})){
          if(!bone.userData.marker){
            const marker=new T.Mesh(joint,materials[index])
            bone.userData.marker=marker;bone.add(marker)
          }
        }
      }else pointer.tip=null
      hit(pointer)
    }
  })
  return {
    setEnabled:input.setEnabled,
    turning:false,
    update(){
      const camera=xr.getCamera()
      this.turning=previous.angleTo(camera.quaternion)>.012
      previous.copy(camera.quaternion)
      input.update()
    },
    reset(){
      input.dispose()
      joint.dispose()
      for(const material of materials)material.dispose()
    }
  }
}
