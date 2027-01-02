/** Narrow, self-contained GLB 2 profile used by Avatarium. No external resource requests. */
export interface GLBDocument3D {
  asset: { version: string }
  extensionsRequired?: string[]
  extensionsUsed?: string[]
  buffers: { uri?: string, byteLength: number }[]
  bufferViews: { buffer: number, byteLength: number, byteOffset?: number, byteStride?: number }[]
  accessors: { bufferView: number, type: string, componentType: number, count: number,
    byteOffset?: number, sparse?: {count:number,indices:{bufferView:number,componentType:number,byteOffset?:number},
      values:{bufferView:number,byteOffset?:number}}, normalized?: boolean }[]
  images?: { name?:string, uri?: string, bufferView: number, mimeType: string }[]
  textures?: { source: number, sampler?: number }[]
  samplers?: unknown[]
  materials?: Record<string, unknown>[]
  meshes: { name?:string, extras?:{targetNames?:string[]}, primitives: { attributes: Record<string, number>, indices?: number, material?: number, targets?: Record<string,number>[] }[] }[]
  nodes: { name?:string, translation?:number[], rotation?:number[], scale?:number[], matrix?:number[], children?: number[], mesh?: number, skin?: number }[]
  skins?: { name?:string, extras?:{avatarium?:GLBRig3D}, joints: number[], skeleton?: number, inverseBindMatrices?: number }[]
  scene?: number
  scenes: { nodes: number[] }[]
  animations?: { name?:string, samplers: { input: number, output: number, interpolation?:string }[],
    channels: { sampler: number, target: { node: number, path:string } }[] }[]
}

export interface GLBRig3D {
  id:string
  version:string|number
  joints:readonly {name:string,parent:string|null}[]
  sockets:Readonly<Record<string,string>>
}

function check(ok: unknown, feature: string): asserts ok {
  if (!ok) throw new Error('Invalid or unsupported GLB ' + feature)
}
function natural(n: number) { return Number.isSafeInteger(n) && n >= 0 }
function ref<T>(items: T[] | undefined, index: number, label: string): T {
  check(Array.isArray(items) && natural(index) && index < items.length, label + ' index ' + index)
  return items[index]
}

export function readGLBContainer(bytes: ArrayBuffer) {
  const data = new DataView(bytes)
  const u32 = (i: number) => data.getUint32(i, true)
  check(bytes.byteLength >= 32 && u32(0) === 0x46546c67 && u32(4) === 2, 'header')
  check(u32(8) === bytes.byteLength, 'file size')
  const bin = 28 + u32(12)
  check(bin <= bytes.byteLength && bin % 4 === 0 && u32(16) === 0x4e4f534a, 'JSON chunk')
  check(u32(bin - 4) === 0x004e4942 && bin + u32(bin - 8) === bytes.byteLength &&
    bytes.byteLength % 4 === 0, 'binary chunk')
  const doc: GLBDocument3D = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(new Uint8Array(bytes,20,bin-28)))
  check(doc?.asset?.version === '2.0', 'asset version')
  return {doc,bin,data}
}

/** When requested the validated document is returned with its unpadded binary
 * range in the caller's original bytes. Treat both as one immutable snapshot. */
export function preflight(bytes: ArrayBuffer, {metadata = false} = {}) {
  const {doc,bin,data}=readGLBContainer(bytes)
  check(!doc.extensionsRequired?.length, 'required extensions ' + doc.extensionsRequired)
  check(doc.buffers?.length === 1 && doc.buffers[0].uri === undefined, 'external buffer')
  const size = doc.buffers[0].byteLength
  check(natural(size) && Math.ceil(size/4)*4 === bytes.byteLength-bin, 'buffer size')
  for (const v of doc.bufferViews) {
    const offset = v.byteOffset ?? 0
    check(v.buffer === 0 && natural(offset) && natural(v.byteLength) && v.byteLength > 0 &&
      offset + v.byteLength <= size, 'buffer view bounds')
  }
  const widths = new Map([[5120,1],[5121,1],[5122,2],[5123,2],[5125,4],[5126,4]])
  const components = new Map([['SCALAR',1],['VEC2',2],['VEC3',3],['VEC4',4],['MAT4',16]])
  // Avatarium lossless exports omit the dense base for sparse morph deltas.
  // Never treat sparse data as a dense skin palette, index or animation stream.
  const morphCounts=new Map<number,number>()
  const dense=new Set<number>()
  for(const mesh of doc.meshes)for(const p of mesh.primitives){
    for(const id of Object.values(p.attributes))dense.add(id)
    if(p.indices!==undefined)dense.add(p.indices)
    for(const target of p.targets??[])for(const [key,id] of Object.entries(target)){
      check(['POSITION','NORMAL'].includes(key),'morph attribute')
      const a=ref(doc.accessors,id,'morph target')
      const vertices=ref(doc.accessors,p.attributes.POSITION,'morph base').count
      check(a.count===vertices && a.type==='VEC3' && a.componentType===5126,'morph layout')
      morphCounts.set(id,vertices)
    }
  }
  for(const clip of doc.animations??[])for(const s of clip.samplers){dense.add(s.input);dense.add(s.output)}
  let expanded=0
  const accessors = doc.accessors.map((a,id) => {
    if(a.sparse){
      const {count,indices,values}=a.sparse
      check(!dense.has(id)&&morphCounts.has(id)&&a.bufferView===undefined&&!a.byteOffset&&
        natural(count)&&count>0&&count<=a.count,'sparse morph layout')
      expanded+=a.count*12
      check(expanded<=512*1024*1024,'sparse expansion budget')
      const read=(range:{bufferView:number,byteOffset?:number},step:number,align:number)=>{
        const v=ref(doc.bufferViews,range.bufferView,'sparse view')
        const off=range.byteOffset??0,start=bin+(v.byteOffset??0)+off
        check(!v.byteStride&&natural(off)&&start%align===0&&off+step*count<=v.byteLength,'sparse bounds')
        return start
      }
      const n=widths.get(indices.componentType)
      check(n&&[5121,5123,5125].includes(indices.componentType),'sparse indices')
      const start=read(indices,n,n),valuesAt=read(values,12,4)
      let last=-1
      for(let i=0;i<count;i++){
        const pos=start+i*n
        const index=n===1?data.getUint8(pos):n===2?data.getUint16(pos,true):data.getUint32(pos,true)
        check(index>last && index<a.count,'sparse index order')
        last=index
        for(let k=0;k<3;k++)check(Number.isFinite(data.getFloat32(valuesAt+12*i+4*k,true)),'sparse delta')
      }
      return {...a,start:0,stride:12,width:4}
    }
    const view = ref(doc.bufferViews,a.bufferView,'accessor buffer view')
    const width = widths.get(a.componentType), count = components.get(a.type)
    check(width && count && !a.sparse && natural(a.count) && a.count > 0, 'accessor layout')
    const offset = a.byteOffset ?? 0, stride = view.byteStride ?? width*count
    const start = bin + (view.byteOffset ?? 0) + offset
    check(natural(offset) && start % width === 0 && natural(stride) && stride >= width*count &&
      stride % width === 0 && offset + (a.count-1)*stride + width*count <= view.byteLength, 'accessor bounds')
    if(morphCounts.has(id))for(let i=0;i<a.count;i++)for(let k=0;k<3;k++)
      check(Number.isFinite(data.getFloat32(start+stride*i+4*k,true)),'morph delta')
    return {...a,start,stride,width}
  })
  for (const img of doc.images ?? []) {
    check(img.uri === undefined && ['image/png','image/jpeg'].includes(img.mimeType), 'external or unsupported image')
    ref(doc.bufferViews,img.bufferView,'image buffer view')
  }
  for (const tex of doc.textures ?? []) {
    ref(doc.images,tex.source,'texture image')
    if (tex.sampler !== undefined) ref(doc.samplers,tex.sampler,'texture sampler')
  }
  for (const mat of doc.materials ?? []) {
    const ext=mat.extensions as Record<string,unknown>|undefined
    for (const group of [mat,mat.pbrMetallicRoughness ?? {},ext?.KHR_materials_clearcoat??{},ext?.KHR_materials_iridescence??{}]) {
      for (const [key,info] of Object.entries(group)) {
        if (key.endsWith('Texture')) ref(doc.textures,(info as {index:number})?.index,key)
      }
    }
  }

  check(doc.scenes.length === 1,'multiple scenes')
  const parents = new Map<number,number>()
  doc.nodes.forEach((n,i) => {
    for (const child of n.children ?? []) {
      ref(doc.nodes,child,'child')
      check(!parents.has(child), 'multiple parents')
      parents.set(child,i)
    }
  })
  const visited = new Set<number>()
  const visit = (i: number, depth: number) => {
    ref(doc.nodes,i,'node')
    check(depth < 256 && !visited.has(i),'cyclic or deep hierarchy')
    visited.add(i)
    for (const child of doc.nodes[i].children ?? []) visit(child,depth+1)
  }
  for (const root of ref(doc.scenes,doc.scene ?? 0,'scene').nodes) {
    check(!parents.has(root),'scene root')
    visit(root,0)
  }
  check(visited.size === doc.nodes.length,'detached or cyclic hierarchy')
  for (const skin of doc.skins ?? []) {
    check(skin.joints.length && new Set(skin.joints).size === skin.joints.length,'skin joints')
    for (const joint of skin.joints) check(visited.has(joint),'skin joint node ' + joint)
    if (skin.skeleton !== undefined) check(visited.has(skin.skeleton),'skeleton root')
    if (skin.inverseBindMatrices !== undefined) {
      const a = ref(accessors,skin.inverseBindMatrices,'bind matrices')
      check(a.type === 'MAT4' && a.componentType === 5126 && a.count === skin.joints.length,'bind matrices')
    }
  }
  for (const node of doc.nodes) {
    const skin = node.skin === undefined ? undefined : ref(doc.skins,node.skin,'skin')
    if (node.mesh === undefined) continue
    for (const p of ref(doc.meshes,node.mesh,'mesh').primitives) {
      if (p.material !== undefined) ref(doc.materials,p.material,'material')
      if (p.indices !== undefined) ref(accessors,p.indices,'indices')
      const vertices = ref(accessors,p.attributes.POSITION,'POSITION').count
      for (const [attr,id] of Object.entries(p.attributes))
        check(ref(accessors,id,attr).count === vertices,attr+' count')
      if (!skin) continue
      const joints = ref(accessors,p.attributes.JOINTS_0,'JOINTS_0')
      const weights = ref(accessors,p.attributes.WEIGHTS_0,'WEIGHTS_0')
      check(weights.type === 'VEC4' && joints.type === 'VEC4' && !joints.normalized &&
        [5121,5123].includes(joints.componentType), 'joint layout')
      const float = weights.componentType === 5126
      check(float ? !weights.normalized : weights.normalized && [5121,5123].includes(weights.componentType),
        'weight layout')
      for (let i=0; i<vertices; i++) {
        let total = 0
        for (let k=0; k<4; k++) {
          const offset = joints.start + i*joints.stride + k*joints.width
          const bone = joints.width === 1 ? data.getUint8(offset) : data.getUint16(offset,true)
          check(bone < skin.joints.length, 'JOINTS_0 palette index')
          const lane = weights.start + i*weights.stride + k*weights.width
          const weight = float ? data.getFloat32(lane,true) :
            weights.width === 1 ? data.getUint8(lane)/255 : data.getUint16(lane,true)/65535
          check(Number.isFinite(weight) && weight >= 0 && weight <= 1, 'skin weight')
          total += weight
        }
        check(Math.abs(total-1) < 0.01, 'skin weight sum')
      }
    }
  }
  for (const clip of doc.animations ?? []) {
    for (const s of clip.samplers) {
      ref(accessors,s.input,'animation input')
      ref(accessors,s.output,'animation output')
    }
    for (const ch of clip.channels) {
      ref(clip.samplers,ch.sampler,'animation sampler')
      check(visited.has(ch.target.node),'animation target')
    }
  }
  const clips=(doc.animations??[]).map((clip,i)=>clip.name || 'animation_'+i)
  check(new Set(clips).size===clips.length,'duplicate animation name')
  const skins=(doc.skins??[]).map((skin,index)=>{
    const joints=skin.joints.map(i=>doc.nodes[i].name??null)
    const rig=skin.extras?.avatarium
    if(rig!==undefined){
      const label='skin '+index+' rig '
      check(rig && typeof rig.id==='string' && rig.id && (typeof rig.version==='string' ? rig.version : Number.isSafeInteger(rig.version)),
        label+'identity')
      check(Array.isArray(rig.joints) && rig.joints.length>0 && rig.joints.length<=joints.length,label+'binding')
      const names=new Set<string>()
      for(const [i,j] of rig.joints.entries()){
        const parent=parents.get(skin.joints[i])
        check(j && typeof j.name==='string' && j.name && !names.has(j.name) && j.name===joints[i] &&
          (j.parent===null ? parent===undefined||!skin.joints.includes(parent) :
            parent!==undefined && doc.nodes[parent].name===j.parent && skin.joints.includes(parent)),label+'binding at '+i)
        names.add(j.name)
      }
      check(rig.sockets && typeof rig.sockets==='object' && !Array.isArray(rig.sockets),label+'sockets')
      for(const [socket,target] of Object.entries(rig.sockets))
        check(socket && typeof target==='string' && joints.includes(target),label+'socket '+socket)
    }
    return {name:skin.name,joints,rig}
  })
  if(!metadata)return {clips}
  const morphs=new Set<string>()
  for(const mesh of doc.meshes){
    const names=mesh.extras?.targetNames
    if(names!==undefined){
      check(Array.isArray(names)&&names.every(n=>typeof n==='string'&&n)&&new Set(names).size===names.length &&
        mesh.primitives.every(p=>(p.targets?.length??0)===names.length),'morph names on '+mesh.name)
      for(const name of names)morphs.add(name)
    }
  }
  return {clips,metadata:{document:doc,skins,morphs:[...morphs],json:{offset:20,length:bin-28},binary:{offset:bin,length:size}}}
}
