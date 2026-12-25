import {cross,dot,offset,sub,type XY,type Outline2D} from './ShapeContact2D';
const eps=1e-9;
/** Fraction along a finite ray. A parallel, coincident edge contributes no crossing. */
export function edgeFraction2D(a:XY,b:XY,c:XY,d:XY){
  const x=b.x-a.x,y=b.y-a.y,u=d.x-c.x,v=d.y-c.y,det=x*v-y*u;
  if(Math.abs(det)<eps)return Infinity;
  const t=((c.x-a.x)*v-(c.y-a.y)*u)/det,s=((c.x-a.x)*y-(c.y-a.y)*x)/det;
  return t>=0&&t<=1&&s>=0&&s<=1?t:Infinity;
}
function inside(p:XY,ring:Outline2D,border:boolean){
  let odd=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[i],b=ring[j];
    if(Math.abs(cross(sub(p,a),sub(p,b)))<eps&&dot(sub(p,a),sub(p,b))<=0)return border;
    if((a.y>p.y)!==(b.y>p.y)&&p.x<a.x+(p.y-a.y)*(b.x-a.x)/(b.y-a.y))odd=!odd;
  }
  return odd;
}
const distance=(a:XY,b:XY)=>Math.hypot(a.x-b.x,a.y-b.y);
type Edge={index:number;cost:number};
/** Exact visibility paths on simple polygon domains. Use clearance-expanded holes for wide agents. */
export class PolygonMesh2D {
  private readonly vertices:XY[]=[];
  private readonly rings:Outline2D[];
  private readonly links:Edge[][];
  constructor(outer:Outline2D,holes:readonly Outline2D[]=[]){
    this.rings=[outer,...holes].map(r=>{
      if(r.length<3||r.some(p=>!Number.isFinite(p.x+p.y)))throw RangeError('Invalid boundary');
      const points=r.map(({x,y})=>({x,y}));
      this.vertices.push(...points);
      return points;
    });
    this.links=this.vertices.map(()=>[]);
    this.vertices.forEach((a,i)=>{
      for(let j=0;j<i;j++){
        const b=this.vertices[j];
        if(!this.visible(a,b))continue;
        const cost=distance(a,b);
        this.links[i].push({index:j,cost});
        this.links[j].push({index:i,cost});
      }
    });
  }
  contains(p:XY){return this.rings.every((r,i)=>inside(p,r,i===0)===(i===0));}
  visible(a:XY,b:XY){
    if(!this.contains(a)||!this.contains(b))return false;
    const cuts=[0,1],d=sub(b,a);
    for(const ring of this.rings)for(let i=0;i<ring.length;i++){
      const t=edgeFraction2D(a,b,ring[i],ring[(i+1)%ring.length]);
      if(t>0&&t<1)cuts.push(t);
    }
    cuts.sort((x,y)=>x-y);
    for(let i=1;i<cuts.length;i++)
      if(cuts[i]-cuts[i-1]>eps&&!this.contains(offset(a,d,(cuts[i-1]+cuts[i])/2)))return false;
    return true;
  }
  findPath(start:XY,end:XY):XY[]{
    if(!this.contains(start)||!this.contains(end))return [];
    if(this.visible(start,end))return [start,end];
    const n=this.vertices.length,done=new Set<number>(),parents=this.vertices.map(()=>-1);
    const costs=this.vertices.map(p=>this.visible(start,p)?distance(start,p):Infinity);
    let best=Infinity,last=-1;
    while(done.size<n){
      let i=-1,min=best;
      costs.forEach((v,j)=>{if(v<min&&!done.has(j)){i=j;min=v;}});
      if(i<0)break;
      done.add(i);
      const total=min+distance(this.vertices[i],end);
      if(total<best&&this.visible(this.vertices[i],end)){best=total;last=i;}
      for(const {index,cost} of this.links[i])if(costs[index]>min+cost){
        costs[index]=min+cost; parents[index]=i;
      }
    }
    if(last<0)return [];
    const path=[end];
    for(let i=last;i>=0;i=parents[i])path.push({...this.vertices[i]});
    return [...path,start].reverse();
  }
}
