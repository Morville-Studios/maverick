export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank,cameraTrack3D}=await import('/dist/cinematic/index.js')
  const viewport=createViewport(document.createElement('canvas'),{studio:true})
  const bank=createCameraBank(viewport)
  const ok=(test,message)=>{if(!test)throw Error(message)}
  const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i])
  const camera={kind:'perspective',position:[0,0,5],target:[0,0,0],fov:.85}
  const frame=t=>({camera,nodes:[{id:'cube',shape:'box',position:[t/10,0,0],color:0xff5588}]})
  const panels=t=>['horizontal','vertical'].map((fit,i)=>({...camera,id:fit,
    position:[t/10,0,5],target:[t/10,0,0],rect:[i*.5,i*.25,.5,.75],
    settings:{fit,roll:7,shift:.06,rise:.04,focalLength:34+t,sensorWidth:36,sensorHeight:20,squeeze:1.5}}))
  const report={panels:0,frames:0,joints:0}
  try{
    for(const [w,h,dpr] of [[480,270,1],[360,240,2]]){
      viewport.resize(w,h,dpr)
      for(const t of [0,1,2]){
        const state=frame(t),views=panels(t),probes=[]
        bank.inspect(state,views,q=>{
          const center=[t/10,0,0],projected=q.project(center)
          const {x,y,depth,inside}=projected
          ok(inside&&Math.abs(depth-5)<1e-8,'depth')
          const {origin,direction}=q.ray(x,y)
          ok(origin.every((v,i)=>Math.abs(v+5*direction[i]-center[i])<1e-6),'ray')
          ok(q.occluder(center)?.id==='cube'&&!q.occluder([t/10,0,2]),'occlusion')
          ok(!q.project([0,0,8])&&!q.project([20,0,0]).inside,'clip')
          probes.push({q,x,y,box:q.bounds('cube')})
        })
        const {width,rgba}=bank.capture(state,views,'id')
        const key=(x,y)=>{const i=(y*width+x)*4;return rgba[i]*65536+rgba[i+1]*256+rgba[i+2]}
        // A thin symmetric mark isolates projection from conservative 3D bounds.
        const mark=bank.capture({...state,nodes:[{...state.nodes[0],scale:[.15,.15,.001]}]},views,'id')
        for(const {q,x,y,box} of probes){
          let sx=0,sy=0,count=0
          for(let j=q.top;j<q.top+q.height;j++)for(let i=q.left;i<q.left+q.width;i++){
            const k=(j*width+i)*4
            if(mark.rgba[k]||mark.rgba[k+1]||mark.rgba[k+2]){sx+=i+.5;sy+=j+.5;count++}
          }
          const error=Math.hypot(x-sx/count,y-sy/count)
          ok(count&&error<=1,'Rendered mark error '+error)
          report.markPixels=Math.max(report.markPixels??0,error)
          let expired=false
          try{q.project(camera.target)}catch{expired=true}
          ok(expired,'query escaped')
          const id=key(Math.floor(x),Math.floor(y))
          ok(id&&box&&!box.clipped,'projected object')
          let l=Infinity,r=-Infinity,b=-Infinity,a=Infinity
          for(let j=q.top;j<q.top+q.height;j++)for(let i=q.left;i<q.left+q.width;i++)if(key(i,j)===id){
            l=Math.min(l,i);r=Math.max(r,i+1);a=Math.min(a,j);b=Math.max(b,j+1)
          }
          const delta=Math.max(Math.abs(l-box.left),Math.abs(a-box.top),Math.abs(r-l-box.width),Math.abs(b-a-box.height))
          ok(delta<2,'ID mismatch '+JSON.stringify({l,r,a,b,box}))
          report.worstPixelError=Math.max(report.worstPixelError??0,delta)
          report.panels++
        }
      }
    }
    viewport.resize(360,220)
    bank.inspect({...frame(0),nodes:[{id:'big',shape:'box',scale:[20,20,1]},{id:'far',shape:'box',position:[30,0,0]}]},panels(0),q=>{
      const box=q.bounds('big')
      ok(box.clipped&&Math.abs(box.width-q.width)<.01&&q.bounds('far')===null,'partial bounds')
    })
    const track=cameraTrack3D(panels(0)[0],[{at:0,lens:26,truck:-.2},{at:1,lens:52,truck:.2}])
    for(const t of [0,.5,1,.5]){
      const panel=track(t)
      bank.inspect(frame(t),[{...panel,settings:{...panel.settings,distortion:.2}}],q=>{
        const p=q.project([0,0,0])
        const {origin,direction}=q.ray(p.x,p.y)
        ok(p.inside&&origin.every((x,i)=>Math.abs(x+Math.hypot(...origin)*direction[i])<1e-6),'lens round trip')
      })
    }
    const expected=[]
    const capture=t=>{
      const previous=bank.reference(frame(t-1),panels(t-1))
      const state=frame(t),views=panels(t)
      return ['beauty','motion'].map(pass=>bank.capture(state,views,pass,{previous}).rgba)
    }
    for(const t of [0,1,2,3])expected.push(capture(t))
    const history=bank.reference(frame(2),panels(2))
    bank.resetHistory(history,'vertical')
    ok(history.size===1&&history.has('horizontal'),'camera cut')
    let refused=false
    try{bank.capture(frame(3),panels(3),'motion',{previous:history})}catch{refused=true}
    ok(refused,'missing reference was accepted')
    const abort=new AbortController()
    let interrupted=false,samples=0
    try{
      await bank.expose({frame:2,rate:{numerator:24,denominator:1},count:4,signal:abort.signal},t=>{
        if(++samples===2)abort.abort()
        return {frame:frame(t),views:panels(t)}
      })
    }catch(e){interrupted=e.name==='AbortError'}
    ok(interrupted&&samples===2,'exposure interruption')
    bank.resetHistory(history)
    ok(!history.size,'all histories')
    for(const t of [3,2,1,0,2,0,3,1]){
      ok(capture(t).every((p,i)=>same(p,expected[t][i])),'seek '+t)
      report.frames++
    }
    const asset=await viewport.loadGLB('actor',await (await fetch('/rowan.glb')).arrayBuffer())
    const joint=asset.joints[0]
    for(const t of [0,.4,.2]){
      const state={camera,nodes:[],actors:[{id:'hero',asset:'actor',motion:{clip:'walk',seconds:t}}]}
      const views=panels(t).map(p=>({...p,track:{actor:'hero',joint,boom:[0,0,3]},settings:{...p.settings,shift:0,rise:0}}))
      bank.inspect(state,views,q=>{
        const point=q.joint('hero',joint)
        ok(point.inside&&Math.abs(point.x-q.left-q.width/2)<.001&&Math.abs(point.y-q.top-q.height/2)<.001,'tracking')
        report.joints++
      })
    }
    const {evaluatePose3D,nearestAnimatedContact3D}=await import('/dist/production.js')
    const mesh=asset.meshes.findIndex(m=>m.skinned)
    const skinAt=seconds=>{
      viewport.render({camera,nodes:[],actors:[{id:'probe',asset:'actor',motion:{clip:'walk',seconds}}]})
      return viewport.readGeometry('probe',mesh)
    }
    const skin=skinAt(.35)
    ok(skin.indices?.length===asset.meshes[mesh].triangles*3,'Missing skin topology')
    const start=skin.indices[0]*3
    const point=Array.from(skin.positions.slice(start,start+3))
    const query=t=>nearestAnimatedContact3D([{id:'body',sample:skinAt}],point,t,.02)
    const hit=query(.35)
    ok(Math.abs(hit.penetration-.02)<1e-6,'Skin vertex contact')
    const moved=query(.8)
    ok(moved.gap>hit.gap+1e-6&&JSON.stringify(hit)===JSON.stringify(query(.35)),'Animated skin seek')
    report.skin={triangles:skin.indices.length/3,penetration:hit.penetration,movedGap:moved.gap}
    const sample=actor=>{
      viewport.render({camera,nodes:[],actors:[actor,{id:'other',asset:'actor',motion:{clip:'idle',seconds:.32}}]})
      return viewport.readPose(actor.id)
    }
    const make=t=>({id:'animated',asset:'actor',motion:{clip:'idle',seconds:t},blend:{clip:'walk',seconds:t/2,weight:.2},
      clipLayers:[{clip:'run',seconds:t,mask:{hand_r:.35},weight:.4}]})
    const parent='upper_arm_l',middle='forearm_l',end='hand_l'
    const ref=sample(make(0))
    const pos=(p,name)=>Array.from(p.worldMatrices.slice(p.joints.indexOf(name)*16+12,p.joints.indexOf(name)*16+15))
    const shoulder=pos(ref,parent)
    const target=shoulder.map((v,i)=>v+[.08,-.28,.16][i])
    const constraint={id:'plant',base:parent,middle,end,target,pole:[0,0,-1],orientation:[0,0,0,1]}
    let maxPosition=0,maxAngle=0
    const snapshots=new Map()
    const other=viewport.readPose('other').worldMatrices
    for(const t of [0,.1,.2,.3,.2,0,.3,.1]){
      const source=make(t)
      const args={seconds:t,diagnostics:true,constraints:[constraint],layers:[
        {id:'turn',mode:'additive',offsets:{upper_arm_l:[.1,0,.05]},weight:.6},
        {id:'layer',mode:'override',offsets:{upper_arm_l:[0,.2,.05]},weight:.5,mask:{upper_arm_l:.7}}
      ],attachments:[{id:'prop',asset:'box',attachedTo:{actor:source.id,joint:end},position:[.02,0,0]}]}
      const {diagnostics:d,pose}=evaluatePose3D(asset,source,sample,args)
      const untraced=evaluatePose3D(asset,source,sample,{...args,diagnostics:false})
      ok(same(pose.worldMatrices,untraced.pose.worldMatrices),'diagnostics mutated pose')
      ok(same(other,viewport.readPose('other').worldMatrices),'actor clock leak')
      if(snapshots.has(t))ok(same(snapshots.get(t),pose.worldMatrices),'reverse pose')
      snapshots.set(t,pose.worldMatrices)
      const hand=pos(pose,end)
      const q=pose.worldRotations.subarray(4*pose.joints.indexOf(end),4*pose.joints.indexOf(end)+4)
      maxPosition=Math.max(maxPosition,Math.hypot(...hand.map((v,i)=>v-target[i])))
      maxAngle=Math.max(maxAngle,2*Math.asin(Math.hypot(q[0],q[1],q[2])))
      ok(d.overlaps.some(o=>o.channel===parent+'.quaternion'&&o.ids.includes('turn')&&o.ids.includes('plant')),'overlap')
      ok(d.writers.some(w=>w.id==='layer'&&w.effectiveWeight===.35)&&
         d.writers.some(w=>w.id==='accent/0/run'&&Math.abs(w.effectiveWeight-.14)<1e-8),'masked weights')
      const masked=d.writers.filter(w=>w.id==='accent/0/run'&&w.effectiveWeight>0)
      ok(masked.length&&masked.every(w=>w.channel.startsWith('hand_r.')),'Masked clip wrote outside the hand')
      ok(!same(d.before.worldMatrices,d.after.worldMatrices)&&
        Math.abs(d.attachments.prop[12]-hand[0]-.02)<1e-5,'attachment')
    }
    ok(maxPosition<1e-5&&maxAngle<1e-5,'IK '+maxPosition+' '+maxAngle)
    report.positionMetres=maxPosition
    report.angleRadians=maxAngle
    return report
  }finally{bank.dispose();viewport.dispose()}
}
