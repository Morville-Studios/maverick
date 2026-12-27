// A rigid GLB at each wrist supplies an independent rendered reference frame.
export async function check(rigid){
  const T=await import('three')
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const {transformSpace3D}=await import('/dist/production.js')
  const ok=(value,message)=>{if(!value)throw Error(message)}
  const delta=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])))
  const camera={kind:'perspective',position:[0,1,6],target:[0,1,0],fov:.85}
  const views=[-1,1].map((x,i)=>({...camera,id:'panel'+i,position:[x,1,6],rect:[i*.5,0,.5,1]}))
  const props=['l','r'].map((side,i)=>({
    node:'grip'+side,actor:'host',joint:'hand_'+side,space:'joint',
    offset:[i?.14:-.12,.03,.07],pivot:[i?.32:-.45,.2,-.08]
  }))
  const mug={node:'mug',actor:'host',joint:'hand_l',offset:[-.1,.1,0]}
  const bindings=[...props,mug]
  const results={maxMatrix:0,maxAnchor:0,maxMarker:0,maxReference:0,passes:0,controls:0}
  for(let cycle=0;cycle<2;cycle++){
    const viewport=createViewport(document.createElement('canvas'))
    viewport.resize(800,400)
    let scene,marker
    const bank=createCameraBank(viewport,world=>{
      scene=world
      if(marker&&!marker.parent)scene.add(marker)
    })
    const snapshots=new Map()
    try{
      await viewport.loadGLB('host',await (await fetch('/rowan.glb')).arrayBuffer())
      await viewport.loadGLB('rigid',Uint8Array.from(atob(rigid),c=>c.charCodeAt(0)).buffer)
      let previous
      for(const t of [0,.43,.86,.43,0]){
        const nodes=[{id:'mug',shape:'box',rotation:[0,.46,0],scale:[.11,.25,.16]}]
        const actors=[{id:'host',asset:'host',rotation:[0,t,0],scale:1+t*.33,
          motion:{clip:'walk',seconds:t},jointOffsets:{hand_l:[t,-t*.4,.2],hand_r:[-.4,t,.3]}}]
        for(const [i,b] of props.entries()){
          const rotation=[.23,i?-.5:.32,-.17],s=i?.16:.22
          actors.push({id:'control'+i,asset:'rigid',attachedTo:{actor:b.actor,joint:b.joint},position:b.offset,rotation,scale:s})
          nodes.push({id:b.node,shape:'group',rotation,scale:[s,s,s]},
            {id:'blade'+i,parent:b.node,shape:'box',position:i?[.8,.3,.1]:[-.6,.5,.2],scale:i?[1.7,.23,.19]:[.6,.31,1.1]})
        }
        const frame={camera,nodes,actors}
        const options={attachments:bindings}
        bank.render(frame,views,options)
        const root=id=>scene.children.find(o=>o.userData.frameNodeId===id)
        const seen=new Set()
        for(const b of props)root(b.node).children[0].onBeforeRender=(_renderer,_scene,lens)=>{
          seen.add(b.node+':'+Math.sign(lens.position.x))
        }
        const reference=bank.reference(frame,views,options)
        for(const b of props){
          const mesh=root(b.node).children[0]
          const vertex=mesh.getVertexPosition(0,new T.Vector3()).applyMatrix4(mesh.matrixWorld)
          for(const view of views){
            const saved=reference.get(view.id).meshes.get(mesh.uuid).points
            results.maxReference=Math.max(results.maxReference,vertex.distanceTo(new T.Vector3().fromArray(saved)))
          }
        }
        for(const pass of ['beauty','depth','normal','id','alpha','shadow','motion']){
          seen.clear()
          bank.capture(frame,views,pass,{...options,previous:previous??reference})
          // Motion rasterizes the reference vertices on its own temporary meshes.
          if(pass!=='motion')ok(seen.size===4,'Missing prop or panel on '+pass+' '+[...seen])
          for(const [i,b] of props.entries()){
            const actual=root(b.node).matrixWorld.clone().multiply(new T.Matrix4().makeTranslation(...b.pivot))
            const control=scene.children.find(o=>o.userData.actorId==='control'+i).matrixWorld
            results.maxMatrix=Math.max(results.maxMatrix,delta(actual.elements,control.elements))
            results.maxAnchor=Math.max(results.maxAnchor,new T.Vector3().setFromMatrixPosition(actual)
              .distanceTo(new T.Vector3().setFromMatrixPosition(control)))
            const key=t+'/'+i
            if(snapshots.has(key))ok(delta(actual.elements,snapshots.get(key))<1e-9,'Seek drift')
            snapshots.set(key,actual.toArray())
            results.controls+=2
          }
          const cup=root('mug')
          ok(delta(cup.rotation.toArray().slice(0,3),[0,.46,0])<1e-9,'World orientation')
          ok(delta(cup.position.toArray(),viewport.joints('host').hand_l.map((v,i)=>v+mug.offset[i]))<1e-9,'Legacy offset')
          results.passes++
        }
        previous=reference
        bank.render(frame,views)
        ok(root('gripl').matrixAutoUpdate&&root('gripl').matrixWorld.elements[12]===0,'Stale binding')
      }
      const local=[.21,-.18,.11],position=[.2,1,.3],rotation=[.53,-.6,.71],scale=[-.73,1.24,1.6]
      const space=transformSpace3D({position,rotation,scale})
      marker=new T.Group()
      marker.position.fromArray(position)
      marker.rotation.set(...rotation)
      marker.scale.fromArray(scale)
      const dot=new T.Mesh(new T.SphereGeometry(.08,32,20),new T.MeshBasicMaterial({color:0xffffff}))
      marker.add(dot)
      dot.position.fromArray(local)
      const frame={camera,nodes:[],background:0}
      const points=[]
      bank.inspect(frame,views,q=>points.push(q.project(space.point(local))))
      const {width,height,rgba}=bank.capture(frame,views,'beauty')
      for(const [i,p] of points.entries()){
        let sx=0,sy=0,count=0
        for(let y=0;y<height;y++)for(let x=i*width/2;x<(i+1)*width/2;x++){
          if(rgba[(y*width+x)*4]>128){sx+=x+.5;sy+=y+.5;count++}
        }
        ok(count>0,'Missing mirrored marker')
        results.maxMarker=Math.max(results.maxMarker,Math.hypot(sx/count-p.x,sy/count-p.y))
      }
      ok(points.length===2&&delta(space.inversePoint(dot.getWorldPosition(new T.Vector3()).toArray()),local)<1e-9,'Marker round trip')
      marker.removeFromParent()
      dot.geometry.dispose()
      dot.material.dispose()
    }finally{
      bank.dispose()
      viewport.dispose()
    }
  }
  ok(results.maxMatrix<1e-6&&results.maxAnchor<1e-6&&results.maxReference<1e-6&&results.maxMarker<=1,JSON.stringify(results))
  return results
}
