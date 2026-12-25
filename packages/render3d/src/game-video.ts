import type {ScreenItem} from './scene.js'

export interface GameVideoOptions {
  muted?:boolean
  loop?:boolean
  volume?:number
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
  private wait(event:'loadeddata'|'seeked',signal?:AbortSignal){
    const video=this.media
    return new Promise<void>((resolve,reject)=>{
      const clear=()=>{
        video.removeEventListener(event,ready)
        video.removeEventListener('error',fail)
        signal?.removeEventListener('abort',abort)
        this.cancel=undefined
      }
      const ready=()=>{clear();resolve()}
      const fail=()=>{clear();reject(Error(video.error?.message||'Video decoding failed'))}
      const abort=()=>{clear();reject(new DOMException('Video operation cancelled','AbortError'))}
      this.cancel=abort
      video.addEventListener(event,ready)
      video.addEventListener('error',fail)
      signal?.addEventListener('abort',abort,{once:true})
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
  play(){this.check();return this.media.play()}
  pause(){this.check();this.media.pause()}
  async seek(seconds:number,signal?:AbortSignal){
    this.check()
    signal?.throwIfAborted()
    if(!Number.isFinite(seconds)||seconds<0||seconds>this.duration)throw RangeError('Invalid video time')
    this.cancel?.()
    if(seconds===this.time&&!this.media.seeking)return
    this.media.currentTime=seconds
    await this.wait('seeked',signal)
  }
  /** Request once per draw and reuse across panels. A pending seek keeps
   * the previous complete pixels. Await seek before capturing a new frame. */
  frame(rect?:Pick<ScreenItem,'x'|'y'|'width'|'height'>):ScreenItem{
    this.check()
    const {media,canvas,context}=this
    const w=media.videoWidth,h=media.videoHeight
    if(!media.seeking&&media.readyState>=2&&w&&h){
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
