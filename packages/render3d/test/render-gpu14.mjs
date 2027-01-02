// Local WebGL2 qualification. The browser harness serializes this function,
// including the public example, into an isolated, installed-engine context.
export async function check(){
  const {createNative2D,screenTextRuns}=await import('@morvillestudios/maverick/render3d')
  const {FrameProfiler3D,screenProjection3D}=await import('@morvillestudios/maverick/production')
  const canvas=document.querySelector('canvas')
  const assert=(ok,message)=>{if(!ok)throw Error(message)}
  const neutral={glow:0,vignette:0,tint:'#fff'}
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  const contexts=new Set()
  const original=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(...args){
    const context=original.apply(this,args)
    if(context instanceof WebGL2RenderingContext)contexts.add(context)
    return context
  }
  let surface
  try{
    surface=createNative2D(canvas)
    const {view,draw}=surface
    const gl=canvas.getContext('webgl2')
    function pixel(x,y){
      const p=new Uint8Array(4)
      gl.readPixels(Math.floor(x*canvas.width),canvas.height-1-Math.floor(y*canvas.height),1,1,gl.RGBA,gl.UNSIGNED_BYTE,p)
      assert(!gl.getError(),'WebGL error at '+[x,y])
      return [...p]
    }
    function distance(a,b){return Math.max(...a.map((v,i)=>Math.abs(v-b[i])))}
    surface.resize(256,256,1)
    const report={}
    const clipped=clip=>{
      view.render2D({width:256,height:256,items:[{x:0,y:0,width:128,height:128,color:0xff0000,clip}]},0)
      return pixel(.25,.25)[0]
    }
    assert(clipped([180,180,10,10])===0,'fully clipped first sprite')
    assert(clipped([32,32,96,96])===255,'visible sprite after empty batch')
    assert(clipped([64,64,0,0])===0,'reused batch retained clipped sprite')
    // A plain sprite, circle and clipped polygon share a material. The third
    // quad grows the batch after the first two have already been encoded.
    const strip=[0,1,2].map(i=>({x:80*i,y:0,width:80,height:80,color:0xff0000}))
    const coverage=items=>{
      view.render2D({width:256,height:256,items},0)
      return [40,84,120,164,200].map(x=>pixel(x/256,40/256)[0])
    }
    const shaped=coverage([strip[0],{...strip[1],circle:[120,40,24,0]},
      {...strip[2],polygon:[180,20,220,20,220,60,180,60]}])
    assert(shaped.join(',')==='255,0,255,0,255','mixed coverage after growth '+shaped)
    assert(coverage(strip).every(red=>red===255),'stale shape clipping on plain sprites')
    const camera={kind:'perspective',position:[0,0,4],target:[0,0,0],fov:.8}
    const ortho={...camera,kind:'orthographic',height:3}
    const node={id:'panel',shape:'box',scale:[1.5,1.5,.01]}
    const screen={node:'panel',width:64,height:64,items:[{x:0,y:0,width:64,height:64,color:0x0066ff}]}
    function crop(eye,dpr){
      surface.resize(256,256,dpr)
      surface.draw3D({camera:eye,nodes:[node],screens:[screen],background:0,ambient:0})
      draw.save()
      draw.translate(128,128)
      draw.beginPath();draw.arc(0,0,48,0,Math.PI*2);draw.clip()
      draw.translate(0,-20)
      draw.beginPath();draw.rect(-24,-12,48,64);draw.clip()
      draw.fillStyle='#f30';draw.fillRect(-112,-112,224,224)
      draw.restore()
      surface.flush(neutral)
      assert(pixel(.5,.5)[0]>245&&pixel(.65,.5)[2]>245&&pixel(.5,.33)[2]>245,'world and nested HUD order')
      const center=screenProjection3D({camera:eye,width:256,height:256}).project([0,0,.005])
      const hit=view.pickScreen(center.x/256,center.y/256)
      assert(hit?.node==='panel'&&Math.abs(hit.x-32)<.1&&Math.abs(hit.y-32)<.1,'world panel pointer')
      const current=draw.snapshot({premultiplied:true})
      try{
        draw.fillStyle='#0f0';draw.fillRect(0,0,32,32)
        surface.flush(neutral)
        assert(view.pickScreen(.5,.5)?.node==='panel','HUD after snapshot lost world pointer')
        assert(pixel(.05,.05)[1]>245&&pixel(.65,.5)[2]>245,'HUD after snapshot lost world color')
      }finally{current.dispose()}
    }
    crop(camera,1);crop(ortho,2);crop(camera,1)
    const clip={x:80,y:80,width:96,height:96,shape:'ellipse'}
    const size={width:256,height:256}
    view.render2D({...size,items:[{...size,x:0,y:0,color:0xff3300,masks:[clip]}]})
    const sample=()=>[pixel(.5,.5),pixel(.65,.65),pixel(.5,.65),pixel(.35,.5)]
    const ellipseReference=sample()
    draw.clear()
    draw.fillStyle='#000';draw.fillRect(0,0,256,256)
    draw.save()
    draw.beginPath();draw.arc(128,128,48,0,Math.PI*2);draw.clip()
    draw.fillStyle='#f30';draw.fillRect(0,0,256,256)
    draw.restore()
    surface.flush(neutral)
    report.circleError=Math.max(...sample().map((v,i)=>distance(v,ellipseReference[i])))
    assert(report.circleError<=1&&ellipseReference[0][0]>245&&ellipseReference[1][0]<5,'circle coverage mismatch')
    draw.clear()
    draw.fillStyle='#000';draw.fillRect(0,0,256,256)
    draw.save()
    draw.beginPath();draw.ellipse(128,128,40,88,Math.PI/2,0,Math.PI*2);draw.clip()
    draw.beginPath();draw.moveTo(0,0);draw.lineTo(256,0);draw.lineTo(0,256);draw.clip()
    draw.beginPath();draw.moveTo(64,64);draw.lineTo(192,64);draw.lineTo(192,192);draw.lineTo(64,192);draw.clip()
    draw.fillStyle='#fff';draw.fillRect(0,0,256,256)
    draw.restore()
    surface.flush(neutral)
    assert(pixel(.3,.5)[0]>245&&pixel(.2,.5)[0]<4&&pixel(.65,.5)[0]<4&&pixel(.5,.3)[0]<4,'nested convex clips')
    const panel=view.createScreenImage(128,128)
    try{
      draw.clear();draw.fillStyle='#0000ff';draw.fillRect(0,0,256,256)
      const controls=draw.paintLayer(panel,pen=>{
        pen.beginPath();pen.arc(32,32,22,0,2*Math.PI);pen.clip()
        pen.fillStyle='#ff0000';pen.globalAlpha=.5
        pen.fillRect(0,0,64,64)
      },64,64)
      draw.drawImage(controls,0,0,256,256)
      surface.flush(neutral)
      const center=pixel(.5,.5),edge=pixel(.05,.05)
      assert(distance(center,[128,0,127,255])<=2&&distance(edge,[0,0,255,255])<=1,
        'transparent controls '+[center,edge])
      report.layer={center,edge}
    }finally{panel.dispose()}
    const graph={layers:[],shader:{rgb:['facing','lightFacing',['saturate','light.r']]}}
    const response=position=>{
      view.render({camera,nodes:[{...node,materialProgram:graph}],background:0,
        ambient:1,...(position?{sun:{intensity:1,position}}:{})})
      return pixel(.5,.5)
    }
    const lit=response([0,0,1]),side=response([1,0,.05]),dark=response()
    assert(lit[1]>side[1]+50&&dark[0]>80&&dark[1]<5&&dark[2]<5,'material camera and light inputs '+[lit,side,dark])
    report.graph={lit,side,dark}

    // Public example. A reflective lens with a masked, view-dependent coating.
    // Artwork, normals and mask are independent same-view textures.
    const lens={
      width:760,height:920,count:3,samples:4,composite:true,
      vertex:`out vec2 uv; uniform float depth;
        void main(){
          uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
          gl_Position=vec4(uv*2.-1.,depth,1.);
        }`,
      fragment:`precision highp float;
        in vec2 uv;
        uniform sampler2D sheet,coating,bump;
        uniform vec3 eye,lamp;
        uniform float radius;
        out vec4 result;
        void main(){
          vec2 p=uv-.5;
          if(length(p)>radius)discard;
          vec3 n=normalize(texture(bump,uv).rgb*2.-1.+vec3(p,0.));
          float phase=12.*dot(reflect(-normalize(eye),n),normalize(lamp));
          vec3 spectrum=.5+.5*cos(phase+vec3(0.,2.1,4.2));
          vec3 base=texture(sheet,uv).rgb;
          result=vec4(mix(base,spectrum,.65*texture(coating,uv).r),1.);
        }`
    }
    function sampleTextures(){
      const layers=[]
      function layer(color,x=0){
        const cache=view.createScreenImage(16,16)
        layers.push(cache)
        return cache.render({width:16,height:16,items:[{x,y:0,width:16-x,height:16,color}]})
      }
      return {base:layer(0x446688),rear:layer(0x114422),coating:layer(0xff0000,8),
        bump:layer(0x8080ff),dispose(){for(const cache of layers)cache.dispose()}}
    }
    function mount(){
      const program=view.createShaderImage(lens),textures=sampleTextures()
      const {base,rear,coating,bump}=textures
      return {
        draw(eye=[0,0,1],lamp=[0,0,1],group=false){
          const uniforms={coating,bump,eye,lamp,depth:-.5,radius:.4}
          const image=group?program.renderGroup([{source:base,uniforms},
            {source:rear,uniforms:{...uniforms,depth:.5,radius:1}}]):program.render(base,uniforms)
          return view.render2D({...size,items:[{x:0,y:0,...size,image}]},0)
        },
        dispose(){program.dispose();textures.dispose()}
      }
    }
    const counts=new Set()
    const prop=mount()
    prop.draw()
    const print=pixel(.25,.5),coated=pixel(.7,.5)
    assert(distance(print,[68,102,136,255])<=2&&pixel(.05,.05)[1]<4,'mask or clear background')
    prop.draw([.6,0,1])
    const tilted=pixel(.7,.5)
    assert(distance(print,pixel(.25,.5))<=1&&distance(coated,tilted)>20,'coating eye response')
    prop.draw(undefined,[-.35,.1,1])
    const shifted=pixel(.7,.5)
    assert(distance(coated,shifted)>20,'coating lamp response')
    prop.draw(undefined,undefined,true)
    assert(distance(pixel(.25,.5),print)<=1&&distance(pixel(.05,.05),[17,68,34,255])<=2,'shared depth and per-draw artwork')
    report.coating={print,coated,tilted,shifted}
    const direct=view.createShaderImage({...lens,width:canvas.width,height:canvas.height})
    const inputs=sampleTextures()
    const entries=[{source:inputs.base,uniforms:{eye:[0,0,1],lamp:[0,0,1],depth:-.5,radius:.4,
      coating:inputs.coating,bump:inputs.bump}}]
    try{
      draw.clear()
      draw.fillStyle='#00ff00';draw.fillRect(0,0,256,256)
      draw.drawShaderGroup(direct,entries)
      draw.fillStyle='#ff0000';draw.fillRect(0,0,16,16)
      surface.flush(neutral)
      assert(distance(pixel(.25,.5),print)<=1&&distance(pixel(.7,.5),coated)<=3,'direct coating output')
      assert(pixel(.05,.05)[0]>245&&pixel(.93,.93)[1]>245,'direct layer order')
      report.direct=pixel(.7,.5)
    }finally{direct.dispose();inputs.dispose()}
    let rejected=false
    try{draw.drawShaderGroup(direct,entries)}catch{rejected=true}
    assert(rejected,'disposed direct group')
    const live=draw.snapshot({premultiplied:true})
    draw.clear();draw.fillStyle='#33cc99';draw.fillRect(0,0,256,256)
    assert(draw.refreshSnapshot(live)===live,'snapshot identity changed')
    draw.clear();draw.drawImage(live,0,0,256,256)
    surface.flush(neutral)
    assert(distance(pixel(.5,.5),[51,204,153,255])<=2,'refreshed copy did not update')
    live.dispose()
    const splitMeter=new FrameProfiler3D(view,10,true)
    splitMeter.observeGame()
    const splitCopy=draw.snapshot({premultiplied:true})
    try{
      for(let i=0;i<3;i++){
        draw.clear()
        draw.fillText('Station',8,24)
        draw.refreshSnapshot(splitCopy)
        draw.fillText('Platform',8,48)
        surface.flush(neutral)
      }
      const samples=splitMeter.report().samples.slice(-2)
      assert(samples.length===2&&samples.every(s=>s.commands?.uploads===0&&s.commands?.textureDeletes===0),
        'snapshot interrupted warm text cache '+JSON.stringify(samples.map(s=>s.commands)))
    }finally{splitMeter.dispose();splitCopy.dispose()}
    const meter=new FrameProfiler3D(view,60,true)
    try{
      for(let i=0;i<60;i++){
        await frame()
        meter.measure(i,()=>prop.draw([i/120,0,1],undefined,true))
      }
      gl.finish()
      await frame()
      const {samples,gpu,p95Ms,p99Ms}=meter.report()
      assert(samples.every(s=>s.commands?.fullSizeUploads===0&&s.draws===3),'group submission or upload count')
      report.warm={frames:samples.length,gpu,p95Ms,p99Ms,draws:samples[0].draws,
        fullSizeUploads:0,textures:samples[0].textures,programs:samples[0].programs}
    }finally{meter.dispose();prop.dispose()}
    for(let i=0;i<10;i++){
      surface.resize(256,256,i%2+1)
      const next=mount()
      try{
        next.draw()
        assert(distance(pixel(.25,.5),print)<=1,'resized print changed')
      }finally{next.dispose()}
      const idle=view.render({camera,nodes:[]})
      counts.add([idle.textures,idle.geometries,idle.draws].join('/'))
    }
    assert(counts.size===1,'retained resources '+[...counts])
    report.released=[...counts]
    // SC-MAV-PRISM-01. A rotating sign with a printed face, painted
    // reverse and a finite rim. Reuse one image across a grid of cached
    // outputs. No extra context or per-frame CPU image transfer.
    {
      const {validateMaterial3D,diagnoseShader3D}=await import('@morvillestudios/maverick/production')
      validateMaterial3D(graph)
      assert(!diagnoseShader3D(graph.shader).length,'surface graph rejected')
      const sign={
        width:64,height:64,count:18,samples:0,composite:true,mipmaps:true,
        vertex:`uniform float angle;
          flat out highp int face;
          void main(){
            const vec2 corners[6]=vec2[6](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,-1),vec2(1,1),vec2(-1,1));
            vec2 p=corners[gl_VertexID%6];face=gl_VertexID/6;
            float x=face==2?.75:.75*p.x;
            float z=face==2?.125*p.x:(face==0?-.125:.125);
            float c=cos(angle),s=sin(angle);
            gl_Position=vec4(c*x+s*z,.75*p.y,c*z-s*x,1.);
          }`,
        fragment:`precision highp float;
          uniform sampler2D sheet;uniform float opacity;
          flat in highp int face;out vec4 result;
          void main(){
            vec3 ink=texture(sheet,vec2(.5)).rgb;
            result=vec4(face==0?ink:(face==1?vec3(1,0,0):vec3(0,1,0)),opacity);
          }`
      }
      async function fill(image,color){
        image.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="'+color+'"/></svg>')
        await image.decode()
        return image
      }
      const first=await fill(new Image(),'#4080c0'),replacement=await fill(new Image(),'#1d3399')
      const programs=[],times=[],profile=new FrameProfiler3D(view,16,true)
      const before=view.render({camera,nodes:[]}).textures
      const screen=(i)=>pixel((i%4+.5)/4,(Math.floor(i/4)+.5)/4)
      const grid=(n=0,angle=0,opacity=1,background=0)=>{
        profile.measure(times.length,()=>{
          while(programs.length<12)programs.push(view.createShaderImage(sign))
          return view.render2D({...size,items:programs.map((entry,i)=>({
            image:entry.render(i<n?replacement:first,{angle,opacity}),
            x:i%4*64,y:Math.floor(i/4)*64,width:64,height:64
          }))},background)
        })
        const {submitMs,textures,commands}=profile.latest()
        assert(commands&&commands.fullSizeUploads===0,'thumbnail upload counters')
        const {uploads,textureDeletes,uploadedBytesRGBA8}=commands
        times.push({submitMs,textures,uploads,textureDeletes,uploadedBytesRGBA8})
        return commands
      }
      try{
        const start=performance.now(),cold=grid()
        assert(cold.uploads===1&&cold.uploadedBytesRGBA8===256,'shared artwork did not upload once')
        assert(distance(screen(0),[64,128,192,255])<=2,'front')
        const coldThroughPixelMs=performance.now()-start
        const back=grid(0,Math.PI)
        assert(back.uploads===0&&distance(screen(11),[255,0,0,255])<=2,'reverse')
        grid(0,Math.PI/2)
        assert(distance(screen(0),[0,255,0,255])<=2&&pixel(.18,.125)[1]===0,'edge thickness')
        grid(0,0,.5)
        const halfBlack=screen(0)
        grid(0,0,.5,0xffffff)
        const halfWhite=screen(0)
        assert(distance(halfBlack,[32,64,96,255])<=3&&distance(halfWhite,[159,191,223,255])<=3,'straight alpha over two grounds')
        await fill(first,'#bb7744')
        programs[0].invalidate(first)
        const refresh=grid()
        assert(refresh.uploads===1&&[0,11].every(i=>distance(screen(i),[187,119,68,255])<=2),'shared pixel refresh')
        const mixed=grid(11)
        assert(mixed.uploads===1&&!mixed.textureDeletes&&distance(screen(0),[29,51,153,255])<=2&&
          distance(screen(11),[187,119,68,255])<=2,'independent lease')
        const last=grid(12)
        assert(last.uploads===0&&last.textureDeletes===1,'final lease eviction')
        const again=grid()
        assert(again.uploads===1&&again.textureDeletes===1&&distance(screen(0),[187,119,68,255])<=2,'reacquire')
        await frame()
        report.prism={cells:12,halfBlack,halfWhite,coldThroughPixelMs,times,
          gpuMs:profile.report().samples.map(s=>s.gpuMs),before}
      }finally{
        profile.dispose()
        for(const program of programs)program.dispose()
      }
      assert(view.render({camera,nodes:[]}).textures===before,'thumbnail resources retained')
    }
    const chars=['漢','あ','한']
    const signatures=new Set()
    draw.font='36px sans-serif'
    assert(screenTextRuns(chars.join(''),text=>draw.measureText(text).width,{maxGraphemes:1}).length===3,'text runs')
    surface.resize(256,256,1)
    for(const ch of chars){
      draw.clear();draw.fillStyle='#000';draw.fillRect(0,0,256,256)
      draw.fillStyle='#fff';draw.fillText(ch,8,48);surface.flush(neutral)
      const data=new Uint8Array(64*64*4)
      gl.readPixels(0,192,64,64,gl.RGBA,gl.UNSIGNED_BYTE,data)
      assert(data.some((value,i)=>i%4===0&&value>32),'empty glyph '+ch)
      signatures.add(data.filter((_,i)=>i%4===0).join(','))
    }
    report.distinctSystemGlyphs=signatures.size
    const old=mount()
    old.draw()
    const snapshot=draw.snapshot({width:64,height:64,mipmaps:true})
    const loss=gl.getExtension('WEBGL_lose_context')
    assert(loss,'loss extension required')
    function waitFor(name){
      return new Promise((resolve,reject)=>{
        const done=()=>{clearTimeout(timer);resolve()}
        const timer=setTimeout(()=>{canvas.removeEventListener(name,done);reject(Error(name))},5000)
        canvas.addEventListener(name,done,{once:true})
      })
    }
    const lost=waitFor('webglcontextlost')
    loss.loseContext()
    await lost
    assert(!snapshot.valid&&view.status==='lost','stale GPU image during context loss')
    await new Promise(resolve=>setTimeout(resolve,100))
    const restored=waitFor('webglcontextrestored')
    loss.restoreContext()
    await restored
    let staleRejected=false
    try{old.draw()}catch(e){staleRejected=/unavailable/.test(e.message)}
    assert(staleRejected,'lost shader program reused after restore')
    const replacement=mount()
    try{
      replacement.draw()
      assert(distance(pixel(.25,.5),print)<=1&&view.status==='ready','recovered prop')
    }finally{old.dispose();snapshot.dispose();replacement.dispose()}
    assert(contexts.size===1,'second context')
    report.contexts=contexts.size
    return report
  }finally{
    surface?.dispose()
    HTMLCanvasElement.prototype.getContext=original
  }
}
