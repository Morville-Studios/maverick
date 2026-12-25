import {Matrix4,type Object3D,type SkinnedMesh} from 'three'

// Translation is the last addition in Three's parent * local transform.
// Cache the preceding dot product, never a subtraction of world positions.
// Replaying parent-first keeps the original double-precision rounding.
function displacement(world:Matrix4,local:Matrix4,out:Float64Array,i:number){
  const a=world.elements,b=local.elements
  for(let r=0;r<3;r++)out[i+r]=a[r]*b[12]+a[4+r]*b[13]+a[8+r]*b[14]
}

export class ActorMotionRow {
  readonly world:Matrix4
  private readonly steps:Float64Array
  private readonly jointSteps:Float64Array
  private readonly meshStep:number
  private readonly positions:Float64Array

  constructor(root:Object3D,mesh:SkinnedMesh){
    const {bones,boneInverses}=mesh.skeleton
    const indices=new Map<Object3D,number>([[root,0]])
    const nodes:Object3D[]=[]
    function visit(node:Object3D):number{
      const known=indices.get(node)
      if(known!==undefined)return known
      if(!node.parent)throw Error('Detached actor joint')
      visit(node.parent)
      const i=nodes.push(node)*3
      indices.set(node,i)
      return i
    }
    this.world=mesh.matrixWorld.clone()
    this.meshStep=visit(mesh)
    this.jointSteps=new Float64Array(4*bones.length)
    for(let k=0;k<bones.length;k++){
      const bone=bones[k]
      this.jointSteps[4*k]=visit(bone)
      displacement(bone.matrixWorld,boneInverses[k],this.jointSteps,4*k+1)
    }
    this.steps=new Float64Array(4*nodes.length)
    this.positions=new Float64Array(3*(nodes.length+1))
    nodes.forEach((node,k)=>{
      this.steps[k*4]=indices.get(node.parent!)!
      displacement(node.parent!.matrixWorld,node.matrix,this.steps,4*k+1)
    })
  }

  place(x:number,y:number,z:number,data:Float32Array,offset:number){
    const a=this.steps,p=this.positions,b=this.jointSteps
    p[0]=x;p[1]=y;p[2]=z
    for(let i=0,k=3;i<a.length;i+=4,k+=3){
      const parent=a[i]
      p[k]=a[i+1]+p[parent]
      p[k+1]=a[i+2]+p[parent+1]
      p[k+2]=a[i+3]+p[parent+2]
    }
    for(let i=0;i<b.length;i+=4){
      const parent=b[i]
      data[offset+i]=b[i+1]+p[parent]
      data[offset+i+1]=b[i+2]+p[parent+1]
      data[offset+i+2]=b[i+3]+p[parent+2]
    }
    const m=this.meshStep
    return this.world.setPosition(p[m],p[m+1],p[m+2])
  }
}
