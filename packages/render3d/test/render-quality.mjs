export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {ScreenQuality3D,FrameProfiler3D}=await import('/dist/production.js')
  const {surfaces}=await import('/dist/passes.js')
  const T=await import('three')
  const view=createViewport(document.querySelector('canvas')),r=surfaces.get(view)
  const meter=new FrameProfiler3D(view,300),assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const w=1920,h=1080,quality=new ScreenQuality3D(view,w,h)
  const temporal=new ScreenQuality3D(view,w,h)
  const read=(target,x=0,y=0,width=target.width,height=target.height)=>{
    const data=new Uint8Array(width*height*4)
    r.readRenderTargetPixels(target,x,y,width,height,data)
    return data
  }
  const texture=(width,height,value)=>{
    const tex=new T.DataTexture(new Uint8Array(width*height*4).fill(value),width,height)
    tex.needsUpdate=true
    return tex
  }
  const ao=new ScreenQuality3D(view,64,64),color=texture(64,64,255),depth=texture(64,64,180)
  const small=texture(1280,720,255)
  small.minFilter=small.magFilter=T.LinearFilter
  const camera=new T.Camera(),quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{rect:{value:new T.Vector4()}},depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 p;uniform vec4 rect;void main(){p=rect.xy+uv*rect.zw;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 p;
    void main(){
      float light=0.;
      for(int i=0;i<64;i++){
        float t=float(i)*.09;
        vec2 d=p-vec2(sin(t),cos(t))*.28-.5;
        light+=1./(1.+50.*dot(d,d));
      }
      gl_FragColor=vec4(vec3(light*.07),1.);
    }`
  }))
  quad.frustumCulled=false
  try{
    let aoError=0
    for(let i=0;i<4;i++){
      const mask=(x,y)=>[x<25,x<32&&y<32,x>=30&&x<=34,Math.hypot(x-32,y-32)<11][i]
      const d=depth.image.data
      for(let j=0;j<4096;j++)d[4*j]=mask(j%64,j>>6)?60:180
      depth.needsUpdate=true
      for(const radius of [3,6,10]){
        const pixels=read(ao.occlude(color,depth,radius))
        for(let y=10;y<54;y++)for(let x=10;x<54;x++){
          let hits=0
          if(!mask(x,y))for(let k=0;k<8;k++)
            if(mask(Math.round(x+radius*Math.cos(Math.PI*k/4)),Math.round(y+radius*Math.sin(Math.PI*k/4))))hits++
          const actual=pixels[(y*64+x)*4]
          if(!hits)assert(actual>=250,'Flat exposure')
          aoError=Math.max(aoError,Math.abs(actual-255*(1-.5*hits/8)))
        }
        assert(read(ao.occlude(color,depth,radius,0)).every(n=>n===255),'Disabled AO')
      }
    }
    assert(aoError<=5,'Occlusion error '+aoError)
    let raw=0,filtered=0,ghosts=0,previousRaw,previous,cutError=0
    for(let i=0;i<240;i++){
      const base=i<160?36:168,edge=420+Math.floor(i/3),jitter=i%2?20:-20
      const data=small.image.data
      // A static antialiased foreground edge, a panning background and a revealing white panel.
      for(let x=0;x<1280;x++){
        const v=x<300?base:x===300?base+32+jitter:x<400?base+64:x>=edge&&x<edge+100?255:base
        data.fill(v,4*x,4*x+3)
      }
      for(let row=1;row<720;row*=2)data.copyWithin(row*5120,0,Math.min(row,720-row)*5120)
      small.needsUpdate=true
      const a=read(quality.reconstruct(small,{weight:0}),0,500,w,1)
      if(i===0)quality.reset()
      const b=read(temporal.reconstruct(small,{cut:i===160}),0,500,w,1)
      if(i===160)cutError=Math.max(...a.map((v,k)=>Math.abs(v-b[k])))
      if(i>0&&i!==160){
        for(let x=448;x<454;x++){
          raw+=(a[4*x]-previousRaw[4*x])**2
          filtered+=(b[4*x]-previous[4*x])**2
        }
      }
      if(i>=2&&i%3===2)for(let x=620;x<edge*1.5-2;x++)if(Math.abs(b[4*x]-base)>3)ghosts++
      previous=b
      previousRaw=a
    }
    assert(cutError===0&&ghosts===0&&raw>0&&Math.sqrt(filtered/raw)<=.75,'Temporal '+[cutError,ghosts,raw,filtered])
    const shade=({x,y,width,height})=>{
      quad.material.uniforms.rect.value.set(x,y,width,height)
      r.render(quad,camera)
    }
    const original=read(quality.regions(shade,false))
    const detail=read(quality.regions(shade))
    let centerError=0
    for(let y=380;y<700;y++)for(let x=675;x<1245;x++){
      const k=(y*w+x)*4
      centerError=Math.max(centerError,Math.abs(original[k]-detail[k]))
    }
    assert(centerError<=2&&read(quality.regions(shade,false)).every((v,i)=>original[i]===v),'Center error '+centerError)
    for(let i=0;i<240;i++){
      meter.measure(i,()=>{quality.regions(shade,!!(i%2));return {status:'ready'}})
      await new Promise(ok=>setTimeout(ok,2))
    }
    const costs=[0,1].map(mode=>{
      const samples=meter.report().samples.filter(s=>s.revision%2===mode&&s.gpuMs!=null).map(s=>s.gpuMs).sort((a,b)=>a-b)
      assert(samples.length>=80,'Missing timers '+samples.length)
      return samples[Math.ceil(samples.length*.95)-1]
    })
    assert(costs[1]<=.85*costs[0],'Regional GPU cost '+costs)
    return {aoError,cutError,ghosts,shimmerRatio:Math.sqrt(filtered/raw),centerError,costs}
  }finally{
    for(const resource of [meter,quad.geometry,quad.material,small,depth,color,ao,quality,temporal,view])resource.dispose()
  }
}
