import {Matrix4,Vector3} from 'three'
import {GameAssetDelivery} from '@morvillestudios/maverick'
import {CastLibrary3D,CharacterStream3D,castEntry,chooseCharacter3D,deviceCharacter3D,projectedDetail3D}
  from '@morvillestudios/maverick/production'

const member='celia-leung'
const limits={device:'pico4',transferBytes:7*1024**2,residentBytes:40*1024**2,triangles:360000}
const pixels={below:[960,420,150],margin:28}
const directory='./tiers/'

// Capture each eye while its XRFrame is valid. Use physical pixels independently of render scale.
export function eyes(headset,rig){
  // XR prepares poses before the first draw fills the physical viewports.
  if(!headset.views?.length||headset.views.some((_,i)=>!headset.eyes[i]?.width||!headset.eyes[i].height))return []
  return headset.views.map((view,i)=>{
    const world=new Matrix4().multiplyMatrices(rig.matrixWorld,new Matrix4().fromArray(view.transform.matrix))
    const position=new Vector3().setFromMatrixPosition(world).toArray()
    const target=new Vector3(0,0,-1).applyMatrix4(world).toArray()
    const {width,height}=headset.eyes[i]
    return {width,height,camera:{kind:'perspective',position,target,fov:2*Math.atan(1/view.projectionMatrix[5])}}
  })
}

export async function loadCelia(view,pose,signal,output,currentVersion){
  const delivery=new GameAssetDelivery({gameId:'maverick-town',currentVersion})
  const bytes=await delivery.readAsset({url:directory+'manifest.json',sha256:__TOWN_MANIFEST__},signal)
  const build=JSON.parse(new TextDecoder().decode(bytes))
  const pack=deviceCharacter3D(build,'town-celia-v21-pico4-v2',__TOWN_MODELS__['celia.glb'],member)
  const library=new CastLibrary3D(view)
  const history=[]
  const read=async(file,signal)=>{
    const entry=pack.costs.find(c=>c.file===file)
    return (await delivery.readAsset({url:directory+file,sha256:entry.sha256},signal)).buffer
  }
  const stream=new CharacterStream3D(library,pack.manifest,build,read,'local0')
  let displayed
  function releaseDisplayed(){
    displayed?.release()
    displayed=undefined
  }
  let request,timer,last=-Infinity,retryAt=0,desired,closed=false
  // A pending desktop choice cannot predict either eye's projected size.
  // Retain the current model until the replacement view can measure it.
  function resetView(){
    clearTimeout(timer)
    timer=undefined
    request?.abort()
    desired=undefined
    last=-Infinity
  }
  function dispose(){
    closed=true
    resetView()
    releaseDisplayed()
    stream.dispose()
    library.dispose()
    delivery.dispose()
  }
  async function change(choice,parent){
    const controller=request=new AbortController()
    const abort=()=>controller.abort()
    parent?.addEventListener('abort',abort,{once:true})
    let previous
    try{
      // switchTo releases the old model immediately. Keep the displayed mesh
      // pickable until the first draw of its successor, using the same cache.
      if(!parent&&stream.lod)
        previous=await library.acquire(castEntry(build,member,stream.lod),read,controller.signal)
      await stream.switchTo(member,choice.entry.lod,pose,controller.signal)
      displayed=previous
      previous=undefined
      const {lod,bytes,sha256,resources}=choice.entry
      history.push({atMs:performance.now(),lod,bytes,sha256,reason:choice.reason,overlap:choice.overlapBytes,
        decoded:resources.accessorBytes,textures:resources.textureBytes,resident:resources.estimatedResidentBytes})
      if(history.length>128)history.shift()
      output.textContent='Celia · '+lod+' · '+choice.reason
    }finally{
      previous?.release()
      parent?.removeEventListener('abort',abort)
      if(request===controller)request=undefined
    }
  }
  try{
    signal.throwIfAborted()
    await change(chooseCharacter3D(pack,{...limits,visible:3}),signal)
  }catch(error){dispose();throw error}
  return {
    dispose,resetView,
    get asset(){return stream.asset},
    get tier(){return stream.lod},
    // Only the comparison workload fixes detail. Do not carry a preview upgrade
    // into a run intended to isolate the cost of shadows or particles.
    async compare(visible,signal){
      releaseDisplayed()
      resetView()
      const choice=chooseCharacter3D(pack,{...limits,current:stream.lod,visible})
      if(!visible)return
      if(!choice.entry)throw Error(choice.reason)
      if(choice.entry.lod!==stream.lod)await change(choice,signal)
    },
    report:()=>({history,residency:library.residency,manifest:__TOWN_MANIFEST__}),
    observe(ms,current,preference,camera,canvas,headset,rig){
      releaseDisplayed()
      if(closed||ms-last<200&&ms>=last)return
      last=ms
      const views=headset?eyes(headset,rig):[{camera,width:canvas.clientWidth*devicePixelRatio,height:canvas.clientHeight*devicePixelRatio}]
      if(!views.length)return
      const center=current.length?[current[0].position[0],.9,current[0].position[2]]:null
      const visible=center&&views.every(v=>v.width&&v.height)&&projectedDetail3D(center,1,views)
      const projected=visible?stream.detailForViews(member,center,1,views,pixels,.3):undefined
      const choice=chooseCharacter3D(pack,{...limits,visible:visible?current.length:0,preference,current:stream.lod,projected})
      const next=choice.entry?.lod
      if(next===desired&&(timer||request))return
      request?.abort()
      clearTimeout(timer)
      timer=undefined
      desired=next
      if(!next||stream.lod===next||ms<retryAt)return
      // Keep requests off the drawing path. Coalesce fast turns and preserve the last good lease.
      timer=setTimeout(()=>{
        timer=undefined
        change(choice).catch(error=>{
          if(closed||error.name==='AbortError')return
          retryAt=performance.now()+10000
          output.textContent='Celia · '+stream.lod+' · upgrade unavailable'
        })
      },250)
    }
  }
}
