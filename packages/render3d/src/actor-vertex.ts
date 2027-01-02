import {BufferAttribute,InstancedInterleavedBuffer,InterleavedBufferAttribute,
  type BufferGeometry,type Matrix3,type Matrix4} from 'three'

// Scan once per batch part. A nonzero weight in any vertex keeps its lane,
// including sparse weights with a zero in an earlier lane.
export function weightLanes(geometry:BufferGeometry){
  const weights=geometry.getAttribute('skinWeight')
  if(!weights||weights.itemSize!==4)return 15
  let mask=0
  for(let i=0;i<weights.count&&mask!==15;i++)
    for(let k=0;k<4;k++)if(weights.getComponent(i,k)!==0)mask|=1<<k
  return mask
}

export function rigidWeights(geometry:BufferGeometry){
  const w=geometry.getAttribute('skinWeight')
  if(!w||w.itemSize!==4)return false
  for(let i=0;i<w.count;i++)if(w.getX(i)!==1||w.getY(i)!==0||w.getZ(i)!==0||w.getW(i)!==0)return false
  return true
}

export function translationOnly(matrix:Matrix4){
  const e=matrix.elements
  for(let i=0;i<12;i++)if(e[i]!==+(i%5===0))return false
  return e[15]===1
}

// Immutable GLB attributes are shared by all instances. A mask costs one
// additional vertex input alongside the ten reserved for instance data.
export function morphMask(geometry:BufferGeometry,limit=6){
  const morphs=geometry.morphAttributes
  if(!geometry.morphTargetsRelative||Object.keys(geometry.attributes).length>=limit||
    (morphs.position?.length??0)<4)return
  // Three supplies alpha 1 for RGB morphs, even when their RGB delta is zero.
  if(geometry.attributes.color?.itemSize===4&&morphs.color?.some(c=>c.itemSize!==4))return
  const mask=new Uint8Array(geometry.attributes.position.count)
  let remaining=mask.length
  for(const channels of Object.values(morphs))for(const attr of channels??[]){
    if(attr.count!==mask.length)return
    for(let i=0;i<mask.length;i++){
      if(mask[i])continue
      for(let k=0;k<attr.itemSize;k++)if(attr.getComponent(i,k)!==0){
        mask[i]=1
        if(!--remaining)return
        break
      }
    }
  }
  return new BufferAttribute(mask,1)
}

// A shared pose row already contains the linear part of each joint. Only
// the last column depends on actor position. Match Matrix4.multiplyMatrices
// operation order and round once at the Float32 texture boundary.
export function writeJointTranslation(data:Float32Array,i:number,world:Matrix4,inverse:Matrix4){
  const a=world.elements,b=inverse.elements
  for(let r=0;r<3;r++){
    data[i+r]=a[r]*b[12]+a[4+r]*b[13]+a[8+r]*b[14]+a[12+r]*b[15]
  }
}

// Two affine transforms and a normal matrix. Columns are stored in the
// same order as Three uniforms. All opaque parts share a single upload.
export class InstanceTransforms {
  private readonly buffer:InstancedInterleavedBuffer
  private readonly translations:InstancedInterleavedBuffer
  constructor(count:number){
    this.translations=new InstancedInterleavedBuffer(new Float32Array(8*count),8)
    this.buffer=new InstancedInterleavedBuffer(new Float32Array(36*count),36)
  }
  attach(geometry:BufferGeometry){
    geometry.setAttribute('shiftBind',new InterleavedBufferAttribute(this.translations,4,0))
    geometry.setAttribute('shiftView',new InterleavedBufferAttribute(this.translations,4,4))
    for(let i=0;i<9;i++)
      geometry.setAttribute('cast'+i,new InterleavedBufferAttribute(this.buffer,4,i*4))
  }
  set(index:number,inverse:Matrix4,view:Matrix4,normal:Matrix3,row:number){
    const a=this.buffer.array,start=index*36
    for(let col=0;col<4;col++)for(let j=0;j<3;j++){
      const pos=start+3*col+j
      a[pos]=inverse.elements[4*col+j]
      a[pos+12]=view.elements[4*col+j]
    }
    normal.toArray(a,start+24)
    a[start+33]=row
  }
  shift(index:number,inverse:Matrix4,view:Matrix4,row:number){
    const a=this.translations.array,start=index*8
    a[start]=row
    for(let k=0;k<3;k++){
      a[start+k+1]=inverse.elements[k+12]
      a[start+k+5]=view.elements[k+12]
    }
  }
  shape(index:number,slot:number){this.translations.array[index*8+4]=slot}
  commit(shift=false){(shift?this.translations:this.buffer).needsUpdate=true}
}

// Affine matrices have a constant last row. Use the spare components
// for translation so each joint costs three texture reads.
export function writeAffinePalette(data:Float32Array,offset:number,palette:Float32Array,bones:number){
  for(let base=0;base<bones*16;base+=16){
    for(let axis=0;axis<3;axis++){
      const i=base+axis*4
      data[offset++]=palette[i]
      data[offset++]=palette[i+1]
      data[offset++]=palette[i+2]
      data[offset++]=palette[base+12+axis]
    }
  }
  return offset
}
