export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {bakeCrowdPoses3D,interpolateCrowdPose3D}=await import('/dist/production.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const canvas=document.querySelector('canvas'),w=canvas.width=320,h=canvas.height=160
  const view=createViewport(canvas),bank=createCameraBank(view)
  const camera={kind:'perspective',position:[0,0,10],target:[0,0,0],fov:2*Math.atan(.5)}
  const panel={...camera,id:'main',rect:[0,0,1,1],lights:[]}
  const matrix=(angle,x,y)=>new Float32Array([Math.cos(angle),Math.sin(angle),0,0,-Math.sin(angle),Math.cos(angle),0,0,0,0,1,0,x,y,0,1])
  const part={positions:new Float32Array([-.26,-.22,0,.26,-.22,0,.26,.22,0,-.26,.22,0]),
    normals:new Float32Array([0,0,1,0,0,1,0,0,1,0,0,1]),uvs:new Float32Array(8),joints:new Uint16Array(16),
    weights:new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0]),indices:new Uint16Array([0,1,2,0,2,3])}
  const live={parts:[part],changed:[],palette:matrix(0,0,0),instances:[]}
  const frame={camera,nodes:[],live,ambient:1,background:0,sun:{position:[0,0,5],intensity:1}}
  const passes=['beauty','alpha','depth','normal','id','shadow','motion']
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  let comparisons=0,positionError=0,rotationError=0,motionError=0,edgeErrors=0
  try{
    for(const fps of [24,30,60]){
      const baked=bakeCrowdPoses3D(fps,fps,t=>matrix(t*2*Math.PI,t*.11,0))
      const models=Array.from({length:200},(_,i)=>matrix(0,i%20-9.5,4.5-Math.floor(i/20)))
      const set=(time,gpu)=>{
        live.bakedMotion=gpu?{clip:'turn',poses:baked}:undefined
        live.instances=models.map((model,j)=>{
          const t=time+j*.013
          const palette=interpolateCrowdPose3D(baked,t,fps)
          const cycle=t-Math.floor(t),s=cycle*fps
          const x=(Math.floor(s)+(Math.floor(s)===fps-1?1-fps:1)*(s-Math.floor(s)))*.11/fps
          positionError=Math.max(positionError,Math.abs(x-palette[12]))
          const delta=Math.atan2(palette[1],palette[0])-cycle*2*Math.PI
          rotationError=Math.max(rotationError,Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))*180/Math.PI)
          return {model,palette:gpu?palette:palette.slice()}
        })
      }
      for(let i=0;i<240;i++){
        if(i%3===0)await new Promise(done=>setTimeout(done,1))
        const t=(i<120?i:240-i)*.01337-.3
        const prior=t-.017
        const pair=[]
        for(const gpu of [false,true]){
          set(prior,gpu)
          const previous=bank.reference(frame,[panel])
          set(t,gpu)
          pair.push(passes.map(pass=>bank.capture(frame,[panel],pass,{previous}).rgba))
        }
        for(const [k,pass] of passes.entries()){
          const a=pair[0][k],b=pair[1][k]
          let different=0
          for(let j=0;j<a.length;j++)if(Math.abs(a[j]-b[j])>1){
            const x=(j>>2)%w,y=Math.floor(j/4/w)
            let edge=false
            for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(x+u>=0&&x+u<w&&y+v>=0&&y+v<h&&a[j+4*(u+v*w)]!==a[j])edge=true
            if(!edge)throw Error(pass+' interior mismatch '+[i,x,y,a[j],b[j]])
            different++
          }
          edgeErrors+=different
          if(pass==='id'||pass==='motion'){
            const ids=new Set()
            for(let j=0;j<200;j++){
              const offset=((Math.floor(j/20)*16+8)*w+j%20*16+8)*4
              if(pass==='id'){
                const id=65536*a[offset]+256*a[offset+1]+a[offset+2]
                assert(id&&a[offset]===b[offset]&&a[offset+1]===b[offset+1]&&a[offset+2]===b[offset+2],'ID mismatch '+[j,id])
                ids.add(id)
              }else motionError=Math.max(motionError,Math.abs(a[offset]-b[offset])*2*w/255)
            }
            if(pass==='id')assert(ids.size===200,'Visible IDs '+ids.size)
          }
          comparisons++
        }
        if(i%60===0)console.log('[actor-test] '+fps+' '+i)
      }
    }
    // Cast real shadows onto a separate receiver after comparing the full camera sequence.
    const shadows=[],last=live.bakedMotion
    for(const gpu of [false,true]){
      if(gpu)live.bakedMotion=last
      else live.bakedMotion=undefined
      const input={...frame,sun:{position:[2,1,5],intensity:1,shadows:true},
        nodes:[{id:'wall',shape:'box',position:[0,0,-.5],scale:[22,12,.05],castShadow:false}]}
      shadows.push(bank.capture(input,[panel],'shadow').rgba)
    }
    assert(shadows[0].every((v,i)=>v===shadows[1][i]),'Cast shadow disagreement')
    assert(positionError<=.001&&rotationError<=.5&&motionError<=1,'Pose errors '+[positionError,rotationError,motionError])
    return {comparisons,positionError,rotationError,motionError,edgeErrors}
  }finally{bank.dispose();view.dispose()}
}
