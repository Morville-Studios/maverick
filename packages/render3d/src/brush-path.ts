import {ShapeUtils,Vector2} from 'three'
import {BrushState,inverse,type Affine,type DrawPaint} from './brush-state.js'
import type {ScreenItem} from './scene.js'

type Rect=[number,number,number,number]
type Disk=[number,number,number,boolean]
type Oval=[number,number,number,number,number]

function shapeBounds(x:number,y:number,w:number,h:number):Rect{
  return [w<0?x+w:x,h<0?y+h:y,Math.abs(w),Math.abs(h)]
}

function project(points:number[],[a,b,c,d,e,f]:Affine){
  const out:number[]=[]
  for(let i=0;i<points.length;i+=2){
    const x=points[i],y=points[i+1]
    out.push(a*x+c*y+e,b*x+d*y+f)
  }
  if(out.length===6)out.push(out[4],out[5])
  return out
}

// Equal chamfers form a single analytic contour. Triangulating them would cast
// overlapping drop shadows for each triangle, including interior edges.
function chamfer(points:number[]):[Rect,number]|undefined{
  if(points.length!==18||points[0]!==points[16]||points[1]!==points[17])return
  const [x0,top,x1,,right,y0,,y1,,bottom,,,left]=points
  const cut=x0-left
  if(cut<=0||x1<x0||y1<y0)return
  const expected=[left+cut,top,right-cut,top,right,top+cut,right,bottom-cut,
    right-cut,bottom,left+cut,bottom,left,bottom-cut,left,top+cut]
  if(expected.every((v,i)=>Math.abs(v-points[i])<1e-6))return [[left,top,right-left,bottom-top],cut]
}

/** Paths are flat sequences of logical coordinates. Triangulate only nontrivial fills. */
export abstract class BrushPath extends BrushState {
  #rect?:Rect
  #circle?:Disk
  #oval?:Oval
  #radius=0
  #paths:number[][]=[]
  #points:number[]=[]
  protected abstract command(x:number,y:number,width:number,height:number):ScreenItem
  protected abstract emit(item:ScreenItem,style?:DrawPaint):void
  beginPath(){
    this.#rect=this.#circle=this.#oval=undefined
    this.#radius=0
    this.#paths.length=0
    this.#points=[]
  }
  closePath(){
    const p=this.#points
    if(p.length>2&&(p[0]!==p.at(-2)||p[1]!==p.at(-1)))p.push(p[0],p[1])
  }
  rect(x:number,y:number,w:number,h:number){this.#rect=shapeBounds(x,y,w,h)}
  roundRect(x:number,y:number,w:number,h:number,r:number){
    this.rect(x,y,w,h)
    this.#radius=Math.max(0,Math.min(r,Math.abs(w)/2,Math.abs(h)/2))
  }
  moveTo(x:number,y:number){
    this.#oval=undefined
    this.#points=[x,y]
    this.#paths.push(this.#points)
  }
  lineTo(x:number,y:number){
    this.#oval=undefined
    if(!this.#points.length)this.moveTo(x,y)
    else this.#points.push(x,y)
  }
  /** Sample to a quarter logical pixel of chord error, including the exact endpoint. */
  quadraticCurveTo(cx:number,cy:number,x:number,y:number){
    if(!this.#points.length)this.moveTo(cx,cy)
    const x0=this.#points.at(-2)!,y0=this.#points.at(-1)!
    const [a,b,c,d]=this.matrix
    const dx=x0-2*cx+x,dy=y0-2*cy+y
    const n=Math.max(1,Math.min(2048,Math.ceil(Math.sqrt(Math.hypot(a*dx+c*dy,b*dx+d*dy)))))
    for(let i=1;i<=n;i++){
      const t=i/n,u=1-t
      this.lineTo(x0*u*u+2*cx*u*t+x*t*t,y0*u*u+2*cy*u*t+y*t*t)
    }
  }
  arc(x:number,y:number,r:number,start:number,end:number,reverse=false){
    if(r<0)throw RangeError('Negative radius')
    if(!this.#points.length&&Math.abs(end-start)>=2*Math.PI)this.#circle=[x,y,r,reverse]
    else this.ellipse(x,y,r,r,0,start,end,reverse)
  }
  ellipse(x:number,y:number,rx:number,ry:number,rotation:number,start:number,end:number,reverse=false){
    if(rx<0||ry<0)throw RangeError('Negative radius')
    const tau=2*Math.PI,delta=(reverse?-1:1)*(end-start)
    const whole=Math.abs(delta)>=tau&&!this.#paths.length
    const sweep=(reverse?-1:1)*(Math.abs(delta)>=tau?tau:(delta+tau)%tau)
    const [a,b,m,d]=this.matrix
    const radius=Math.max(rx,ry)*Math.hypot(a,b,m,d)
    const n=Math.min(2048,Math.max(2,Math.ceil(Math.abs(sweep)*Math.sqrt(radius))))
    const c=Math.cos(rotation),s=Math.sin(rotation)
    for(let i=0;i<=n;i++){
      const theta=start+sweep*i/n,px=rx*Math.cos(theta),py=ry*Math.sin(theta)
      this.lineTo(x+px*c-py*s,y+px*s+py*c)
    }
    if(whole)this.#oval=[x,y,rx,ry,rotation]
  }
  /** Preserve a prior polygon when another clip or a filled path uses the
   * per-quad slot. Ordinary sprite skin triangles need no extra mask batch. */
  protected withPolygon(){
    const p=this.polygon!
    const x=Math.min(p[0],p[2],p[4],p[6]),y=Math.min(p[1],p[3],p[5],p[7])
    const width=Math.max(p[0],p[2],p[4],p[6])-x,height=Math.max(p[1],p[3],p[5],p[7])-y
    return [...this.masks??[],{x,y,width,height,polygon:p}]
  }
  clip(){
    if(this.#oval){
      const [cx,cy,rx,ry,rotation]=this.#oval
      const matrix=this.matrix
      this.translate(cx,cy)
      this.rotate(rotation)
      const inv=inverse(this.matrix)
      this.matrix=matrix
      if(!rx||!ry||!inv){this.bounds=[0,0,0,0];return}
      this.masks=[...this.masks??[],{x:-rx,y:-ry,width:2*rx,height:2*ry,inverse:inv,shape:'ellipse'}]
      return
    }
    const box=this.#rect
    if(box||this.#circle){
      const [cx,cy,r]=this.#circle??[0,0,0]
      const [x,y,width,height]=box??[cx-r,cy-r,2*r,2*r]
      const inv=inverse(this.matrix)
      if(!width||!height||!inv){this.bounds=[0,0,0,0];return}
      this.masks=[...this.masks??[],{x,y,width,height,inverse:inv,radius:this.#radius,shape:box?'rectangle':'ellipse'}]
      if(box&&this.#circle?.[3]&&r)this.masks=[...this.masks,{x:cx-r,y:cy-r,width:r*2,height:r*2,
        inverse:inv,shape:'ellipse',inverted:true}]
      return
    }
    const p=this.#points.slice()
    if(p.length>=8&&p[0]===p.at(-2)&&p[1]===p.at(-1))p.length-=2
    if(p.length!==6&&p.length!==8)throw RangeError('Clip with a triangle, convex quad, box, ellipse or image mask')
    if(!inverse(this.matrix)){this.bounds=[0,0,0,0];return}
    let winding=0
    for(let i=0;i<p.length;i+=2){
      const j=(i+2)%p.length,k=(i+4)%p.length
      const sign=Math.sign((p[j]-p[i])*(p[k+1]-p[i+1])-(p[j+1]-p[i+1])*(p[k]-p[i]))
      if(winding*sign<0)throw RangeError('Clip requires a convex polygon')
      winding||=sign
    }
    if(!winding){this.bounds=[0,0,0,0];return}
    if(this.polygon)this.masks=this.withPolygon()
    this.polygon=project(p,this.matrix)
  }
  fillRect(x:number,y:number,w:number,h:number){
    if(w>0&&h>0)this.emit(this.command(x,y,w,h),this.fillStyle)
    else if(w&&h)this.emit(this.command(...shapeBounds(x,y,w,h)),this.fillStyle)
  }
  strokeRect(x:number,y:number,w:number,h:number){this.box(shapeBounds(x,y,w,h),0,true)}
  private box([x,y,w,h]:Rect,radius:number,stroke:boolean){
    if(stroke&&this.dash.some(n=>n>0)){
      // A continuous perimeter preserves the phase across corners.
      const points:number[]=[x+radius,y]
      const steps=Math.max(1,Math.ceil(Math.PI/2*Math.sqrt(radius)))
      for(const [cx,cy,start] of [[x+w-radius,y+radius,-1],[x+w-radius,y+h-radius,0],
        [x+radius,y+h-radius,1],[x+radius,y+radius,2]]){
        for(let i=0;i<=steps;i++){
          const angle=(start+i/steps)*Math.PI/2
          points.push(cx+radius*Math.cos(angle),cy+radius*Math.sin(angle))
        }
      }
      this.polyline(points)
      return
    }
    const line=stroke?this.lineWidth:0,t=line/2
    const item=this.command(x-t,y-t,w+line,h+line)
    const corner=radius<0?radius-(2-Math.SQRT2)*t:radius?radius+t:0
    item.box=[x+w/2,y+h/2,w/2+t,h/2+t,corner,line]
    this.emit(item,stroke?this.strokeStyle:this.fillStyle)
  }
  private disk(x:number,y:number,r:number,outline:boolean,style:DrawPaint){
    const line=outline?this.lineWidth:0,outer=r+line/2
    const item=this.command(x-outer,y-outer,outer*2,outer*2)
    item.circle=[x,y,outer,line]
    this.emit(item,style)
  }
  private polyline(points:number[]){
    const dash=this.dash,period=dash.reduce((sum,n)=>sum+n,0)
    const saved=this.matrix,half=this.lineWidth/2
    let distance=this.lineDashOffset
    for(let i=2;i<points.length;i+=2){
      const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y
      const length=Math.hypot(dx,dy)
      if(!length)continue
      try{
        this.transform(dx/length,dy/length,-dy/length,dx/length,x,y)
        if(!period){
          const pad=this.lineCap==='butt'?0:half
          const item=this.command(-pad,-half,length+2*pad,this.lineWidth)
          if(this.lineCap==='round')item.box=[length/2,0,length/2+half,half,half,0]
          this.emit(item,this.strokeStyle)
          if(i>2&&this.lineJoin==='round')this.disk(0,0,half,false,this.strokeStyle)
        }else{
          if(length/period*dash.length>65536)throw RangeError('Too many line segments')
          let start=-((distance%period+period)%period)
          for(let j=0;start<length;j++){
            const end=start+dash[j%dash.length]
            if(!(j%2)&&end>0)this.emit(this.command(Math.max(0,start),-half,Math.min(length,end)-Math.max(0,start),this.lineWidth),this.strokeStyle)
            start=end
          }
          distance+=length
        }
      }finally{this.matrix=saved}
    }
  }
  private triangle(p:number[]){
    const x=Math.min(p[0],p[2],p[4]),y=Math.min(p[1],p[3],p[5])
    const item=this.command(x,y,Math.max(p[0],p[2],p[4])-x,Math.max(p[1],p[3],p[5])-y)
    item.polygon=project(p,this.matrix)
    this.emit(item,this.fillStyle)
  }
  private paint(outline:boolean){
    if(this.#circle){
      const [x,y,r,invert]=this.#circle
      if(invert&&this.#rect){
        const item=this.command(...this.#rect)
        if(r)item.circle=[x,y,-r,0]
        this.emit(item,this.fillStyle)
      }else this.disk(x,y,r,outline,outline?this.strokeStyle:this.fillStyle)
    }else if(this.#rect){
      this.box(this.#rect,this.#radius,outline)
    }
    for(const p of this.#paths){
      const bevel=chamfer(p)
      if(bevel&&!this.dash.length){
        this.box(bevel[0],-bevel[1],outline)
        continue
      }
      if(outline){this.polyline(p);continue}
      if(p.length===6){this.triangle(p);continue}
      if(p.length<6)continue
      const vertices:Vector2[]=[]
      for(let i=0;i<p.length;i+=2)vertices.push(new Vector2(p[i],p[i+1]))
      for(const [a,b,c] of ShapeUtils.triangulateShape(vertices,[])){
        this.triangle([p[2*a],p[2*a+1],p[2*b],p[2*b+1],p[2*c],p[2*c+1]])
      }
    }
  }
  fill(){this.paint(false)}
  stroke(){this.paint(true)}
}
