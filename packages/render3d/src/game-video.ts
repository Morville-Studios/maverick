import type {ScreenItem} from './scene.js'

export interface GameVideoOptions {
  muted?:boolean
  loop?:boolean
  volume?:number
  signal?:AbortSignal
}

export interface VideoSnapshotOptions {
  /** Authored constant frame rate. Samples the center of each frame. */
  fps:number
  loop?:boolean
  signal?:AbortSignal
}

/** Browser playback for in-game displays and overlays. The game owns the
 * returned player. No global loop or second visible canvas is created. */
export class GameVideo {
  private readonly media=document.createElement('video')
  private readonly canvas=document.createElement('canvas')
  private readonly context
  private ownedURL?:string
  private disposed=false
  private presentable=true
  private revision=0
  private cancel?:()=>void
  private constructor(){
    const context=this.canvas.getContext('2d')
    if(!context)throw Error('Video upload canvas unavailable')
    this.context=context
  }
  static async load(source:string|Blob,options:GameVideoOptions={}):Promise<GameVideo>{
    const {signal}=options
    signal?.throwIfAborted()
    if(!source)throw TypeError('Missing video source')
    const player=new GameVideo()
    try{
      const video=player.media
      video.crossOrigin='anonymous'
      video.playsInline=true
      video.preload='auto'
      player.muted=options.muted??true
      player.loop=options.loop??false
      player.volume=options.volume??1
      video.src=typeof source==='string'?source:(player.ownedURL=URL.createObjectURL(source))
      await player.wait('loadeddata',signal)
      signal?.throwIfAborted()
      player.frame()
      return player
    }catch(error){
      player.dispose()
      throw error
    }
  }
  private check(){
    if(this.disposed)throw Error('Video player disposed')
  }
  private wait(event:'loadeddata'|'seeked'|'paint',signal?:AbortSignal){
    const video=this.media
    return new Promise<void>((resolve,reject)=>{
      let paint:number|undefined,limit:number|undefined
      const clear=()=>{
        if(paint!==undefined)cancelAnimationFrame(paint)
        if(limit!==undefined)window.clearTimeout(limit)
        video.removeEventListener(event,ready)
        video.removeEventListener('error',fail)
        signal?.removeEventListener('abort',abort)
        this.cancel=undefined
      }
      const complete=()=>{clear();resolve()}
      const ready=()=>{
        // A prior seek can queue its completion just before a timeupdate
        // listener starts another seek. Wait for the active request.
        if(event==='seeked'&&video.seeking)return
        if(event==='loadeddata'||!video.paused)return complete()
        // On Chromium a paused seek can finish before drawImage sees the new
        // pixels. Allow one paint, bounded for throttled or hidden documents.
        video.removeEventListener(event,ready)
        paint=requestAnimationFrame(complete)
        limit=window.setTimeout(complete,100)
      }
      const fail=()=>{clear();reject(Error(video.error?.message||'Video decoding failed'))}
      const abort=()=>{clear();reject(new DOMException('Video operation cancelled','AbortError'))}
      this.cancel=abort
      video.addEventListener('error',fail)
      signal?.addEventListener('abort',abort,{once:true})
      if(event==='paint')ready()
      else video.addEventListener(event,ready)
    })
  }
  get duration(){return this.media.duration}
  get time(){return this.media.currentTime}
  get paused(){return this.media.paused}
  get ended(){return this.media.ended}
  get volume(){return this.media.volume}
  set volume(value:number){
    this.check()
    if(!Number.isFinite(value)||value<0||value>1)throw RangeError('Invalid video volume')
    this.media.volume=value
  }
  get muted(){return this.media.muted}
  set muted(value:boolean){this.check();this.media.muted=value}
  get loop(){return this.media.loop}
  set loop(value:boolean){this.check();this.media.loop=value}
  play(){this.check();this.presentable=true;return this.media.play()}
  pause(){this.check();this.media.pause()}
  async seek(seconds:number,signal?:AbortSignal){
    this.check()
    signal?.throwIfAborted()
    if(!Number.isFinite(seconds)||seconds<0||seconds>this.duration)throw RangeError('Invalid video time')
    this.cancel?.()
    const current=++this.revision
    const same=seconds===this.time&&!this.media.seeking&&this.media.readyState>=2
    if(same&&this.presentable)return
    this.presentable=false
    if(!same)this.media.currentTime=seconds
    await this.wait(same?'paint':'seeked',signal)
    if(current!==this.revision)throw new DOMException('Video seek superseded','AbortError')
    signal?.throwIfAborted()
    this.check()
    this.presentable=true
  }

  /** Pause and capture one independent CFR image. Await sequentially on one
   * player. Later seeks and player disposal cannot change the returned canvas. */
  async snapshotAt(seconds:number,{fps,signal,loop=this.loop}:VideoSnapshotOptions){
    this.check()
    signal?.throwIfAborted()
    const duration=this.duration
    if(!Number.isFinite(fps)||fps<=0||!Number.isFinite(seconds)||seconds<0||
      !Number.isFinite(duration)||duration<=0||(!loop&&seconds>=duration))
      throw RangeError('Invalid video snapshot time or rate')
    const time=loop?seconds%duration:seconds
    const position=time*fps
    // Remainders lose precision after several loops, including exact CFR boundaries.
    const tolerance=Number.EPSILON*Math.max(1,seconds*fps)
    const frameNumber=Math.min(Math.ceil(duration*fps)-1,Math.floor(position+tolerance))
    if(!Number.isSafeInteger(frameNumber))throw RangeError('Invalid video frame')
    const start=frameNumber/fps
    const sample=(start+Math.min(duration,(frameNumber+1)/fps))/2
    this.pause()
    const pending=this.seek(sample,signal)
    const revision=this.revision
    await pending
    signal?.throwIfAborted()
    this.check()
    if(this.revision!==revision||this.media.seeking||!this.paused)
      throw new DOMException('Video snapshot superseded','AbortError')
    if(this.media.readyState<2||!this.presentable)throw Error('Video frame unavailable')
    const image=document.createElement('canvas')
    image.width=this.media.videoWidth
    image.height=this.media.videoHeight
    const context=image.getContext('2d')
    if(!context||!image.width||!image.height)throw Error('Video snapshot unavailable')
    context.drawImage(this.media,0,0)
    return {frameNumber,image,x:0,y:0,width:image.width,height:image.height}
  }
  /** Request once per draw and reuse across panels. A pending seek keeps
   * the previous complete pixels. Await seek before capturing a new frame. */
  frame(rect?:Pick<ScreenItem,'x'|'y'|'width'|'height'>):ScreenItem{
    this.check()
    const {media,canvas,context}=this
    const w=media.videoWidth,h=media.videoHeight
    if(this.presentable&&!media.seeking&&media.readyState>=2&&w&&h){
      if(canvas.width!==w)canvas.width=w
      if(canvas.height!==h)canvas.height=h
      context.globalCompositeOperation='copy'
      context.drawImage(media,0,0)
    }
    return {...(rect??{x:0,y:0,width:canvas.width,height:canvas.height}),image:canvas,dynamic:true,smoothing:true}
  }
  dispose(){
    if(this.disposed)return
    this.disposed=true
    this.cancel?.()
    this.media.pause()
    this.media.removeAttribute('src')
    this.media.load()
    if(this.ownedURL)URL.revokeObjectURL(this.ownedURL)
    this.canvas.width=this.canvas.height=0
  }
}
