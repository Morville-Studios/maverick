import {GameVideo} from '@morvillestudios/maverick/production'

// This clip is a private visual comparison. It never enters a sampled shot.
export function referenceVideo(after,refresh){
  const controls=document.createElement('footer')
  controls.innerHTML=`<label>Local reference video <input type="file" accept="video/*"></label>
    <button type="button" disabled>Remove video</button>
    <output aria-live="polite"></output>`
  after.after(controls)
  const input=controls.querySelector('input')
  const remove=controls.querySelector('button')
  const status=controls.querySelector('output')
  let pending,clip
  function reset(){
    pending?.abort()
    pending=undefined
    clip?.dispose()
    clip=undefined
    input.value=''
    remove.disabled=true
    status.textContent=''
  }
  remove.onclick=()=>{reset();refresh()}
  input.onchange=async()=>{
    const file=input.files[0]
    if(!file)return
    reset()
    refresh()
    const controller=new AbortController()
    pending=controller
    remove.disabled=false
    status.textContent='Opening on this device…'
    try{
      const player=await GameVideo.load(file,{loop:true,muted:true,signal:controller.signal})
      if(controller.signal.aborted){player.dispose();return}
      clip=player
      status.textContent='Press Play. The muted inset runs independently of seeking and stays out of saved stills and test renders.'
    }catch{
      if(controller.signal.aborted)return
      reset()
      status.textContent='This video could not be opened. Try a browser-supported MP4 or WebM.'
    }
    refresh()
  }
  return {
    get loaded(){return !!clip},
    play(){
      const current=clip
      current?.play().catch(()=>{
        if(clip===current)status.textContent='Video paused. Press Pause then Play to retry.'
      })
    },
    pause(){clip?.pause()},
    preview(frame){
      if(!clip)return frame
      const item=clip.frame()
      const scale=Math.min(288/item.width,162/item.height)
      const width=item.width*scale,height=item.height*scale
      const inset={width:1200,height:600,capture:false,items:[
        {x:14,y:582-height,width:width+4,height:height+4,color:0x82e8c8},
        {...item,x:16,y:584-height,width,height}
      ]}
      return {...frame,overlays:[...frame.overlays??[],inset]}
    },
    dispose:reset
  }
}
