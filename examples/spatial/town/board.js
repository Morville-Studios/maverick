import * as T from 'three'

// World-space placards use the same scene and lighting-independent text in VR and on desktop.
function sign(action,width,height){
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=Math.round(768*height/width)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map}))
  panel.userData.action=action
  let previous
  panel.label=text=>{
    if(text===previous)return
    previous=text
    const c=canvas.getContext('2d'),h=canvas.height
    c.fillStyle=action==='exit'?'#832c36':action==='board'?'#f5b747':'#123744'
    c.fillRect(0,0,768,h)
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=action==='board'?'#152332':'#f2fffd'
    c.font='bold '+Math.floor(h*.48)+'px sans-serif'
    c.fillText(text,384,h/2,720)
    map.needsUpdate=true
  }
  return panel
}

export function townBoard(root,rig){
  // Keep the whole sign beyond the desktop follow camera's orbit. Scale
  // the panel down for its shorter viewing distance from the first pad.
  const notice=sign('board',.84,.31)
  notice.position.set(-1.16,1.53,3.42)
  notice.rotation.y=.32
  const post=new T.Mesh(new T.BoxGeometry(.12,1.5,.12),new T.MeshStandardMaterial({color:0x733e22}))
  post.position.copy(notice.position).add(new T.Vector3(0,0,-.09).applyQuaternion(notice.quaternion))
  post.position.y=.75
  root.add(notice,post)
  const menu=new T.Group()
  menu.visible=false
  rig.add(menu)
  const rows=[
    ['weather','look'],['particles','fireworks'],['less','more'],['resetBall','quality'],['close','exit']
  ]
  const buttons=new Map()
  for(const [row,keys] of rows.entries())for(const [column,key] of keys.entries()){
    const panel=sign(key,.78,.155)
    panel.position.set(column?.405:-.405,.34-.17*row,0)
    buttons.set(key,panel);menu.add(panel)
  }
  const help=sign('help',1.59,.14)
  help.position.y=.52
  menu.add(help)
  return {menu,notice,post,buttons,
    show(yaw,pitch=0,height=1.52,x=0,z=0){
      menu.position.set(x-1.65*Math.sin(yaw),height+1.65*Math.tan(T.MathUtils.clamp(pitch,-.38,.38)),z-1.65*Math.cos(yaw))
      menu.rotation.y=yaw
      menu.visible=true
    },
    update(labels,score,vr,tracking){
      notice.label(tracking||'Town Hall  ·  '+score+' pts')
      if(!menu.visible)return
      for(const [key,panel] of buttons){
        panel.visible=key!=='exit'||vr
        panel.label(labels[key])
      }
      help.label(tracking||(vr?'Stick turns  ·  Grip grabs  ·  Trigger selects  ·  A/X menu':'Drag to look  ·  Hold and flick to throw  ·  M menu'))
    },
    dispose(){
      for(const mesh of [notice,post,help,...buttons.values()]){
        mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.dispose()
        mesh.removeFromParent()
      }
      menu.removeFromParent()
    }}
}
