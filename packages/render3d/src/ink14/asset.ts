import {assetHash} from '../cast-library.js'
import {preflight} from '../preflight.js'
import type {InkGuides} from './settings.js'

const roles=['face','eyes','lids','brows','lashes','nose','lips','teeth','interior','hair','hands','fingers','clothing','folds','seams','accessories']
const guides=['iris','glint','jaw','aperture','decoration','boundary','sheen','lashRoot']
const allowed=new Map([['eyes',3],['skin',12],['accessories',16],['seams',32],['lashes',128]])
type Intent='auto'|'emphasize'|'suppress'
const valid=(v:unknown)=>v==='emphasize'||v==='suppress'||v==='auto'
export interface InkBinding {
  id:string
  maskId:string
  material?:string
  profile:'clean'|'detailed'
  role:string
  emphasis:Readonly<Record<string,Intent>>
  mask:Float32Array
  crease?:Float32Array
  hairGroup?:Float32Array
  band?:Float32Array
  guide?:Float32Array
  flow?:'TEXCOORD_0.v+'
}

/** Decode unnormalized primitive rows without changing the GLB or attaching
 * authoring metadata to Three materials. The original revision remains the key. */
export async function readInkAsset(bytes:ArrayBuffer){
  const meta=preflight(bytes,{metadata:true}).metadata!
  const doc=meta.document,data=new DataView(bytes)
  const asset=await assetHash(bytes),bindings:InkBinding[]=[],diagnostics:string[]=[]
  for(const [m,mesh] of doc.meshes.entries())for(const [p,primitive] of mesh.primitives.entries()){
    const id=asset+'#/meshes/'+m+'/primitives/'+p
    const extras=(primitive as {extras?:{avatariumInk?:Record<string,unknown>}}).extras?.avatariumInk
    if(!extras)continue
    if(extras.version!==1){diagnostics.push(id+' unsupported ink version');continue}
    const {role,profile,guidePolicyVersion}=extras
    const emphasis=extras.emphasis as Record<string,Intent>
    const clean=profile==='clean'
    if(typeof role!=='string'||!roles.includes(role)&&role!=='skin'||
      !clean&&profile!=='detailed'||extras.visibleOnly!==true||extras.hair!=='groupSilhouette'||
      extras.cloth!==(clean?'silhouetteAndMajorFolds':'constructionAndFolds')||
      extras.highlights!==(clean?'grouped':'strandGroups')||
      JSON.stringify(extras.ignore)!=='["topology","uv","hairCard","hidden"]'||
      !roles.every(r=>valid(emphasis?.[r]))||
      guidePolicyVersion===1&&!guides.every(r=>valid(emphasis[r])||r==='lashRoot'&&emphasis[r]===undefined))
      throw Error('Invalid ink policy '+id)
    const unknownPolicy=guidePolicyVersion!==undefined&&guidePolicyVersion!==1
    if(unknownPolicy)diagnostics.push(id+' unsupported guide policy')
    const at=primitive.attributes,count=doc.accessors[at.POSITION].count
    function read(key:string){
      const index=at[key],a=doc.accessors[index]
      if(!a||a.type!=='SCALAR'||a.normalized||a.componentType!==5126||a.count!==count||a.sparse||
        Object.values(at).filter(v=>v===index).length!==1)throw Error('Invalid ink accessor '+key)
      const v=doc.bufferViews[a.bufferView]
      const start=meta.binary.offset+(v.byteOffset??0)+(a.byteOffset??0)
      const rows=new Float32Array(count)
      for(let i=0;i<count;i++)rows[i]=data.getFloat32(start+i*(v.byteStride??4),true)
      return rows
    }
    const mask=read('_AVA_INK')
    const bit=1<<roles.indexOf(role)
    if(!mask.every(v=>Number.isInteger(v)&&v>=0&&v<=65535&&(role==='skin'?
      !(v&~(1|4|8|32|64|1024|2048))&&(!(v&2048)||!!(v&1024)):v===bit)))
      throw Error('Invalid ink mask '+id)
    const b:InkBinding={id,maskId:await assetHash(mask.buffer),role,profile,emphasis:{...emphasis},mask}
    if(primitive.material!==undefined)b.material=asset+'#/materials/'+primitive.material
    for(const [key,attribute] of [['crease','_AVA_CREASE'],['hairGroup','_AVA_HAIR_GROUP'],
      ['band','_AVA_BAND'],['guide','_AVA_GUIDE']] as const){
      const version=extras[key+'Version']
      if(version===undefined)continue
      if(version!==1){diagnostics.push(id+' unsupported '+key+' version');continue}
      if(unknownPolicy&&(key==='guide'||key==='band'))continue
      if(key==='band'&&extras.hairGroupVersion!==undefined&&extras.hairGroupVersion!==1){
        diagnostics.push(id+' unavailable band without recognized hair groups')
        continue
      }
      const rows=read(attribute)
      const bits=allowed.get(role)
      if(key==='guide'){
        if(guidePolicyVersion!==1||!bits||!rows.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=bits&&!(v&~bits)&&
          v!==2&&(!(v&4)||!!(mask[i]&1))&&(!(v&8)||!!(mask[i]&64))&&(!(v&128)||valid(emphasis.lashRoot))))
          throw Error('Invalid ink guides '+id)
      }else if(key==='band'){
        if(guidePolicyVersion!==1||!b.hairGroup||extras.flow!=='TEXCOORD_0.v+'||
          at.TEXCOORD_0===undefined||!rows.every((v,i)=>v>=0&&v<=1&&(!v||b.hairGroup![i]>0)))
          throw Error('Invalid ink band '+id)
        b.flow='TEXCOORD_0.v+'
      }else if(role!==(key==='crease'?'folds':'hair')||!rows.every(v=>Number.isInteger(v)&&Math.abs(v)<=65535))
        throw Error('Invalid signed ink rows '+id)
      b[key]=rows
    }
    bindings.push(b)
  }
  return {asset,bindings,diagnostics}
}

/** Adjacent deformed rows only. IDs never cross primitive or instance boundaries. */
export function inkCreases(b:InkBinding,indices:ArrayLike<number>){
  const edges:[number,number,number][]=[]
  if(!b.crease)return edges
  const seen=new Set<number>()
  if(indices.length%3)throw RangeError('Expected triangle indices')
  for(let i=0;i<indices.length;i+=3)for(let k=0;k<3;k++){
    const a=indices[i+k],c=indices[i+(k+1)%3]
    if(!Number.isInteger(a)||a<0||a>=b.mask.length)throw RangeError('Invalid ink index')
    const id=b.crease[a],key=Math.min(a,c)*b.mask.length+Math.max(a,c)
    if(id&&a!==c&&b.crease[c]===id&&!seen.has(key)){
      seen.add(key)
      edges.push([a,c,id])
    }
  }
  return edges
}

/** Registered continuous UVs in reference pixels, top-left output order.
 * Supply unwrapped coordinates on the projected, deformed primitive. */
export interface InkSurface {
  width:number
  uv:Float32Array
  /** Match InkSettings.anchor. In surface space positive V is already the second axis. */
  anchor?:'output'|'surface'
}

function flowAngles({width,uv,anchor}:InkSurface,lock:Int32Array){
  const result=new Float32Array(lock.length)
  for(let i=0;i<lock.length;i++){
    const id=lock[i]
    if(!id)continue
    const x=i%width
    const dx=x<width-1&&lock[i+1]===id?1:x&&lock[i-1]===id?-1:0
    const dy=lock[i+width]===id?1:lock[i-width]===id?-1:0
    if(!dx||!dy)continue
    const k=2*i,a=k+2*dx,b=k+2*dy*width
    const ux=dx*(uv[a]-uv[k]),vx=dx*(uv[a+1]-uv[k+1])
    const uy=dy*(uv[b]-uv[k]),vy=dy*(uv[b+1]-uv[k+1])
    const det=ux*vy-vx*uy
    if(Math.abs(det)>1e-8*Math.hypot(ux,vx)*Math.hypot(uy,vy))
      result[i]=anchor==='surface'?Math.PI/2:Math.atan2(ux/det,-uy/det)
  }
  return result
}

/** Map independently registered visible rows to generic controls. Row -1 means
 * no visible sample. A region is not a traced stroke. Supply selective marks separately. */
export function inkGuides(b:InkBinding,rows:Int32Array,overrides:Readonly<Record<string,Intent>>={},group=1,
  surface?:InkSurface):InkGuides{
  if(surface&&(!Number.isSafeInteger(surface.width)||surface.width<=0||rows.length%surface.width||
    surface.anchor!==undefined&&surface.anchor!=='output'&&surface.anchor!=='surface'||
    !(surface.uv instanceof Float32Array)||surface.uv.length!==rows.length*2||!surface.uv.every(Number.isFinite)))
    throw RangeError('Invalid projected UV map')
  if(!Number.isInteger(group)||group<=0||group>0xffffffff||
    Object.entries(overrides).some(([k,v])=>![...roles,...guides].includes(k)||!valid(v)))
    throw Error('Invalid ink override')
  const choice={...b.emphasis,...overrides}
  const suppress=new Uint8Array(rows.length),weight=new Float32Array(rows.length).fill(1)
  const groups=new Uint32Array(rows.length),white=new Uint8Array(rows.length)
  const lock=b.hairGroup&&new Int32Array(rows.length)
  const primaries=new Set<number>()
  if(b.hairGroup)for(const id of b.hairGroup)if(id>0)primaries.add(id)
  for(let j=0;j<rows.length;j++){
    const i=rows[j]
    if(i===-1)continue
    if(i<0||i>=b.mask.length)throw RangeError('Invalid projected row')
    let priority=-1,mode:Intent='auto'
    function choose(name:string,rank:number){
      const v=choice[name]
      if(v&&v!=='auto'&&(rank>priority||rank===priority&&v==='suppress')){priority=rank;mode=v}
    }
    for(let k=0;k<roles.length;k++)if(b.mask[i]&(1<<k))choose(roles[k],k===11?2:k===0?0:1)
    if((mode as Intent)!=='suppress')
      for(let k=0;k<guides.length;k++)if((b.guide?.[i]??0)&(1<<k))choose(guides[k],3)
    if((mode as Intent)==='suppress')suppress[j]=255
    if((mode as Intent)==='emphasize')weight[j]=1
    else if(priority<0&&b.profile==='clean')weight[j]=.8
    if(b.role==='hair')groups[j]=group
    if(lock){
      const id=b.hairGroup![i]
      if(primaries.has(Math.abs(id)))lock[j]=id
    }
    if(b.band&&choice.sheen!=='suppress'&&!suppress[j])white[j]=Math.round(255*b.band[i])
  }
  const flow=surface&&lock&&b.flow==='TEXCOORD_0.v+'?flowAngles(surface,lock):undefined
  return {suppress,weight,group:groups,white,lock,flow,surface:surface?.uv.slice()}
}
