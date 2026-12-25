// Bundled with the actual demo frame functions by authored-018.mjs.
export async function* captures(inspect){
  const canvas=document.createElement('canvas')
  const viewport=createViewport(canvas,{studio:true})
  let children
  const bank=createCameraBank(viewport,scene=>{ children=scene.children })
  try{
    const assets={}
    for(const id of ['rowan','amara'])assets[id]=await viewport.loadGLB(id,await (await fetch('/'+id+'.glb')).arrayBuffer())
    const office=officeFixture(),cinema=cinemaFixture(assets.amara)
    for(const scene of ['office','cinema'])for(const width of [480,960]){
      const height=width*9/16
      viewport.resize(width,height,1)
      for(const distance of scene==='office'?[5,11,18]:[3,4.5,7]){
        const frame=scene==='office'?office(distance):cinema(84)
        const position=scene==='office'?frame.camera.position:[0,1.38,distance]
        const camera={...frame.camera,id:'main',position,rect:[0,0,1,1]}
        const id=bank.capture(frame,[camera],'id')
        const names={}
        for(const [key,label] of Object.entries(id.labels)){
          const child=children[Number(label.split('/')[0])]
          if(!child)continue
          if(label.includes('/CharacterScene/')){
            const actor=frame.actors.find(a=>a.position.every((v,i)=>Math.abs(v-child.position.getComponent(i))<1e-4))
            names[key]=(actor?.asset??'unknown')+'/'+label
          }else if(child.isMesh){
            names[key]=frame.nodes.find(n=>n.position?.every((v,i)=>Math.abs(v-child.position.getComponent(i))<1e-4))?.id
          }
        }
        if(inspect){
          yield {scene,distance,width,labels:names}
          continue
        }
        for(const look of ['realistic','cel','anime']){
          const panel={...camera,look}
          const pixels=bank.capture(frame,[panel])
          const clean=look==='anime'?bank.capture(frame,[{...panel,settings:{ink:0}}]):undefined
          const neutral=look==='realistic'?bank.capture(frame,[{...panel,settings:{}}]):undefined
          const transparent=look==='realistic'&&scene==='cinema'&&distance===4.5?
            bank.capture(frame,[{...panel,transparent:true,fov:1.45}]):undefined
          const disabled=look==='realistic'?bank.capture(frame,[{...panel,settings:{outline:0,ink:0}}]):undefined
          yield {scene,distance,width,height,look,id,names,pixels,clean,disabled,neutral,transparent}
        }
      }
    }
    if(inspect)return
    viewport.resize(480,270,1)
    for(let i=0;i<120;i++){
      const frame=cinema(12+i)
      const camera={...frame.camera,id:'pan',position:[(i-60)/65,1.38,4],rect:[0,0,1,1]}
      const pixels=bank.capture(frame,[{...camera,look:'anime'}])
      yield {scene:'pan',i,pixels}
    }
  }finally{bank.dispose();viewport.dispose()}
}
