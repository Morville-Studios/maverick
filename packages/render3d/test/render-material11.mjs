export async function check(bytes){
  const T=await import('three')
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const ok=(b,m)=>{if(!b)throw Error(m)}
  const errors=[],log=console.error
  console.error=(...args)=>errors.push(args.join(' '))
  const canvas=document.createElement('canvas')
  const view=createViewport(canvas,{shareActorMaterials:true})
  view.resize(256,192)
  const maps=[]
  function map(pixel,size=32){
    const data=new Uint8Array(size*size*4)
    for(let y=0;y<size;y++)for(let x=0;x<size;x++)data.set(pixel(x,y),4*(x+size*y))
    const t=new T.DataTexture(data,size,size)
    t.needsUpdate=true
    maps.push(t)
    return t
  }
  const plain=(...rgba)=>map(()=>rgba,1)
  const light=[2,1,3]
  const iris=map((x,y)=>[x*8,y*8,x%4*63,255])
  let mounted=false,scene
  const bank=createCameraBank(view,world=>{
    scene=world
    if(mounted)return
    world.traverse(o=>{
      if(o.isMesh&&o.material.name==='face'){
        o.geometry.computeVertexNormals()
        o.geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2))
        o.material.map=iris
        o.material.needsUpdate=true
        mounted=true
      }
    })
  })
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:.54}
  const panel={...camera,id:'view',rect:[0,0,1,1]}
  const frame={camera,nodes:[],ambient:.6,sun:{position:light,intensity:2,shadows:false},
    actors:[{id:'a',asset:'patch',position:[-1.07,-.5,0]},{id:'b',asset:'patch',position:[.07,-.5,0]}]}
  const results={}
  const diff=(a,b,right=false)=>{
    let n=0
    for(let i=0;i<a.length;i++)if((i%1024>=512)===right)n+=Math.abs(a[i]-b[i])
    return n
  }
  const render=(s,pass='beauty',options={})=>{
    frame.actors[0].portrait=s?{version:1,quality:'quality',materials:{face:s}}:undefined
    let out
    try{out=bank.capture({...frame},[panel],pass,options).rgba.slice()}catch(e){throw Error([s?.role,panel.settings?.look,e.message,...errors].join(' '))}
    if(errors.length)throw Error(errors.join('\n'))
    return out
  }
  const different=(a,b,label)=>{
    const changed=diff(a,b)
    results[label]=changed
    if(!changed){const info=[];scene.traverse(o=>{if(o.isMesh)info.push([o.name,o.material?.name,o.material.customProgramCacheKey().slice(-95),o.visible])});throw Error(label+' did not affect pixels '+JSON.stringify([info,new Set(a).size,new Set(b).size,diff(a,b,true)]))}
    ok(!diff(a,b,true),label+' leaked onto second actor')
  }
  try{
    const load=()=>view.loadGLB('patch',Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)).buffer)
    await load()
    render()
    const original=render()
    ok(mounted,'Expected named patch')
    const skin={role:'skin',thickness:.1}
    const hair={role:'hair',flow:plain(255,128,15,32),coverage:map(x=>[180,x<12?0:255,x*8,204])}
    const layer={color:0x44ddbb,mask:plain(255,0,0,255),strength:1}
    const base={role:'standard'}
    const zero=render({...base,layers:[{...layer,strength:0}]})
    ok(!diff(original,zero),'zero weight')
    different(zero,render({...base,layers:[layer]}),'tint')
    different(render({...base,layers:[layer,{color:0xff0000}]}),render({...base,layers:[{color:0xff0000},layer]}),'order')
    different(zero,render({...base,layers:[{normal:plain(235,125,180,255)}]}),'normal')
    const covered={...layer,roughness:.12,normal:plain(235,125,180,255)}
    const masked=render({...base,layers:[{...covered,mask:plain(0,255,255,255)}]})
    ok(!diff(zero,masked)&&!diff(zero,masked,true),'zero red mask changed a surface')
    const full=render({...base,layers:[covered]})
    const over=render({...base,layers:[{color:0xff2222,roughness:.89},covered]})
    ok(!diff(full,over)&&!diff(full,over,true),'opaque top layer failed to replace color and roughness')
    different(full,render({...base,layers:[{...covered,roughness:.94}]}),'layerRoughness')
    const partial=render({...base,layers:[{...covered,mask:plain(128,0,0,255)}]})
    const weighted=render({...base,layers:[{...covered,strength:128/255}]})
    ok(!diff(partial,weighted),'partial mask and equivalent weight differ')
    different(masked,partial,'partialMask')
    different(render(hair),render({...hair,flow:plain(128,255,15,32)}),'flow')
    different(render(hair),render({...hair,tipColor:0x112233}),'tip')
    const image=render(hair)
    for(const [name,value] of Object.entries({
      depth:{coverage:map(x=>[40,x<12?0:255,x*8,204])},
      strand:{coverage:map(x=>[180,x<12?0:255,x*8,0])},
      root:{rootColor:0x995511},highlight:{highlight:0x5588ff},secondary:{secondaryHighlight:0x333333},
      gloss:{gloss:.1}
    }))different(image,render({...hair,...value}),name)
    const turn=[]
    for(let step=0;step<=24;step++){
      const angle=step*Math.PI/12
      frame.sun.position=[2*Math.cos(angle),2*Math.sin(angle),3]
      frame.actors[0].rotation=[0,angle,0]
      const front=render(hair)
      const again=render(hair)
      ok(!diff(front,again),'hair edge instability')
      turn.push(front)
    }
    frame.actors[0].rotation=[0,0,0]
    frame.sun.position=light
    results.turns=turn.length
    for(const pass of ['alpha','id','depth','normal']){
      different(render(base,pass),render(hair,pass),'coverage'+pass)
    }
    const previous=bank.reference({...frame},[panel])
    frame.actors[0].position[0]+=.025
    different(render(base,'motion',{previous}),render(hair,'motion',{previous}),'coverageMotion')
    frame.actors[0].position[0]=-1.07
    frame.sun.position=[1,0,-2]
    const thin=render(skin),thick=render({...skin,thickness:1})
    different(thin,thick,'transmission')
    const lightEnergy=data=>data.reduce((sum,v,i)=>sum+(i%1024<512&&i%4!==3?v:0),0)
    ok(lightEnergy(thin)>lightEnergy(thick),'thin skin must transmit more light')
    frame.sun.position=[1,0,0]
    const side=render(skin)
    ok(!diff(side,render({...skin,thickness:1})),'side light leaked through skin')
    frame.sun.position=[0,0,1]
    const front=render(skin)
    ok(!diff(front,render({...skin,thickness:1})),'front light leaked through skin')
    ok(diff(front,side)&&diff(front,side,true),'both surfaces must respond to a light change')
    // Sweep a highlight across a black patch so diffuse light cannot hide
    // the specular response. Compare the shoulders relative to the peak.
    function width(green){
      const energies=[]
      const patch={...skin,gloss:0,detail:plain(255,green,255,0),layers:[{color:0}]}
      for(let i=-8;i<=8;i++){
        frame.sun.position=[i/5,0,1]
        const pixels=render(patch)
        let sum=0
        for(let y=96;y<112;y++)for(let x=32;x<48;x++)sum+=pixels[4*(y*256+x)]
        energies.push(sum)
      }
      const peak=Math.max(...energies)
      ok(peak>0,'empty highlight')
      return energies.reduce((sum,n)=>sum+n/peak,0)
    }
    results.highlightWidths=[width(0),width(255)]
    ok(results.highlightWidths[1]>results.highlightWidths[0],'roughness did not spread highlight '+results.highlightWidths)
    frame.sun.position=light
    const detail=plain(200,80,255,255)
    different(render({...skin,detail}),render({...skin,detail,expression:1,wrinkleNormal:plain(55,205,225,255)}),'wrinkles')
    const crease={...skin,detail:map(x=>[200,80,255,x<12?255:0]),wrinkleNormal:plain(55,205,225,255)}
    const rest=render(crease)
    for(const expression of [.85,.35,0]){
      const posed=render({...crease,expression})
      if(expression)different(rest,posed,'wrinkle'+expression)
      else ok(!diff(rest,posed),'neutral return retained wrinkles')
      // UV x >= .5 is beyond the nearest filtered texel of the crease mask.
      for(let y=0;y<192;y++)for(let x=68;x<128;x++)for(let c=0;c<3;c++){
        const i=(y*256+x)*4+c
        ok(rest[i]===posed[i],'expression leaked beyond wrinkle mask')
      }
    }
    different(render(skin),render({...skin,poreNormal:plain(249,131,200,255)}),'pores')
    different(render({...skin,detail}),render({...skin,detail:plain(200,240,255,255)}),'roughness')
    different(render({...skin,detail}),render({...skin,detail:plain(200,80,100,255)}),'contact')
    for(const role of ['eye','tear','oral','lip']){
      different(render({role,moisture:0}),render({role,moisture:1}),role+'Moisture')
    }
    different(render({role:'eye',irisDepth:0}),render({role:'eye',irisDepth:1}),'refraction')
    // Parallel rays through a flat marker do not tilt when the camera pans.
    for(const x of [-.12,.12]){
      const parallel=irisDepth=>{
        frame.actors[0].portrait={version:1,quality:'quality',materials:{face:{role:'eye',irisDepth}}}
        const camera={kind:'orthographic',position:[x,0,3],target:[x,0,0],height:1.8}
        view.render({...frame,camera})
        const gl=canvas.getContext('webgl2')
        const pixels=new Uint8Array(256*192*4)
        gl.readPixels(0,0,256,192,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return pixels
      }
      const flat=parallel(0)
      ok(!diff(flat,parallel(1))&&new Set(flat).size>10,'orthographic iris drift')
    }
    const wet={role:'eye',irisDepth:1,moisture:1}
    const marker=render(wet)
    const depth=render(wet,'depth'),ids=render(wet,'id')
    // Hold the iris texture and camera still. Only the incident ray moves.
    const highlights=[]
    for(const x of [-.3,.6]){
      frame.sun.position=[x,0,3]
      const shine=render(wet),dry=render({...wet,moisture:0})
      let moment=0,energy=0
      for(let y=0;y<192;y++)for(let x=0;x<128;x++){
        const k=(y*256+x)*4,light=Math.max(0,shine[k]-dry[k])
        moment+=light*x
        energy+=light
      }
      ok(energy>0&&!diff(ids,render(wet,'id')),'light moved the eye geometry')
      highlights.push(moment/energy)
    }
    ok(Math.abs(highlights[0]-highlights[1])>1,'stationary wet highlight')
    frame.sun.position=light
    for(const x of [-.032,.032]){
      const eye={...panel,position:[x,0,2.7],target:[x,0,0]}
      const snap=pass=>bank.capture({...frame},[eye],pass).rgba.slice()
      const close=snap('beauty')
      ok(diff(close,marker)>0,'camera cut did not move marker')
      ok(!diff(close,snap('beauty')),'unstable reflection')
      for(const [pass,prior] of [['depth',depth],['id',ids]]){
        ok(diff(snap(pass),prior)>0,pass+' did not follow the cut')
        ok(!diff(render(wet,pass),prior),pass+' did not restore after cut')
      }
      ok(!diff(render(wet),marker),'eye material changed after reverse seek')
    }
    for(const look of ['cel','anime','realistic']){
      panel.settings={look,detail:true}
      different(render(base),render({...base,layers:[layer]}),look)
      render(hair)
    }
    delete panel.settings
    let rejected=false
    try{render({role:'skin',detail:42})}catch{rejected=true}
    ok(rejected,'invalid texture')
    const restored=render()
    ok(!diff(original,restored),'material restore '+diff(original,restored)+' '+diff(original,restored,true))
    // Separate head and neck controls share a diagonal under the same key.
    // Measure the maximum adjacent RGB jump across the centre, away from edges.
    const actorA=frame.actors[0],actorB=frame.actors[1]
    actorA.position=[-.5,-.5,0]
    actorB.position=[.5,.5,0]
    actorB.rotation=[0,0,Math.PI]
    results.seam=[]
    for(const position of [[0,0,1],[1,0,0],[1,0,-2]])for(const color of [0x5b3420,0xb47855,0xe8bd98]){
      frame.sun.position=position
      const tone={...skin,layers:[{color}]}
      actorB.portrait={version:1,quality:'quality',materials:{face:tone}}
      const skinPair=render(tone)
      let max=0
      for(let i=-32;i<=32;i++)for(let c=0;c<3;c++){
        const k=((96+i)*256+128+i)*4+c
        max=Math.max(max,Math.abs(skinPair[k-8]-skinPair[k+8]))
      }
      ok(max<=5,'seam difference '+max)
      results.seam.push(max)
    }
    delete actorB.portrait
    actorB.rotation=[0,0,0]
    // Interwoven UV strips exercise layered cutouts, scalp coverage and
    // received shadows without requiring a production hairstyle.
    const vertices=[],uv=[]
    for(let band=0;band<3;band++)for(let segment=0;segment<40;segment++){
      for(const [side,edge] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
        const v=(segment+edge)/40,t=band*2*Math.PI/3+v*4*Math.PI
        vertices.push(.5+.18*Math.sin(t)+.095*side,v,.08*Math.cos(t))
        uv.push((side+1)/2,v)
      }
    }
    const braid=new T.BufferGeometry()
    braid.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    braid.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    braid.computeVertexNormals()
    const parts=[]
    scene.traverse(o=>{if(o.isMesh&&o.material.name==='face'){parts.push([o,o.geometry]);o.geometry=braid}})
    frame.actors[0].position=[-.5,-.5,0]
    frame.actors[1].position=[3,0,0]
    frame.nodes=[{id:'scalp',shape:'box',scale:[.72,1.06,.1],color:0x84341f,position:[0,0,-.19]}]
    frame.sun={position:[2,1,4],intensity:2.8,shadows:true,shadowSize:1024}
    const strands={...hair,coverage:map((x,y)=>[x*8,x%5===0?0:255,y*8,x*7])}
    try{
      const shadow=render(strands,'shadow')
      frame.actors[0].castShadow=false
      const clear=render(strands,'shadow')
      results.shadow=diff(shadow,clear)+diff(shadow,clear,true)
      ok(results.shadow>0,'missing cast shadow')
      frame.actors[0].castShadow=true
      results.stereo=0
      for(const background of [0x010101,0xfefefe]){
        frame.background=background
        const eyes=[-.032,.032].map((x,i)=>({...panel,position:[x,0,3],id:'eye'+i,rect:[i/2,0,.5,1]}))
        const snap=()=>bank.capture({...frame},eyes).rgba.slice()
        let previous
        for(let i=0;i<=24;i++){
          const angle=i*Math.PI/12
          for(const [j,eye] of eyes.entries()){
            const x=(j-.5)*.064
            eye.position=[Math.sin(angle)*3+x*Math.cos(angle),0,3*Math.cos(angle)-x*Math.sin(angle)]
          }
          frame.sun.position=[4*Math.sin(angle),2,4*Math.cos(angle)]
          const pixels=snap(),repeat=snap()
          ok(!diff(pixels,repeat)&&!diff(pixels,repeat,true),'stereo hair instability')
          if(previous)ok(diff(previous,pixels)&&diff(previous,pixels,true),'stationary stereo eye '+i)
          previous=pixels
          results.stereo+=2
        }
      }
      ok(!errors.length,errors.join(' '))
    }finally{
      for(const [part,geometry] of parts)part.geometry=geometry
      braid.dispose()
    }
    // Exercise one bank across a discontinuous cut, an asset unload and a
    // fresh mesh instance. Keep the caller's borrowed maps and tint.
    frame.actors[0].colors={face:0xaa8877}
    frame.sun.position=light
    panel.settings={look:'cel',outline:1}
    // ID colors include the scene path. Reload the full scene in its
    // original order so even multisampled boundary pixels must match.
    const passes=['beauty','id','depth','shadow']
    const before=passes.map(pass=>render(hair,pass))
    panel.position=[1,0,2]
    panel.settings={look:'anime'}
    render(skin)
    view.unloadGLB('patch')
    bank.render({...frame,actors:[],nodes:[]},[panel])
    mounted=false
    await load()
    panel.position=camera.position
    panel.settings={look:'cel',outline:1}
    render()
    for(const [i,pass] of passes.entries()){
      const next=render(hair,pass)
      ok(!diff(before[i],next)&&!diff(before[i],next,true),'reload changed '+pass)
    }
    return results
  } finally{
    console.error=log
    bank.dispose()
    view.dispose()
    for(const t of maps)t.dispose()
  }
}
