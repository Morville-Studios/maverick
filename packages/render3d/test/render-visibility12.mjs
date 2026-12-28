// Aligned 2x2 screen tiles, conventional depth. Each box covers its entire tile.
// Include partial occlusion, opposite eye visibility, ties and fully hidden boxes.
export async function check(){
  const {createCompute3D}=await import('@morvillestudios/maverick/production')
  const n=256
  const depth=Float32Array.from({length:8*n},(_,i)=>{
    const eye=Math.floor(i/(4*n)),tile=(i>>2)%n
    if(tile%4===0)return .25
    if(tile%4===1)return .5
    return eye===tile%2&&i%4===3?1:.125
  })
  const storage={depth,far:new Float32Array(2*n),near:new Float32Array(n).fill(.5),mask:new Uint32Array(n)}
  const plan={storage,read:['mask'],passes:[
    {id:'reduce',groups:8,bindings:['depth','far'],shader:`
      @group(0) @binding(0) var<storage,read> d:array<vec4f>;
      @group(0) @binding(1) var<storage,read_write> f:array<f32>;
      @compute @workgroup_size(64) fn main(@builtin(global_invocation_id) p:vec3u){
        let v=d[p.x]; f[p.x]=max(max(v.x,v.y),max(v.z,v.w));
      }`,
      cpu:({depth,far})=>{for(let i=0;i<far.length;i++)far[i]=Math.max(...depth.subarray(4*i,4*i+4))}},
    {id:'test',after:['reduce'],groups:4,bindings:['far','near','mask'],shader:`
      @group(0) @binding(0) var<storage,read> f:array<f32>;
      @group(0) @binding(1) var<storage,read> z:array<f32>;
      @group(0) @binding(2) var<storage,read_write> visible:array<u32>;
      @compute @workgroup_size(64) fn main(@builtin(global_invocation_id) p:vec3u){
        let i=p.x; visible[i]=select(0u,1u,z[i]<=f[i])|select(0u,2u,z[i]<=f[i+256u]);
      }`,
      cpu:({far,near,mask})=>{
        for(let i=0;i<n;i++)mask[i]=Number(near[i]<=far[i])+2*Number(near[i]<=far[i+n])
      }}
  ]}
  const results=[]
  for(const backend of ['cpu','webgpu']){
    const engine=await createCompute3D({backend})
    try{
      const {output,bytes}=await engine.run(plan)
      const counts=[0,0,0,0]
      for(const [i,mask] of output.mask.entries()){
        if(mask!==[0,3,1,2][i%4])throw Error('Incorrect visibility at '+i)
        counts[mask]++
      }
      results.push({backend:engine.backend,bytes,counts})
    }finally{engine.dispose()}
  }
  return results
}
