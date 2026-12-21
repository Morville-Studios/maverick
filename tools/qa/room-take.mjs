// Browser exercise for a disposable room project. Uses only public SDK imports.
import {mountViewport} from '@morvillestudios/maverick-render3d'
import {CastLibrary3D,castEntry,swapVariant,prepareRoom,performanceTrack} from '@morvillestudios/maverick-render3d/production'
import {createCameraBank,playback,captureRange} from '@morvillestudios/maverick-render3d/cinematic'

export async function verifyTake(room){
  const host=document.createElement('div')
  document.body.append(host)
  const view=mountViewport(host,{studio:true})
  const bank=createCameraBank(view)
  const library=new CastLibrary3D(view)
  let assets
  try {
    view.resize(320,180,1)
    assets=await prepareRoom(view,room,async hash=>(await fetch('/models/'+hash+'.glb')).arrayBuffer())
    const variants=document.querySelector('#variants')?.files
    if(variants){
      const [json,...files]=variants
      const build=JSON.parse(await json.text())
      const source=build.entries.find(e=>e.lod==='gameplay')
      const a=await library.acquire(castEntry(build,source.id,'gameplay'),async()=>
        (await fetch('/models/'+source.sha256+'.glb')).arrayBuffer())
      const b=await library.acquire(castEntry(build,source.id,'crowd'),name=>files.find(f=>f.name===name).arrayBuffer())
      const actor={id:'variant',asset:a.asset.id,motion:{clip:source.clips[0].name,seconds:.37}}
      const show=unit=>view.render({...room.world,nodes:[],actors:[unit]})
      show(actor)
      const next=swapVariant(actor,a,b)
      show(next)
      if(next.motion.seconds!==.37||!view.joints('variant').head)throw Error('Lost variant binding')
      show(swapVariant(next,b,a))
      view.render({...room.world,nodes:[]})
      a.release();b.release()
    }
    const common=assets.loaded.get(room.actors[0].asset).clips.map(c=>c.name)
      .filter(name=>assets.loaded.get(room.actors[1].asset).clips.some(c=>c.name===name))
    const idle=common.includes('idle')?'idle':common[0]
    const walk=['walk','sprint',...common].find(c=>c!==idle&&common.includes(c))
    const [lead,reply]=room.actors.map(({id,asset},i)=>performanceTrack({
      actor:{id,asset,position:[i ? .7 : -.7,0,0]},
      clips:i?[{clip:idle,frame:0}]:[{clip:walk,frame:0},{clip:idle,frame:72,fadeFrames:4}],
      keys:i?[{frame:0},{frame:96},{frame:120,joints:{head:[.18,-.3,0]}},{frame:144}]:
        [{frame:0,position:[-2,0,0]},{frame:72},{frame:96,joints:{jaw:[.18,0,0],forearm_r:[0,0,.5]}},
          {frame:120,joints:{jaw:[.08,0,0]}},{frame:144}]
    },assets.loaded.get(asset),24))
    const sample=f=>({...room.world,nodes:[],actors:[lead(f),reply(f)]})
    const panels=[-1,1].map((x,i)=>({id:'shot'+i,kind:'perspective',position:[x,1.5,3],
      target:[x*.7,1.25,0],fov:.72,rect:[i*.5,0,.5,1],look:i?'cel':'realistic'}))
    const pose=()=>JSON.stringify(room.actors.map(a=>view.joints(a.id)),(_,v)=>typeof v==='number'?Math.round(v*1e5):v)
    let events=0,restores=0,image
    const play=()=>playback({rate:24,end:240,restore:()=>restores++,events:[{frame:84,fire:()=>events++}],
      show:f=>{image=bank.capture(sample(f),[{...panels[Number(f>=108)],rect:[0,0,1,1]}]).rgba}})
    const player=play()
    for(let frame=0;frame<=120;frame++)player.advance(frame)
    const reference=pose(),pixels=image.slice()
    const matches=()=>pose()===reference&&pixels.every((value,i)=>Math.abs(value-image[i])<=1)
    for(let frame=121;frame<240;frame++)player.advance(frame)
    player.seek(120)
    if(!matches())throw Error('Direct seek changed frame 120')
    player.seek(4);player.advance(120)
    if(!matches()||events!==1)throw Error('Seek changed pose or repeated dialogue')
    player.skip();player.dispose()
    const restart=play()
    restart.seek(120)
    if(!matches()||events!==1||restores!==1)throw Error('Restart mismatch')
    restart.skip()
    const before=bank.evaluations
    bank.capture(sample(120),panels)
    bank.capture(sample(120),[...panels].reverse())
    if(pose()!==reference||bank.evaluations-before!==2)throw Error('Camera order changed the sample')
    const accepted=[],controller=new AbortController()
    const capture={end:110,rate:24,sample,render:(state,pass)=>bank.capture(state,panels,pass),
      write:async result=>{
        if(result.audioStart!==2000*result.index||result.audioEnd!==2000*(result.index+1))throw Error('Audio drift')
        if(result.images.beauty.rgba.length!==1920*1080*4)throw Error('Incomplete readback')
        await new Promise(resolve=>setTimeout(resolve,5))
        accepted.push(result.index)
        controller.abort()
      }}
    view.resize(1920,1080,1)
    const partial=await captureRange({...capture,start:107,signal:controller.signal})
    if(partial.next!==108||partial.complete)throw Error('Invalid checkpoint')
    const complete=await captureRange({...capture,start:partial.next})
    view.resize(3840,2160,1)
    const uhd=bank.capture(sample(108),panels)
    if(uhd.width!==3840||uhd.height!==2160||uhd.rgba.length!==3840*2160*4||
        !uhd.rgba.some((value,i)=>i%4===0&&value!==uhd.rgba[0]))throw Error('Missing UHD image')
    return {events,restores,accepted,complete:complete.complete}
  }finally{
    library.dispose()
    bank.dispose()
    assets?.release()
    view.dispose()
    host.remove()
  }
}
