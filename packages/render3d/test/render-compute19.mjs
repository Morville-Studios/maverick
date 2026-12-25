export async function check(){
  const {createCompute3D}=await import('/dist/production.js')
  const n=65536,storage={x:new Float32Array(n),v:Float32Array.from({length:n},(_,i)=>i%19*.00001),
    health:Uint32Array.from({length:n},(_,i)=>i%107),alive:new Uint32Array(n)}
  const plan={storage,read:['x','health','alive'],passes:[
    {id:'state',after:['damage'],groups:n/64,bindings:['health','alive'],shader:`
      @group(0) @binding(0) var<storage,read> hp: array<u32>;
      @group(0) @binding(1) var<storage,read_write> alive: array<u32>;
      @compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){alive[id.x]=select(0u,1u,hp[id.x]>0u);}`,
      cpu:({health,alive})=>{for(let i=0;i<n;i++)alive[i]=+(health[i]>0)}},
    {id:'damage',groups:n/64,bindings:['health'],shader:`
      @group(0) @binding(0) var<storage,read_write> hp: array<u32>;
      @compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){hp[id.x]=max(hp[id.x],10u)-10u;}`,
      cpu:({health})=>{for(let i=0;i<n;i++)health[i]=Math.max(health[i]-10,0)}},
    {id:'particles',groups:n/64,repeat:120,bindings:['x','v'],shader:`
      @group(0) @binding(0) var<storage,read_write> x: array<f32>;
      @group(0) @binding(1) var<storage,read> v: array<f32>;
      @compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){x[id.x]+=v[id.x];}`,
      cpu:({x,v})=>{for(let i=0;i<n;i++)x[i]+=v[i]}}
  ]}
  const cpu=await createCompute3D({backend:'cpu'}),gpu=await createCompute3D({backend:'webgpu'})
  try{
    const {output:a}=await cpu.run(plan),{output:b,bytes}=await gpu.run(plan)
    let max=0
    for(let i=0;i<n;i++){
      max=Math.max(max,Math.abs(a.x[i]-b.x[i]),Math.abs(b.x[i]-storage.v[i]*120))
      if(a.health[i]!==b.health[i]||a.alive[i]!==b.alive[i]||b.alive[i]!==+(i%107>10))throw Error('Bad game state')
    }
    if(max>.0001)throw Error('Motion error '+max)
    await gpu.run(plan,AbortSignal.abort()).then(()=>{throw Error('Cancellation ignored')},e=>{if(e.name!=='AbortError')throw e})
    return {max,bytes,n,steps:120}
  }finally{cpu.dispose();gpu.dispose()}
}
