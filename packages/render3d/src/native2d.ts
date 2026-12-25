import {createViewport} from './index.js'
import {imageWidth,imageHeight} from './scene.js'
import type {Frame3D, ScreenItem, ScreenPass, ScreenEffects} from './scene.js'

type Rect=[number,number,number,number]
type Clip={clip?:Rect,polygon?:number[]}
type Light={x:number,y:number,radius:number,color:string,intensity:number}

/** Command adapter for Maverick viewport primitives. The tiny context tracks
 * Canvas state and font metrics. Labels, rounded rectangles and gradient strips are cached individually. */
export function createNative2D(canvas:HTMLCanvasElement){
  const make=()=>canvas.ownerDocument.createElement('canvas')
  const scratch=make()
  scratch.width=scratch.height=1
  const ctx=scratch.getContext('2d')
  if(!ctx)throw Error('Unable to measure text')
  const view=createViewport(canvas,{retain2D:true})
  let world:Frame3D|undefined
  let clear=true
  let width=1,height=1,dpr=1
  let items:ScreenItem[]=[]
  const passes:ScreenPass[]=[]
  // A lighting pass seals its items until the entire frame is submitted.
  // Keep a bounded pool across frames and never retain a source image in it.
  const pool:ScreenItem[]=[]
  const triangleMasks:number[][]=[]
  let triangleCount=0
  let cursor=0
  function release(){
    world=undefined
    for(let i=0;i<cursor;i++){
      const item=pool[i]
      item.smoothing=item.dynamic=undefined
      item.image=item.clip=item.polygon=item.crop=item.circle=item.transform=undefined
    }
    triangleCount=0
    cursor=0
    if(passes.length)items=passes[0].items as ScreenItem[]
    items.length=0
    passes.length=0
  }
  function command(x:number,y:number,width:number,height:number){
    let item=pool[cursor]
    if(!item){
      item={x,y,width,height}
      if(cursor>=4096)return item
      pool.push(item)
    }else{
      item.x=x;item.y=y;item.width=width;item.height=height
    }
    cursor++
    return item
  }
  const labels=new Map<string,HTMLCanvasElement>()
  const used=new Set<string>()
  const colors=new Map<string,number>()
  const state=ctx
  // Share an immutable matrix until the next transform change. The backing
  // context remains authoritative for Canvas precision and invalid inputs.
  const identity:NonNullable<ScreenItem['transform']>=[1,0,0,1,0,0]
  let matrix:ScreenItem['transform']=identity
  const matrices:ScreenItem['transform'][]=[]
  function transform(){
    if(!matrix){
      const {a,b,c,d,e,f}=state.getTransform()
      matrix=a===1&&!b&&!c&&d===1&&!e&&!f?identity:[a,b,c,d,e,f]
    }
    return matrix
  }
  let clip:Clip={}
  const stack:Clip[]=[]
  const gradients=new WeakMap<CanvasGradient,{axis:Rect,stops:[number,string][]}>()
  let rounding=0
  let rect:Rect|undefined,circle:Rect|undefined,points:number[]=[]

  function color(css:string){
    const cached=colors.get(css)
    if(cached!==undefined)return cached
    state.save()
    state.resetTransform()
    state.globalAlpha=1
    state.globalCompositeOperation='copy'
    state.fillStyle=css
    state.fillRect(0,0,1,1)
    const [r,g,b,a]=state.getImageData(0,0,1,1).data
    state.restore()
    const value=(r*65536+g*256+b)*256+a
    if(colors.size>=512)colors.clear()
    colors.set(css,value)
    return value
  }
  function rgb(css:string){return color(css)>>>8}
  function emit(item:ScreenItem,style?:string|CanvasGradient|CanvasPattern){
    if(!item.width||!item.height)return
    if(style!==undefined&&typeof style!=='string'){
      const gradient=gradients.get(style as CanvasGradient)
      if(!gradient)throw Error('Use the Canvas presenter for pattern fills')
      const {axis,stops}=gradient
      const vertical=axis[0]===axis[2],horizontal=axis[1]===axis[3]
      const key=JSON.stringify(['gradient',axis,stops,item.x,item.y,item.width,item.height,dpr])
      let image=labels.get(key)
      if(!image){
        image=make()
        image.width=vertical?1:Math.ceil(item.width*dpr)
        image.height=horizontal?1:Math.ceil(item.height*dpr)
        const pen=image.getContext('2d')!
        pen.scale(dpr,dpr)
        pen.translate(-item.x,-item.y)
        const g=pen.createLinearGradient(...axis)
        for(const [offset,css] of stops)g.addColorStop(offset,css)
        pen.fillStyle=g
        pen.fillRect(item.x,item.y,item.width,item.height)
        labels.set(key,image)
      }
      used.add(key)
      item.image=image
      style=undefined
    }
    const paint=style===undefined?0xffffffff:color(style)
    const affine=transform()
    const a=affine[0], b=affine[1], c=affine[2], d=affine[3], e=affine[4], f=affine[5]
    const mode=state.globalCompositeOperation
    if(mode!=='lighter'&&mode!=='multiply'&&mode!=='source-over')throw Error('Unsupported native composite '+mode)
    if(a>0&&b===0&&c===0&&d>0&&(
      a*item.x+e>=width||d*item.y+f>=height||
      a*(item.x+item.width)+e<=0||d*(item.y+item.height)+f<=0))return
    let bounds=clip
    if (clip.clip && (b!==0||c!==0||a!==1||d!==1||e!==0||f!==0)) {
      const [x,y,w,h]=clip.clip
      if(b===0&&c===0&&a&&d){
        bounds={...clip,clip:[Math.min((x-e)/a,(x+w-e)/a),Math.min((y-f)/d,(y+h-f)/d),Math.abs(w/a),Math.abs(h/d)]}
      }else bounds={polygon:[x,y,x+w,y,x+w,y+h,x,y+h]}
    }
    item.clip=bounds.clip
    item.polygon=bounds.polygon
    item.transform=affine===identity?undefined:affine
    item.color=paint>>>8
    item.blend=mode==='lighter'?'additive':mode==='multiply'?'multiply':'normal'
    item.opacity=state.globalAlpha*(paint&255)/255
    items.push(item)
  }
  function fill(x:number,y:number,w:number,h:number,paint=state.fillStyle){
    emit(command(w<0?x+w:x,h<0?y+h:y,Math.abs(w),Math.abs(h)),paint)
  }
  function stroke(x:number,y:number,w:number,h:number){
    const l=state.lineWidth,t=l/2,p=state.strokeStyle
    fill(x-t,y-t,w+l,l,p)
    fill(x-t,y+h-t,w+l,l,p)
    fill(x-t,y+t,l,h-l,p)
    fill(x+w-t,y+t,l,h-l,p)
  }
  function path(outline:boolean){
    const style=outline?state.strokeStyle:state.fillStyle
    if(circle){
      const x=circle[0],y=circle[1],r=circle[2],invert=circle[3]
      const line=outline?state.lineWidth:0
      const outer=r+line/2
      if(invert&&rect){
        if(!r){fill(...rect);return}
        const item=command(...rect)
        item.circle=[x,y,-r,0]
        emit(item,style)
      }else{
        const item=command(x-outer,y-outer,outer*2,outer*2)
        item.circle=[x,y,outer,line]
        emit(item,style)
      }
    }else if(rect&&rounding){
      const [x,y,w,h]=rect
      const pad=Math.ceil(state.lineWidth)
      const key=JSON.stringify(['round',w,h,rounding,outline,state.lineWidth,style,dpr])
      let image=labels.get(key)
      if(!image){
        image=make()
        image.width=Math.ceil((w+2*pad)*dpr)
        image.height=Math.ceil((h+2*pad)*dpr)
        const pen=image.getContext('2d')!
        pen.scale(dpr,dpr)
        pen.lineWidth=state.lineWidth
        pen.fillStyle=pen.strokeStyle=style
        pen.beginPath()
        pen.roundRect(pad,pad,w,h,rounding)
        if(outline)pen.stroke()
        else pen.fill()
        labels.set(key,image)
      }
      used.add(key)
      const item=command(x-pad,y-pad,image.width/dpr,image.height/dpr)
      item.image=image
      emit(item)
    }else if(rect){
      if(outline)stroke(...rect)
      else fill(...rect)
    }else if(outline){
      const dash=state.getLineDash()
      const period=dash.reduce((sum,n)=>sum+n,0)
      let distance=state.lineDashOffset
      for(let i=2;i<points.length;i+=2){
        const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y
        const previous=matrix
        state.save()
        try{
          state.translate(x,y);state.rotate(Math.atan2(dy,dx))
          matrix=undefined
          const length=Math.hypot(dx,dy)
          if(!period)fill(0,-state.lineWidth/2,length,state.lineWidth,style)
          else {
            if(length/period*dash.length>65536)throw RangeError('Too many line segments')
            let start=-((distance%period+period)%period)
            for(let j=0;start<length;j++){
              const end=start+dash[j%dash.length]
              if(!(j%2)&&end>0)fill(Math.max(0,start),-state.lineWidth/2,Math.min(length,end)-Math.max(0,start),state.lineWidth,style)
              start=end
            }
            distance+=length
          }
        }finally{state.restore();matrix=previous}
      }
    }else if(points.length===6){
      const x1=points[0],y1=points[1],x2=points[2],y2=points[3],x3=points[4],y3=points[5]
      const x=Math.min(x1,x2,x3),y=Math.min(y1,y2,y3)
      // Keep the mask in screen space until this pass has been submitted.
      const mat=transform()
      const polygon=triangleMasks[triangleCount]??new Array<number>(8)
      if(triangleCount<4096)triangleMasks[triangleCount++]=polygon
      for(let i=0;i<6;i+=2){
        const px=points[i],py=points[i+1]
        polygon[i]=mat[0]*px+mat[2]*py+mat[4]
        polygon[i+1]=mat[1]*px+mat[3]*py+mat[5]
      }
      polygon[6]=polygon[4];polygon[7]=polygon[5]
      const item=command(x,y,Math.max(x1,x2,x3)-x,Math.max(y1,y2,y3)-y)
      emit(item,style)
      item.polygon=polygon
    }else throw Error('Use the Canvas presenter for arbitrary paths')
  }
  function label(text:string,x:number,y:number,outline:boolean,maxWidth?:number){
    if(!text)return
    const style=outline?state.strokeStyle:state.fillStyle
    const key=JSON.stringify([text,state.font,state.textAlign,state.textBaseline,style,outline,state.lineWidth,maxWidth,dpr])
    const m=state.measureText(text)
    const pad=Math.ceil(state.lineWidth+2)
    const left=Math.ceil(m.actualBoundingBoxLeft)+pad,top=Math.ceil(m.actualBoundingBoxAscent)+pad
    let image=labels.get(key)
    if(!image){
      image=make()
      image.width=Math.ceil(Math.max(1,left+m.actualBoundingBoxRight+pad)*dpr)
      image.height=Math.ceil(Math.max(1,top+m.actualBoundingBoxDescent+pad)*dpr)
      const pen=image.getContext('2d')!
      pen.scale(dpr,dpr)
      pen.font=state.font;pen.textAlign=state.textAlign;pen.textBaseline=state.textBaseline
      pen.lineWidth=state.lineWidth;pen.fillStyle=pen.strokeStyle=style
      if(outline)pen.strokeText(text,left,top,maxWidth)
      else pen.fillText(text,left,top,maxWidth)
      labels.set(key,image)
    }
    used.add(key)
    const item=command(x-left,y-top,image.width/dpr,image.height/dpr)
    item.image=image
    emit(item)
  }

  const commands:Record<string,unknown>={
    createLinearGradient(...axis:Rect){
      const gradient=state.createLinearGradient(...axis)
      const stops:[number,string][]=[]
      gradients.set(gradient,{axis,stops})
      const add=gradient.addColorStop.bind(gradient)
      gradient.addColorStop=(offset,css)=>{add(offset,css);stops.push([offset,css])}
      return gradient
    },
    roundRect(x:number,y:number,w:number,h:number,r:number){
      rect=[x,y,w,h]
      rounding=r
    },
    canvas,
    save(){state.save();stack.push(clip);matrices.push(matrix)},
    restore(){
      state.restore()
      if(stack.length){clip=stack.pop()!;matrix=matrices.pop()}
    },
    scale(x:number,y:number){state.scale(x,y);matrix=undefined},
    rotate(angle:number){state.rotate(angle);matrix=undefined},
    translate(x:number,y:number){state.translate(x,y);matrix=undefined},
    transform(a:number,b:number,c:number,d:number,e:number,f:number){
      state.transform(a,b,c,d,e,f)
      matrix=undefined
    },
    resetTransform(){state.resetTransform();matrix=identity},
    measureText:state.measureText.bind(state),
    setLineDash:state.setLineDash.bind(state),
    getLineDash:state.getLineDash.bind(state),
    getTransform:state.getTransform.bind(state),
    setTransform(a:number,b:number,c:number,d:number,e:number,f:number){
      state.setTransform(a/dpr,b/dpr,c/dpr,d/dpr,e/dpr,f/dpr)
      matrix=a===dpr&&!b&&!c&&d===dpr&&!e&&!f?identity:undefined
    },
    clearRect(x:number,y:number,w:number,h:number){
      if(x||y||w!==width||h!==height)throw Error('Native clear requires the whole view')
      clear=true;release()
    },
    fillRect:fill,strokeRect:stroke,
    beginPath(){rect=circle=undefined;points.length=0;rounding=0},
    closePath(){},
    rect(...bounds:Rect){rect=bounds},
    arc(x:number,y:number,r:number,start:number,end:number,invert=false){
      if(Math.abs(end-start)<Math.PI*2)throw Error('Native arc requires a full circle')
      circle=[x,y,r,Number(invert)]
    },
    moveTo(x:number,y:number){points.length=0;points.push(x,y)},
    lineTo(x:number,y:number){points.push(x,y)},
    fill(){path(false)},stroke(){path(true)},
    clip(){
      const mat=state.getTransform()
      if(rect){
        const [x,y,w,h]=rect
        points=[x,y,x+w,y,x+w,y+h,x,y+h]
      }
      if(points.length!==8)throw Error('Native clip requires a convex quad')
      const polygon=points.map((_,i)=>{
        const j=i&~1,x=points[j],y=points[j+1]
        return i%2?mat.b*x+mat.d*y+mat.f:mat.a*x+mat.c*y+mat.e
      })
      if(rect&&mat.b===0&&mat.c===0&&mat.a>=0&&mat.d>=0){
        const [l,t,w,h]=clip.clip??[0,0,width,height]
        const x=Math.max(l,polygon[0]),y=Math.max(t,polygon[1])
        clip={...clip,clip:[x,y,Math.max(0,Math.min(l+w,polygon[4])-x),Math.max(0,Math.min(t+h,polygon[5])-y)]}
      }else clip={...clip,polygon}
    },
    drawImage(image:NonNullable<ScreenItem['image']>,x:number,y:number,w=imageWidth(image),h=imageHeight(image),
              dx?:number,dy?:number,dw?:number,dh?:number){
      const item=command(dx??x,dy??y,dw??w,dh??h)
      if(dx!==undefined)item.crop=[x,y,w,h]
      item.image=image
      // A canvas can change without changing object identity. The screen
      // pass uploads each such source once per frame, including cross-realm canvases.
      item.dynamic='getContext' in image
      item.smoothing=state.imageSmoothingEnabled
      emit(item)
    },
    fillText:(text:string,x:number,y:number,w?:number)=>label(text,x,y,false,w),
    strokeText:(text:string,x:number,y:number,w?:number)=>label(text,x,y,true,w)
  }
  const context=new Proxy(state,{
    get(target,key){
      if(typeof key==='string'&&Object.hasOwn(commands,key))return commands[key]
      const value=Reflect.get(target,key,target)
      if(typeof value!=='function')return value
      throw Error('Use the Canvas presenter for '+String(key))
    },
    set(target,key,value){return Reflect.set(target,key,value,target)}
  })
  function finish(effects?:ScreenEffects){
    passes.push({width,height,items,effects})
    items=[]
  }
  return {
    context,view,
    discard(){
      release()
      clear=true
      stack.length=matrices.length=0
      clip={};matrix=identity
      rect=circle=undefined;rounding=0;points=[]
      scratch.width=1
      used.clear();labels.clear()
    },
    draw3D(frame:Frame3D){
      // A world replaces the default clear color. Subsequent screen commands
      // are composed in order after any overlays supplied by the frame.
      release()
      world=frame
      clear=true
    },
    resize(w:number,h:number,ratio:number){
      width=w;height=h;dpr=ratio
      view.resize(w,h,ratio)
    },
    lighting(ambient:string,darkness:number,lights:Light[]){
      finish({ambient:rgb(ambient),darkness,lights:lights.map(l=>({...l,color:rgb(l.color)}))})
    },
    flush({vignette,glow,tint}:{vignette:number,glow:number,tint:string}){
      const color=rgb(tint)
      finish(vignette||glow||color!==0xffffff?{vignette,glow,tint:color}:undefined)
      try {
        if(world)return view.render({...world,background:world.background??0x151a26,
          overlays:[...world.overlays??[],...passes]},{clear})
        return view.render({nodes:[],overlays:passes,
          camera:{kind:'orthographic',height:1,position:[0,0,1],target:[0,0,0]}},{clear})
      } finally {
        clear=false
        release()
        for(const key of labels.keys())if(!used.has(key))labels.delete(key)
        used.clear()
      }
    },
    dispose(){release();pool.length=triangleMasks.length=0;labels.clear();view.dispose()}
  }
}
