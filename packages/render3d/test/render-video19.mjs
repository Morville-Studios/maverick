export async function check(base64){
  const {GameVideo}=await import('@morvillestudios/maverick/production')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
  const blob=new Blob([bytes],{type:'video/webm'})
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
  const abort=new AbortController(),cancelled=GameVideo.load(blob,{signal:abort.signal})
  abort.abort()
  await cancelled.then(()=>{throw Error('Loaded cancelled video')},e=>assert(e.name==='AbortError','Abort'))
  const player=await GameVideo.load(blob,{volume:.4,loop:true})
  const canvas=document.querySelector('canvas'),view=createViewport(canvas),gl=canvas.getContext('webgl2')
  view.resize(64,64,1)
  const read=x=>{
    const out=new Uint8Array(4)
    gl.readPixels(x,32,1,1,gl.RGBA,gl.UNSIGNED_BYTE,out)
    return [...out]
  }
  const draw=()=>{
    view.render2D({width:64,height:64,items:[player.frame({x:0,y:0,width:64,height:64}),
      {x:0,y:0,width:16,height:64,color:0x00ff00}]})
    assert(read(8)[1]>240,'Overlay missing')
    return read(40)
  }
  try{
    assert(player.paused&&player.loop&&player.muted&&Math.abs(player.volume-.4)<.001,'Settings')
    const red=draw()
    await player.play()
    assert(!player.paused,'Playback')
    player.pause()
    assert(player.paused,'Pause')
    const first=player.seek(.5)
    const second=player.seek(1.5)
    await first.then(()=>{throw Error('Superseded seek succeeded')},e=>assert(e.name==='AbortError','Seek'))
    await second
    const blue=draw()
    assert(red[0]>240&&red[2]<10&&blue[0]<10&&blue[2]>240,JSON.stringify({red,blue}))
    await player.seek(0)
    assert(draw().join()===red.join(),'Rewind')
    const image=player.frame().image
    player.dispose()
    assert(!image.width&&!image.height,'Release')
    return {red,blue}
  }finally{player.dispose();view.dispose()}
}
