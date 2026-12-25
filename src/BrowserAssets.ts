import {dependencyOrder} from './DependencyOrder';
import {contentDigest,type CatalogAsset,type ContentPack} from './ContentCatalog';

export interface BrowserAssetSource {
  id:string;
  path:string;
  data:Uint8Array;
  dependencies?:readonly string[];
  labels?:readonly string[];
  /** Supply uncompressed RGBA pixels in row-major order for variant generation. */
  texture?:{width:number;height:number};
}
export interface BrowserVariant {
  id:string;
  format:'rgba8'|'rgb565';
  scale:1|.5|.25;
}
export interface BrowserBuildDiagnostic {
  resourceId:string;
  path:string;
  message:string;
  recovery:string;
}
export class BrowserAssetError extends Error {
  constructor(readonly diagnostic:BrowserBuildDiagnostic){
    super(diagnostic.path+' ('+diagnostic.resourceId+'): '+diagnostic.message+'. '+diagnostic.recovery);
    Object.setPrototypeOf(this,BrowserAssetError.prototype);
  }
}
function fail(a:BrowserAssetSource,message:string,recovery:string):never{
  throw new BrowserAssetError({resourceId:a.id,path:a.path,message,recovery});
}

function textureBytes(a:BrowserAssetSource,v:BrowserVariant){
  const {width:w,height:h}=a.texture!;
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h*4!==a.data.length)
    fail(a,'Invalid RGBA byte count','Supply width × height × 4 bytes or correct the source dimensions');
  const stride=1/v.scale,cols=Math.ceil(w/stride),rows=Math.ceil(h/stride);
  const pixels=new Uint8Array(cols*rows*(v.format==='rgba8'?4:2));
  let out=0;
  for(let y=0;y<h;y+=stride)for(let x=0;x<w;x+=stride){
    const sums=[0,0,0,0];
    let count=0;
    for(let i=y;i<Math.min(y+stride,h);i++)for(let j=x;j<Math.min(x+stride,w);j++){
      const p=(i*w+j)*4;
      for(let k=0;k<4;k++)sums[k]+=a.data[p+k];
      count++;
    }
    const [r,g,b,alpha]=sums.map(value=>Math.round(value/count));
    if(v.format==='rgba8'){
      pixels.set([r,g,b,alpha],out);out+=4;
    }else{
      const bits=(r>>3)<<11|(g>>2)<<5|(b>>3);
      pixels[out++]=bits&255;pixels[out++]=bits>>>8;
    }
  }
  return {pixels,width:cols,height:rows};
}
export interface BrowserAssetOutput extends CatalogAsset {
  texture?:{format:BrowserVariant['format'];width:number;height:number};
  /** Includes the ordered dependency hashes for incremental invalidation. */
  buildHash:string;
}
interface BuildEntry {source:string;entry:BrowserAssetOutput}
const hashJSON=(value:unknown)=>contentDigest(new TextEncoder().encode(JSON.stringify(value)));

/** Reuse one instance across builds. The sink receives changed outputs only, in dependency order. */
export class BrowserAssetBuilder {
  private cache=new Map<string,Map<string,BuildEntry>>();
  async build(sources:readonly BrowserAssetSource[],variant:BrowserVariant,
    write:(output:BrowserAssetOutput,bytes:Uint8Array)=>void|Promise<void>){
    if(!/^[\w.-]+$/.test(variant.id)||variant.id==='..'||variant.id==='.'||
       !['rgb565','rgba8'].includes(variant.format)||![1,.5,.25].includes(variant.scale))throw Error('Invalid browser variant');
    const seen=new Set<string>();
    for(const a of sources){
      if(!a.id||seen.has(a.id))fail(a,'Duplicate or empty asset ID','Choose a unique asset ID');
      seen.add(a.id);
    }
    for(const a of sources)for(const id of a.dependencies??[])if(!seen.has(id))
      fail(a,'Missing dependency '+id,'Add the dependent asset or correct its ID');
    const {order}=dependencyOrder(sources,a=>a.id,a=>a.dependencies??[]);
    const previous=this.cache.get(variant.id);
    const next=new Map<string,BuildEntry>(),rebuilt:string[]=[];
    const hashes=await Promise.all(order.map(a=>contentDigest(a.data)));
    for(let i=0;i<order.length;i++){
      const a=order[i],old=previous?.get(a.id);
      const source=JSON.stringify([a.id,hashes[i],a.path,a.labels,a.texture,variant,
        a.dependencies?.map(id=>[id,next.get(id)!.entry.buildHash])]);
      if(old?.source===source){next.set(a.id,old);continue;}
      const texture=a.texture?textureBytes(a,variant):undefined;
      const bytes=texture?.pixels??a.data;
      const sha256=texture?await contentDigest(bytes):hashes[i];
      const buildHash=await hashJSON([source,sha256]);
      const entry:BrowserAssetOutput={id:a.id,sha256,buildHash,url:variant.id+'/'+buildHash+'.bin',
        labels:a.labels?.slice(),dependencies:a.dependencies?.slice(),
        texture:texture?{format:variant.format,width:texture.width,height:texture.height}:undefined};
      next.set(a.id,{source,entry});
      rebuilt.push(a.id);
      await write(structuredClone(entry),new Uint8Array(bytes));
    }
    this.cache.set(variant.id,next);
    const assets=Array.from(next.values(),item=>structuredClone(item.entry));
    const pack:ContentPack={id:variant.id,compatibility:'1',assets};
    return {assets,rebuilt,pack};
  }
}
