// 24 fps VP9, each number also encoded as five little-endian bars in the lower half.
export async function check(base64){
  const {GameVideo}=await import('@morvillestudios/maverick/production')
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {createCameraBank}=await import('@morvillestudios/maverick/cinematic')
  const player=await GameVideo.load(new Blob([Uint8Array.from(atob(base64),c=>c.charCodeAt(0))],{type:'video/webm'}),{loop:true})
  const canvas=document.createElement('canvas')
  const view=createViewport(canvas)
  view.resize(320,96,1)
  const bank=createCameraBank(view)
  const assert=(ok,label)=>{if(!ok)throw Error(label)}
  const number=sample=>[0,1,2,3,4].reduce((n,k)=>n+(sample(k*32+16)>128?2**k:0),0)
  const decode=image=>number(x=>image.getContext('2d').getImageData(x,72,1,1).data[0])
  const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:2*Math.atan(1/3)}
  function panels(items,look='realistic'){
    const nodes=[-4,4].map((x,i)=>({id:'monitor'+i,position:[x,0,-.05],shape:'box',color:0xffffff,scale:[10/3,2,.1]}))
    const screens=items.map((item,i)=>({node:nodes[i].id,width:160,height:96,items:[item]}))
    const panels=nodes.map(({id,position:[x]},i)=>({...camera,id,look,position:[x,0,3],target:[x,0,0],rect:[i*.5,0,.5,1]}))
    const {rgba}=bank.capture({camera,nodes,screens,ambient:1},panels)
    return [0,160].map(left=>number(x=>rgba[4*(72*320+left+x)]))
  }
  try{
    const reused=player.frame().image
    await player.seek(.5)
    assert(player.frame().image===reused&&panels([player.frame(),player.frame()]).join()==='12,12','Live frame control')
    const pairs=[]
    for(const [a,b,expected] of [[0,.5,[0,12]],[17/24,5.75/24,[17,5]],[1,1.25,[0,6]],[23/24,1/24,[23,1]],[.5,0,[12,0]],[2+1/24,1/24-.0001,[1,0]]]){
      const left=await player.snapshotAt(a,{fps:24})
      const right=await player.snapshotAt(b,{fps:24})
      for(const [i,shot] of [left,right].entries()){
        const n=decode(shot.image)
        assert(n===expected[i]&&shot.frameNumber===n,'Wrong decoded frame '+n+' vs '+expected[i])
      }
      const result=panels([left,right])
      assert(result.join()===expected.join(),'Wrong panels '+result+' vs '+expected)
      const cel=panels([left,right],'cel')
      assert(cel.join()===expected.join(),'Wrong cel panels '+cel+' vs '+expected)
      pairs.push(result)
    }
    // Reproduce the previous-frame reference and the subsequent two-panel
    // capture without touching the renderer between the paired seeks.
    for(let i=0;i<20;i++){
      const frames=[]
      for(const t of [.35,.85,.5,1])frames.push(await player.snapshotAt(t,{fps:24}))
      const actual=frames.map(shot=>decode(shot.image))
      assert(actual.join()==='8,20,12,0','Stale reference at cycle '+i+': '+actual)
    }
    // Start a new snapshot between the previous timeupdate and seeked events.
    // Observe the internal element only in this browser regression.
    let replacement
    const swap=()=>{replacement=player.snapshotAt(.35,{fps:24})}
    player.media.addEventListener('timeupdate',swap,{once:true})
    try{
      await player.snapshotAt(.85,{fps:24}).then(()=>{throw Error('Old snapshot completed')},
        e=>assert(e.name==='AbortError','Expected old snapshot cancellation'))
      assert(replacement&&decode((await replacement).image)===8,'Queued seek completion replaced frame 8')
    }finally{player.media.removeEventListener('timeupdate',swap)}
    const abort=new AbortController()
    const pending=player.snapshotAt(.75,{fps:24,signal:abort.signal})
    abort.abort()
    await pending.then(()=>{throw Error('Cancelled seek completed')},e=>assert(e.name==='AbortError','Abort error'))
    await new Promise(resolve=>setTimeout(resolve,100))
    assert(panels([player.frame(),player.frame()]).join()==='12,12','Cancelled pixels presented')
    const retry=await player.snapshotAt(.125,{fps:24})
    const old=player.snapshotAt(.125,{fps:24})
    const newer=player.snapshotAt(.25,{fps:24})
    await old.then(()=>{throw Error('Superseded capture completed')},e=>assert(e.name==='AbortError','Supersede error'))
    assert(decode((await newer).image)===6,'Stale seek')
    player.dispose()
    assert(decode(retry.image)===3,'Lost owned snapshot')
    return {pairs,retry:3}
  }finally{bank.dispose();view.dispose();player.dispose()}
}
