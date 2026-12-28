export function tableFixture(){
  const camera={kind:'perspective',position:[0,1.48,4.22],target:[0,.69,0],fov:.5}
  const table={id:'table',shape:'box',position:[0,.295,0],scale:[3.58,.118,3.58*.84],color:0xa39388,metalness:.18,roughness:.34}
  const ball={id:'orb',shape:'sphere',position:[0,.89,0],scale:[1.04,1.04,1.04],roughness:.2,metalness:.47,color:0xff9e30,emissive:0xff7300}
  const frame={camera,background:0x071829,ambient:.52,nodes:[table,ball]}
  const lights=[
    {kind:'sky',position:[0,4,0],intensity:.84,color:0xe3efff,ground:0x667ba3},
    {kind:'spot',position:[-2.5,4,3.4],target:[0,1,0],intensity:105,color:0xffedd6,angle:1.1,softness:.67,shadows:true,shadowSize:1024},
    {kind:'point',position:[2.2,1.55,-.65],intensity:15,distance:5,decay:2,color:0x73deff}
  ]
  const panel={...camera,lights,id:'main',rect:[0,0,1,1]}
  function configuration(samples,strength,denoise=false){
    const settings={focalLength:44,sensorHeight:20.25,contrast:1.06,vignette:.22}
    if(samples)settings.indirect={radius:2,bias:.015,samples,strength,denoise}
    return [{...panel,settings}]
  }
  return {camera,table,ball,frame,lights,panel,configuration}
}
