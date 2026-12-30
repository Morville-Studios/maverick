export async function check(){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const results=[]
  for(const authoredCel of [false,true]){
    const canvas=document.createElement('canvas')
    const view=createViewport(canvas,{studio:true,authoredCel})
    view.resize(960,540,1)
    const bank=createCameraBank(view),gl=canvas.getContext('webgl2')
    const image=document.createElement('canvas')
    image.width=image.height=64
    const ctx=image.getContext('2d')
    function read(x){
      const bytes=new Uint8Array(4)
      gl.readPixels(x,270,1,1,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
      return [...bytes.slice(0,3)]
    }
    const nodes=[{id:'panel',shape:'box',position:[-1,0,0],scale:[1.4,1,.1],color:0},
      {id:'strip',shape:'box',position:[1,0,0],scale:[1.4,1,.1],color:0,emissive:0x0000ff}]
    try{
      for(const look of ['cel','realistic','cel']){
        for(const channel of [0,1,-1,0]){
          ctx.fillStyle=channel===1?'#00ff00':'#ff0000'
          ctx.fillRect(0,0,64,64)
          const camera={kind:'perspective',position:[channel*.3,0,4],target:[0,0,0],fov:.8}
          const screens=channel<0?[]:[{node:'panel',width:64,height:64,items:[
            {x:0,y:0,width:64,height:64,dynamic:true,image}
          ]}]
          bank.render({camera,ambient:.4,background:0x202020,sun:{position:[2,4,3],intensity:1},nodes,screens},
            [{id:'main',...camera,rect:[0,0,1,1],look,settings:{look,exposure:0}}])
          const panel=read(320),strip=read(640)
          const matches=(rgb,index)=>rgb.every((value,i)=>i===index?value>=230:value<=30)
          if(!matches(panel,channel)||!matches(strip,2))
            throw Error(JSON.stringify({authoredCel,look,channel,panel,strip}))
          results.push({panel,strip})
        }
      }
    }finally{bank.dispose();view.dispose()}
  }
  return {frames:results.length,first:results.slice(0,4)}
}
