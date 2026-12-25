export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const {ParticleTrails3D}=await import('/dist/production.js')
  const canvas=document.querySelector('canvas')
  const n=canvas.width=canvas.height=240
  const view=createViewport(canvas),gl=canvas.getContext('webgl2')
  const frame={background:0,nodes:[],camera:{kind:'orthographic',position:[0,0,10],target:[0,0,0],height:n}}
  const data=new Uint8Array(n*n*4)
  const baseline=view.render(frame).geometries
  const mesh={positions:new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),indices:new Uint32Array([0,1,2,0,2,3])}
  let maxError=0
  try{
    for(const options of [{},{width:2},{mesh}]){
      const trails=new ParticleTrails3D({capacity:100,samples:5,...options}).attach(view)
      for(let i=0;i<240;i++){
        const points=Array.from({length:100},(_,serial)=>({serial,generation:Math.floor(i/16),
          position:[(serial%10)*24+4+i%16-120,Math.floor(serial/10)*24+12-120,0],color:[1,1,1]}))
        trails.update(points)
        view.render(frame)
        gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,data)
        for(const {position:[x,y]} of points){
          let end=-1
          for(let row=y+118;row<y+122;row++)for(let j=0;j<24;j++){
            const col=Math.floor((x+120)/24)*24+j
            if(data[(row*n+col)*4]>10)end=Math.max(end,col+.5)
          }
          if(!options.mesh&&i%16===0){
            if(end!==-1)throw Error('Cross-respawn connection')
          }else maxError=Math.max(maxError,Math.abs(x+120-end))
        }
      }
      trails.dispose()
      if(view.render(frame).geometries!==baseline||trails.activeTrails||gl.getError())throw Error('Trail buffers retained')
    }
    if(maxError>1)throw Error('Endpoint error '+maxError)
    return {maxError,baseline}
  }finally{view.dispose()}
}
