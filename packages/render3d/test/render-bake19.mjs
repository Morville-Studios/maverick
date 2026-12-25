export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {createCameraBank}=await import('/dist/cinematic/index.js')
  const {StaticLightmap3D}=await import('/dist/production.js')
  const canvas=document.createElement('canvas'),view=createViewport(canvas),bank=createCameraBank(view)
  const bake=new StaticLightmap3D(64,64)
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:.8}
  const panel={...camera,id:'front',rect:[0,0,1,1],lights:[]}
  const frame={camera,ambient:0,nodes:[
    {id:'wall',shape:'box',position:[0,0,-.05],scale:[2,2,.1],color:0xffffff}
  ]}
  // Front face of the box. Visible only from the positive Z side.
  const mesh={
    positions:new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),
    indices:new Uint16Array([0,1,2,0,2,3]),uvs:new Float32Array([0,0,1,0,1,1,0,1])
  }
  const lights=[{position:[0,0,1],color:[.6,0,0],radius:4}]
  const pixels=()=>bank.capture(frame,[panel]).rgba
  const red=(rgba,x)=>rgba[(64*128+x)*4]
  const same=(a,b)=>a.every((v,i)=>v===b[i])
  try{
    view.resize(128,128,1)
    const original=pixels(),baseline=bank.render(frame,[panel]).textures
    // Primitive materials share the empty source name.
    panel.surfaces={'':{lightMap:bake.bake(mesh,{lights}),bounce:1}}
    const lit=pixels()
    if(red(lit,42)<red(original,42)+40||red(lit,86)<red(original,86)+40)
      throw Error('Baked light missing')
    bake.bake(mesh,{lights,blockers:[{min:[0,-1,.2],max:[1,1,.4]}]})
    const blocked=pixels()
    if(red(blocked,86)>red(original,86)+1||red(blocked,42)!==red(lit,42))
      throw Error('Baked shadow changed the wrong receiver')
    bake.bake(mesh,{lights})
    if(!same(lit,pixels()))throw Error('Rebake changed the restored image')
    const active=bank.render(frame,[panel]).textures
    delete panel.surfaces
    bake.dispose()
    if(!same(original,pixels()))throw Error('Lightmap leaked after removal')
    const released=bank.render(frame,[panel]).textures
    if(active!==baseline+1||released!==baseline)throw Error('Lightmap texture leak')
    return {lit:red(lit,86),shadow:red(blocked,86),baseline,active,released}
  }finally{bake.dispose();bank.dispose();view.dispose()}
}
