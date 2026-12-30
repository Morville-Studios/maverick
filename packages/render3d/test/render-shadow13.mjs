// Two independent lamps and a directional key project onto curved receivers.
// The central patches lie under a moving occluder but outside its camera silhouette.
export async function check(baseline=false){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const canvas=document.createElement('canvas'),view=createViewport(canvas,{studio:true})
  const bank=createCameraBank(view)
  const width=400,gl=canvas.getContext('webgl2')
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:.54}
  const panel={id:'main',...camera,rect:[0,0,1,1]}
  const reports=[]
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  try{
    view.resize(width,width,1)
    for(const sign of [-1,1]){
      const position=[2.5*sign,2,3]
      const receiver={id:'curved',shape:'sphere',color:0xcea883,roughness:.62}
      for(const kind of ['spot','point','sun']){
        const local=kind!=='sun'
        function draw({cast=true,receive=true,shadows=true,reach=0,normalBias=.003,step=0,far=false}={}){
          const hit=[step*.045,0,Math.sqrt(.25-(step*.045)**2)]
          const delta=position.map((n,i)=>n-(local?hit[i]:0))
          const distance=far?1.25:.335
          const point=hit.map((x,i)=>x+distance*delta[i]/Math.hypot(...delta))
          const blocker={id:'occluder',shape:'box',position:point,scale:[.14,.12,.04],
            color:0x342833,castShadow:cast,receiveShadow:false}
          const focus={center:[0,0,0],size:1.4,normalBias}
          if(reach)focus.casterReach=reach
          const frame={camera,ambient:.22,nodes:[{...receiver,receiveShadow:receive},blocker],
            sun:local?undefined:{position,intensity:3,shadows,shadowSize:2048,shadowFocus:focus}}
          const lights=local?[{kind,position,target:[0,0,.5],angle:.55,shadows,shadowSize:1024,
            intensity:40,distance:8}]:[]
          return bank.capture(frame,[{...panel,lights}]).rgba.slice()
        }
        // Capture uses top-left rows. Horizontal translation projected in camera pixels.
        function patch(a,b,step=0){
          const x=200+Math.round(width*.5*step*.045/((3-Math.sqrt(.25-(step*.045)**2))*Math.tan(.27)))
          let dark=0,changed=0
          for(let y=194;y<206;y++)for(let i=x-6;i<x+6;i++){
            const d=a[4*(y*width+i)]-b[4*(y*width+i)]
            if(d>15)dark++
            const k=4*(y*width+i)
            if(d||a[k+1]!==b[k+1]||a[k+2]!==b[k+2]||a[k+3]!==b[k+3])changed++
          }
          return {dark,changed}
        }
        const report={kind,sign,contact:[],removed:0,disabled:0}
        for(const step of [-1,0,1,0,-1]){
          const a=draw({step,cast:false}),b=draw({step})
          report.contact.push(patch(a,b,step).dark)
          report.removed+=patch(a,draw({step,cast:false}),step).changed
          report.disabled+=patch(draw({step,receive:false,cast:false}),draw({step,receive:false}),step).changed
        }
        if(!local){
          const clear=draw({far:true,cast:false})
          report.outside=patch(clear,draw({far:true})).dark
          report.extended=patch(clear,draw({far:true,reach:1.5})).dark
          report.biasSweep=[.001,.004].map(normalBias=>patch(clear,draw({far:true,reach:1.5,normalBias})).dark)
          report.restored=patch(clear,draw({far:true})).changed
        }
        if(!baseline){
          assert(report.contact.every(n=>n>=130)&&!report.removed&&!report.disabled,JSON.stringify(report))
          if(!local)assert(!report.outside&&report.extended>=130&&!report.restored&&
            report.biasSweep.every(n=>n>=130),JSON.stringify(report))
        }
        assert(gl.getError()===gl.NO_ERROR,'WebGL shadow error')
        reports.push(report)
      }
    }
    return reports
  }finally{bank.dispose();view.dispose()}
}
