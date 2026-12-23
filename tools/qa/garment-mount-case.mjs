// Compare already posed garment panels with the mounted details in the
// disposable editor. The host supplies its own fitted meshes and bindings.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'

// Scope prepared layers and the independent checker to a single bound outfit.
// Neither object may be shared across different rigs or topology changes.
export function prepareDetails(){
  const cache=new Map()
  return {
    bind(m,create){
      if(!cache.has(m))cache.set(m,create())
      return cache.get(m)
    },
    dispose(){
      for(const {layer,flexible} of cache.values()){
        layer.dispose()
        flexible?.dispose()
      }
      cache.clear()
    }
  }
}

export function fitDetails({meshes,bones,panels,split,skinOnly=false,native,guideBelt=!!native,prepared,capture=!!native},api){
  const {surface,pose,refit,unpose,syncBinding,auditContacts,intersections,
    followHost,orderedMounts,recomputeMeshNormals,GarmentLayer3D}=api
  const layers=panels.slice(1),mounts=orderedMounts(meshes)
  const resources=prepared??prepareDetails()
  const bind=m=>resources.bind(m,()=>{
    const strip=m.materialName==='Fastenings'||(guideBelt&&!native&&m.materialName==='Placket trim')
    const groups=strip?m.components:m.mount?.groups
    const welds=groups?groups.flatMap(([a,b])=>Array.from({length:b-a-1},(_,i)=>[a,a+i+1])):m.pairs
    const audit=surface({...m,contactOrder:undefined,shellCount:m.indices.length})
    assert.equal(audit.triangles.length*3,m.indices.length)
    const flexible=strip?new GarmentLayer3D(m):undefined
    return {work:surface({...m}),audit,groups,flexible,layer:new GarmentLayer3D({...m,welds})}
  })
  const checkGame=()=>{
    const body=layers[0].contactBody
    try{
      for(const m of layers)m.contactBody=panels[0]
      return auditContacts(meshes,bones)
    }finally{for(const m of layers)m.contactBody=body}
  }
  // Audit a second time after converting the corrected vertices back to bind
  // space. The host shell audit deliberately omits some hem and lining faces.
  const fullGame=()=>{
    const fitted=new Map()
    const get=m=>{
      if(!fitted.has(m)){
        const s=bind(m).audit
        pose(s,bones)
        refit(s)
        fitted.set(m,s)
      }
      return fitted.get(m)
    }
    let panelHits=0,hardwareHits=0
    const obstacles=panels.map(get)
    for(let i=1;i<obstacles.length;i++)for(let j=0;j<=i;j++)
      panelHits+=intersections(obstacles[i],obstacles[j])
    for(const m of mounts){
      for(const inner of obstacles)hardwareHits+=intersections(get(m),inner)
      if(!m.host.contactBody)hardwareHits+=intersections(get(m),get(m.host))
    }
    const lace=get(mounts.find(m=>m.materialName==='Fastenings'))
    return {panelHits,hardwareHits,laceSelf:intersections(lace,lace)}
  }
  const before=native&&checkGame(),nativeUncut=native&&auditContacts(meshes,bones)
  const snapshot=()=>meshes.map(m=>{
    assert(m.positions.every(Number.isFinite)&&m.normals.every(Number.isFinite),m.materialName)
    return [Array.from(m.positions),Array.from(m.normals)]
  })
  const baseline=native&&skinOnly?snapshot():undefined
  const origin=meshes.map(m=>m.positions.slice())
  const normals=meshes.map(m=>m.normals.slice())
  const offset=new Map()
  for(const m of mounts){
    const old=m.positions.slice()
    followHost(m)
    offset.set(m,old.map((v,i)=>v-m.positions[i]))
    m.positions.set(old)
  }
  let peak=0,retries=0
  for(const [index,m] of panels.entries()){
    const output=split[index]
    const input=native?.[index]
    if(input){
      assert.deepEqual(input.indices,Array.from(m.indices))
      assert.deepEqual(input.indices,output.indices)
      assert.deepEqual(input.rest,output.rest)
    }
    const s=bind(m).work
    pose(s,bones)
    const error=p=>s.p.reduce((max,v,i)=>Math.max(max,Math.abs(p[i]-v)),0)
    if(input)assert.equal(error(input.positions),0,'Different native pose for '+m.materialName)
    if(!index){
      assert.equal(error(output.positions),0)
      bind(m).layer.update(s.p)
      continue
    }
    s.p.set(output.positions)
    assert(!unpose(s),'Singular skin transform')
    pose(s,bones)
    // Inverting the blended skin matrix rounds bind positions to float32.
    // Feed back the residual once if rounding reintroduces a crossing with skin, cloth or itself.
    const current=bind(m).layer.update(s.p)
    if(current.crossings()||panels.slice(0,index).some(p=>current.crossings(bind(p).layer))){
      retries++
      s.p.set(output.positions)
      assert(!unpose(s),'Singular skin transform')
      pose(s,bones)
      current.update(s.p)
    }
    peak=Math.max(peak,error(output.positions))
    syncBinding(m)
  }
  const surfaces=new Map()
  function obstacle(m){
    if(!surfaces.has(m)){
      const s=bind(m).work
      pose(s,bones)
      surfaces.set(m,bind(m).layer.update(s.p))
    }
    return surfaces.get(m)
  }
  const rigid=[],flex=[]
  const trim={selfContact:true,clearance:.00035,maxStep:.003}
  for(const m of mounts){
    if(!guideBelt||m.materialName!=='Waistband'){
      followHost(m)
      const delta=offset.get(m)
      for(let i=0;i<m.positions.length;i++)m.positions[i]+=delta[i]
    }
    if(skinOnly)continue
    const {work:s,groups,layer,flexible}=bind(m)
    if(flexible){
      // Keep authored strips separate. Use a shared mounting offset
      // along each strip before allowing individual vertices to flex.
      for(const [a,b] of groups)for(let k=0;k<3;k++){
        let offset=0
        for(let j=a;j<b;j++)offset+=m.positions[j*3+k]-m.restPositions[j*3+k]
        for(let j=a;j<b;j++)m.positions[j*3+k]=m.restPositions[j*3+k]+offset/(b-a)
      }
    }
    pose(s,bones)
    layer.update(s.p)
    const obstacles=panels.map(obstacle)
    if(!m.host.contactBody)obstacles.push(obstacle(m.host))
    const count=obstacles.reduce((sum,inner)=>sum+layer.crossings(inner),groups?0:layer.crossings())
    if(groups){
      if(count||flexible){
        const old=s.p.slice()
        let left=layer.correct(s.p,obstacles,{passes:flexible?8:24})
        const drift=s.p.reduce((max,v,i)=>Math.max(max,Math.abs(v-old[i])),0)
        for(const [a,b] of groups)for(let i=3*a;i<3*b;i++){
          const first=3*a+i%3
          assert(Math.abs(s.p[i]-old[i]-(s.p[first]-old[first]))<1e-6,'Hardware bent')
        }
        if(flexible){
          left=flexible.correct(s.p,obstacles,{...trim,passes:16})
          flex.push([m.materialName,count,left,drift])
        }else rigid.push([m.materialName,count,left,drift])
        assert(!unpose(s))
      }
    }else if(count){
      const clearance=guideBelt&&!native&&m.materialName==='Waistband'?.0005:trim.clearance
      const left=layer.correct(s.p,obstacles,{...trim,clearance,passes:24})
      flex.push([m.materialName,count,left])
      assert(!unpose(s))
    }
  }
  const hash=createHash('sha256')
  for(const [i,m] of meshes.entries()){
    if(m.positions.some((v,j)=>v!==origin[i][j]))recomputeMeshNormals(m.positions,m.indices,m.normals)
    assert(m.positions.every(Number.isFinite)&&m.normals.every(Number.isFinite),m.materialName)
    if(m.host&&!m.contactBody)hash.update(m.positions).update(m.normals)
  }
  const after=checkGame()
  const full=fullGame()
  const uncut=native&&auditContacts(meshes,bones)
  if(!prepared)resources.dispose()
  const stats={hash:hash.digest('hex'),retries,peak,before,after,rigid,flex,nativeUncut,uncut,full}
  const output=capture&&snapshot()
  for(const [i,m] of meshes.entries()){
    m.positions.set(origin[i])
    m.normals.set(normals[i])
  }
  return {baseline,output,stats}
}
