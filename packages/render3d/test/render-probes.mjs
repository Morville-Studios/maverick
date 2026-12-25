export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const canvas=document.querySelector('canvas'),n=canvas.width=canvas.height=256
  const view=createViewport(canvas),gl=canvas.getContext('webgl2')
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const matrix=(x=0,y=0,z=0)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1])
  const palette=matrix()
  const parts=[{positions:new Float32Array([-.3,-.3,0,.3,-.3,0,.3,.3,0,-.3,.3,0]),
    normals:new Float32Array([0,0,-1,0,0,-1,0,0,-1,0,0,-1]),uvs:new Float32Array(8),joints:new Uint16Array(16),
    weights:new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0]),indices:new Uint16Array([0,1,2,0,2,3]),
    color:[1,0,0]}]
  const camera={kind:'orthographic',height:.4,position:[0,0,1],target:[0,0,0]}
  const nodes=Array.from({length:4},(_,i)=>({shape:'sphere',id:'r'+i,position:[i%2?.09:-.09,i>1?.09:-.09,i*.01],
    scale:[.19,.19,.19],roughness:.05,color:0}))
  const probes=nodes.map(r=>({position:r.position,receivers:[r.id],size:64,intensity:1}))
  const live={parts,palette,changed:[],instances:[]}
  const frame={camera,ambient:2,nodes,live,background:0}
  const draw=()=>{
    const stats=view.render(frame),p=new Uint8Array(n*n*4)
    gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,p)
    assert(!gl.getError(),'GL error')
    return {p,stats}
  }
  const centroid=(p,x,y,r)=>{
    let s=0,m=0,b=0
    for(let j=y-r;j<y+r;j++)for(let i=x-r;i<x+r;i++){
      const v=p[4*(j*n+i)]
      s+=v;m+=i*v;b+=(i*i)*v
    }
    assert(s>0,'Missing reflected guest')
    return [m/s,Math.sqrt(b/s-(m/s)**2)]
  }
  let centroidError=0,rgbError=0
  try{
    const baseline=draw().stats.textures
    frame.reflectionProbes=probes
    const empty=draw()
    assert(!empty.p.some((v,i)=>i%4!==3&&v),'Self reflection')
    for(let t=0;t<120;t++){
      const x=t<60?.35*Math.sin(t/10):-.6
      camera.position[0]=camera.target[0]=.01*Math.sin(t/12)
      const selected=t%20
      const guest={model:matrix(x,0,1.6),palette}
      live.instances=Array.from({length:20},(_,i)=>i===selected?guest:{model:matrix(.8,.3,1.2),palette})
      for(const probe of probes)probe.contributors={instances:[{group:0,indices:[selected]}]}
      const actual=draw().p
      live.instances=[guest]
      for(const probe of probes)probe.contributors={liveGroups:[0]}
      const ref=draw().p
      for(let i=0;i<actual.length;i++)rgbError=Math.max(rgbError,Math.abs(actual[i]-ref[i]))
      for(const [i,r] of nodes.entries()){
        const u=i%2?185:71,v=i>1?185:71
        centroidError=Math.max(centroidError,Math.abs(centroid(actual,u,v,47)[0]-centroid(ref,u,v,47)[0]))
      }
    }
    assert(centroidError<=2&&rgbError===0,'Probe comparison '+[centroidError,rgbError])
    const textures=draw().stats.textures
    delete frame.reflectionProbes
    const after=draw().stats.textures
    assert(textures-after>=4,'Targets retained '+[baseline,textures,after])
    camera.height=.24
    nodes.length=1
    nodes[0].position=[0,0,0]
    const probe={position:[0,0,0],receivers:['r0'],size:128,intensity:1,blur:true}
    const spreads=[0,0,0]
    for(let t=0;t<120;t++){
      camera.position[0]=camera.target[0]=.01*Math.sin(t/12)
      const guest={model:matrix(t<60?.1:-.1,0,1.6),palette}
      for(const [i,roughness] of [.02,.35,.72].entries()){
        frame.reflectionProbes=[{...probe,contributors:{instances:[{group:0,indices:[0]}]}}]
        nodes[0].roughness=roughness
        live.instances=[guest,{model:matrix(.45,.4,1.4),palette}]
        const a=draw().p
        live.instances=[guest]
        frame.reflectionProbes=[{...probe,contributors:{liveGroups:[0]}}]
        const b=draw().p
        for(let k=0;k<a.length;k++)rgbError=Math.max(rgbError,Math.abs(a[k]-b[k]))
        spreads[i]+=centroid(a,128,128,90)[1]/120
      }
    }
    assert(rgbError<=5&&spreads[0]<spreads[1]&&spreads[1]<spreads[2],'Blur '+[rgbError,...spreads])
    return {centroidError,rgbError,textures,after,spreads}
  }finally{view.dispose()}
}
