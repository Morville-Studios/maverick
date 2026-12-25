export async function check(){
  const {NavigationTiles3D,NavigationMesh3D,CrowdPaths3D,generateTerrain3D}=await import('/dist/production.js')
  const {createViewport}=await import('/dist/index.js')
  const assert=(ok,name)=>{if(!ok)throw Error(name)}
  const grid={columns:10,rows:6,size:1,stepHeight:.25,x:0,z:0,levelCeilings:[1,4]}
  const {vertices,triangles}=generateTerrain3D({...grid,cellSize:1,elevation:()=>0})
  const data={vertices:[...vertices,...vertices.map(([x,,z])=>[x,3,z])],
    triangles:[...triangles,...triangles.map(t=>t.map(i=>i+vertices.length))],
    height:1.7,radius:.15,maxSlopeRadians:.6}
  const nav=new NavigationMesh3D(data)
  const map=new NavigationTiles3D(data,grid,[{kind:'ladder',from:9,to:69,id:'up',cost:4,capacity:1}])
  const wall={min:[4,0,0],max:[5,2,1]}
  const route=(level,walls)=>nav.findPath(map.tile(level),map.tile(level+9),walls)
  assert(route(0,[wall]).some(p=>p.z>1),'mesh detour')
  assert(JSON.stringify(route(60,[]))===JSON.stringify(route(60,[wall])),'upper floor')
  assert(map.path(60,0).length===0,'one way')
  const release=map.reserve('up','lead',9,69)
  assert(release&&!map.path(0,60).length,'exclusive ladder')
  release()
  assert(!map.reservations.size&&map.path(0,60).some(n=>n.link==='up'),'release')
  const crowd=new CrowdPaths3D(map)
  const agents=Array.from({length:30},(_,i)=>{
    const current=Math.floor(i/15)*60+Math.floor(i%15/3)*10+(i%3)+1
    return {...map.tile(current),id:'walker'+i,current,goal:current+5,radius:.15,height:1.7,speed:2}
  })
  const before=crowd.step(agents,.25)
  map.edit(4,{walkable:false})
  const after=crowd.step(agents,.25,[wall])
  assert(before.get('walker2').next.tile.id===4&&after.get('walker2').next.tile.id!==4,'cached path invalidation')
  const nodes=agents.map(a=>{
    const {velocity,next}=after.get(a.id)
    assert(next.tile.y===a.y&&next.tile.id!==4,'wrong level or wall')
    const x=a.x+.25*velocity.x,z=a.z+.25*velocity.z
    assert(a.y>2||x+.15<=4||z-.15>=1,'wall crossing')
    return {shape:'sphere',id:a.id,position:[x,a.y+.2,z],scale:[.3,.3,.3]}
  })
  for(const [i,{position:[x,y,z]}] of nodes.entries())for(const {position:[u,v,w]} of nodes.slice(i+1))
    assert(Math.hypot(x-u,y-v,z-w)>=.3,'overlap')
  const view=createViewport(document.querySelector('canvas'))
  try{
    const stats=view.render({nodes:[...nodes,{shape:'box',id:'wall',position:[4.5,1,.5],scale:[1,2,1]}],
      camera:{kind:'perspective',position:[8,8,15],target:[4,1,3],fov:1.1},ambient:1})
    assert(stats.draws>0,'empty frame')
    return {agents:nodes.length,draws:stats.draws}
  }finally{view.dispose()}
}
