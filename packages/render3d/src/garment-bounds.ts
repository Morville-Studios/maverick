import type {PointBuffer3D,TriangleIndices3D} from './contact-surface.js'

export type Face={a:number;b:number;c:number;index:number}
type Node={start:number;end:number;left:number;right:number}

export function finitePositions(points:PointBuffer3D){
  for(let i=0;i<points.length;i++)if(!Number.isFinite(points[i]))return false
  return true
}

// Six adjacent doubles per box preserve exact coordinate comparisons.
// The faces appear first, followed by nodes in parent-before-child order.
function merge(boxes:Float64Array,target:number,first:number,last:number){
  let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
  for(let i=first;i<last;i+=6){
    x=Math.min(x,boxes[i])
    y=Math.min(y,boxes[i+1])
    z=Math.min(z,boxes[i+2])
    X=Math.max(X,boxes[i+3])
    Y=Math.max(Y,boxes[i+4])
    Z=Math.max(Z,boxes[i+5])
  }
  boxes[target]=x
  boxes[target+1]=y
  boxes[target+2]=z
  boxes[target+3]=X
  boxes[target+4]=Y
  boxes[target+5]=Z
}

function overlaps(p:Float64Array,i:number,q:Float64Array,j:number){
  return p[i]<=q[j+3]&&p[i+1]<=q[j+4]&&p[i+2]<=q[j+5]&&
    p[i+3]>=q[j]&&p[i+4]>=q[j+1]&&p[i+5]>=q[j+2]
}

export class GarmentBounds {
  private readonly nodes:Node[]=[]
  private readonly faces:Face[]=[]
  private boxes:Float64Array
  private offsets:Uint32Array
  private active?:Uint8Array
  private epoch=0
  // Median splits bound each tree depth by 32. Each pending pair needs two slots.
  private readonly pending=new Uint32Array(130)

  constructor(positions:PointBuffer3D,indices:TriangleIndices3D){
    const count=indices.length/3
    this.offsets=new Uint32Array(indices.length)
    for(let i=0;i<indices.length;i++)this.offsets[i]=indices[i]*3
    this.boxes=new Float64Array(count*6)
    this.boundFaces(positions)
    const order=Array.from({length:count},(_,i)=>6*i)
    this.nodes.push({start:0,end:count,left:0,right:0})
    this.split(0,order)
    for(let i=0;i<count;i++){
      const j=order[i]/2
      const a=indices[j],b=indices[j+1],c=indices[j+2]
      this.faces.push({a,b,c,index:j/3})
      this.offsets[3*i]=3*a
      this.offsets[3*i+1]=3*b
      this.offsets[3*i+2]=3*c
    }
    this.boxes=new Float64Array((count+this.nodes.length)*6)
    this.refit(positions)
  }

  // Median split in bind space. Stable tie order matters to sequential corrections.
  private split(id:number,order:number[]){
    const {start,end}=this.nodes[id]
    if(end-start<=4)return
    const p=this.boxes
    let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
    for(let i=start;i<end;i++){
      const j=order[i]
      x=Math.min(x,p[j])
      y=Math.min(y,p[j+1])
      z=Math.min(z,p[j+2])
      X=Math.max(X,p[j+3])
      Y=Math.max(Y,p[j+4])
      Z=Math.max(Z,p[j+5])
    }
    const d=X-x>Y-y&&X-x>Z-z?0:Y-y>Z-z?1:2
    const sorted=order.slice(start,end).sort((a,b)=>p[a+d]+p[a+d+3]-p[b+d]-p[b+d+3])
    for(let i=start;i<end;i++)order[i]=sorted[i-start]
    const mid=(start+end)>>1
    // Siblings stay consecutive so their parent can refit both in a single pass.
    const left=this.nodes.length
    this.nodes.push({start,end:mid,left:0,right:0},{start:mid,end,left:0,right:0})
    this.nodes[id].left=left
    this.nodes[id].right=left+1
    this.split(left,order)
    this.split(left+1,order)
  }

  private boundFaces(p:PointBuffer3D,start=0,end=this.offsets.length/3){
    const b=this.boxes,offsets=this.offsets
    for(let i=3*start,j=6*start;i<3*end;i+=3,j+=6){
      const a=offsets[i],u=offsets[i+1],v=offsets[i+2]
      b[j]=Math.min(p[a],p[u],p[v])
      b[j+1]=Math.min(p[a+1],p[u+1],p[v+1])
      b[j+2]=Math.min(p[a+2],p[u+2],p[v+2])
      b[j+3]=Math.max(p[a],p[u],p[v])
      b[j+4]=Math.max(p[a+1],p[u+1],p[v+1])
      b[j+5]=Math.max(p[a+2],p[u+2],p[v+2])
    }
  }

  refit(positions:PointBuffer3D){
    this.boundFaces(positions)
    const count=this.faces.length
    for(let i=this.nodes.length-1;i>=0;i--){
      const {start,end,left}=this.nodes[i]
      const from=left?count+left:start
      const to=left?from+2:end
      merge(this.boxes,6*(count+i),6*from,6*to)
    }
  }

  // After a full sweep, only pairs touching a changed triangle can become
  // new crossings. Keep both directions for self pairs, including passive faces.
  refitChanged(p:PointBuffer3D,moved:Uint8Array,mergePrevious=false){
    const count=this.faces.length
    const flags=this.active??=new Uint8Array(this.nodes.length)
    if(!mergePrevious&&++this.epoch>255){flags.fill(0);this.epoch=1}
    for(let i=this.nodes.length-1;i>=0;i--){
      const {start,end,left}=this.nodes[i]
      if(left){
        if(flags[left]===this.epoch||flags[left+1]===this.epoch){
          flags[i]=this.epoch
          merge(this.boxes,6*(count+i),6*(count+left),6*(count+left+2))
        }
      }else for(let j=start;j<end;j++){
        const {a,b,c}=this.faces[j]
        if(moved[a]||moved[b]||moved[c]){
          flags[i]=this.epoch
          this.boundFaces(p,start,end)
          merge(this.boxes,6*(count+i),6*start,6*end)
          break
        }
      }
    }
  }

  visit(other:GarmentBounds,check:(f:Face,g:Face)=>void,partial=false){
    const p=this.boxes,q=other.boxes,n=this.faces.length,m=other.faces.length
    const pending=this.pending,self=other===this,flags=this.active,epoch=this.epoch
    let top=0,i=0,j=0
    for(;;){
      const a=this.nodes[i],b=other.nodes[j]
      if((!self||a.start<b.end)&&
        (!partial||flags![i]===epoch||(self&&flags![j]===epoch))&&
        overlaps(p,6*(n+i),q,6*(m+j))){
        if(a.left&&(!b.left||a.end-a.start>=b.end-b.start)){
          pending[top++]=a.right
          pending[top++]=j
          i=a.left
          continue
        }
        if(b.left){
          pending[top++]=i
          pending[top++]=b.right
          j=b.left
          continue
        }
        for(let u=a.start;u<a.end;u++){
          const start=self?Math.max(b.start,u+1):b.start
          if(start>=b.end||!overlaps(p,6*u,q,6*(m+j)))continue
          for(let v=start;v<b.end;v++){
            if(overlaps(p,6*u,q,6*v))check(this.faces[u],other.faces[v])
          }
        }
      }
      if(!top)break
      j=pending[--top]
      i=pending[--top]
    }
  }

  dispose(){
    this.active=undefined
    this.nodes.length=this.faces.length=0
    this.offsets=new Uint32Array()
    this.boxes=new Float64Array()
  }
}
