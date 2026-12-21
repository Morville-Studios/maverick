import {BoxGeometry, Matrix4} from 'three'
import {CrowdDirector3D, TerrainGrid3D, TerrainWalker3D, landscapeNodes, starterRoom}
  from '@morvillestudios/maverick-render3d/production'

// One little festival lantern, assembled from a shared cube. Four rigid
// joints give the body, tassel and boots independent motion.
function lantern(simple){
  const cube=new BoxGeometry()
  const {position,normal,uv}=cube.attributes
  const positions=[],normals=[],uvs=[],indices=[],colors=[],weights=[],joints=[]
  function block(joint,color,x,y,z,w,h,d){
    const start=positions.length/3
    for(let i=0;i<position.count;i++){
      positions.push(x+w*position.getX(i),y+h*position.getY(i),z+d*position.getZ(i))
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i))
      uvs.push(uv.getX(i),uv.getY(i))
      colors.push(...color);weights.push(1,0,0,0);joints.push(joint,0,0,0)
    }
    for(const index of cube.index.array)indices.push(start+index)
  }
  const red=[1,.085,.06],ink=[.027,.024,.06],gold=[1,.67,.12]
  block(0,red,0,.4,0,.44,.46,.37)
  block(0,ink,0,.63,0,.48,.065,.41)
  block(0,gold,0,.705,0,.09,.09,.09)
  block(1,gold,0,.15,-.18,.07,.19,.06)
  for(const sign of [-1,1]){
    block(sign<0?2:3,ink,.115*sign,.062,0,.14,.12,.21)
    for(const side of [-1,1])block(0,ink,.095*sign,.435,.19*side,.047,.09,.018)
    if(!simple)block(0,gold,.215*sign,.4,0,.025,.43,.39)
  }
  cube.dispose()
  return {parts:[{positions:new Float32Array(positions),normals:new Float32Array(normals),
    uvs:new Float32Array(uvs),indices:new Uint16Array(indices),colors:new Float32Array(colors),
    weights:new Float32Array(weights),joints:new Uint16Array(joints)}],palette:new Float32Array(64),changed:[]}
}

export function parade(){
  const room=starterRoom()
  room.bounds=[-9,-9,9,9]
  const route=[]
  for(let x=-4;x<=4;x++)route.push([x,-5])
  route.push([4,-6])
  for(let x=4;x>=-4;x--)route.push([x,-7])
  route.push([-4,-6])
  room.landscape=route.map(([x,z])=>({
    x,z,y:.1+.28*Math.min(3,4-Math.abs(x)),
    riseX:z===-7&&Math.abs(x)>1&&Math.abs(x)<4?-.28*Math.sign(x):0,
    color:z===-5?0x577b97:0x77afa7
  }))
  const nodes=landscapeNodes(room)
  const cells=room.landscape.map(({x,y,z},i)=>({col:x,row:z,y,id:String(i),level:'parade'}))
  const grid=new TerrainGrid3D({cells,cellSize:1,origin:{x:-.5,z:-.5},radius:.16,
    height:.8,maxStep:.3,maxSlopeRadians:.32})
  const path=cells.map(c=>grid.point(c.id))
  const walkers=Array.from({length:80},(_,i)=>{
    const start=i%path.length
    const cycle=[...path.slice(start),...path.slice(0,start+1)]
    const travel=()=>{
      const walker=new TerrainWalker3D(grid,cycle,1.15)
      if(i%40>=20)walker.step(.22)
      return walker
    }
    const walker=travel()
    return {walker,travel,offset:i<40?-.215:.215,
      actor:{id:'lantern'+i,model:new Float32Array(16),skin:'lantern',radius:.4,motion:{clip:'march',seconds:0}}}
  })
  const actors=walkers.map(w=>w.actor)
  const director=new CrowdDirector3D({reduceAt:11,impostorAt:40,hysteresis:.35,
    poseBudget:12,physicsBudget:0,instanceBudget:80,spriteBudget:0,cacheEntries:40,reducedFps:12})
  const matrix=new Matrix4()
  const resources={
    skins:new Map([['lantern',{full:lantern(false),reduced:lantern(true)}]]),
    sample:({motion})=>{
      const swing=Math.sin(motion.seconds*10)
      const pose=new Float32Array(64)
      matrix.makeTranslation(0,Math.abs(swing)*.066,0).toArray(pose,0)
      matrix.makeTranslation(.07*swing,0,0).toArray(pose,16)
      for(const s of [-1,1])matrix.makeTranslation(.08*s*swing,Math.max(0,s*swing)*.08,0).toArray(pose,s===1?48:32)
      return pose
    }
  }
  return (dt,seconds,camera,canvas,look)=>{
    for(const [i,item] of walkers.entries()){
      if(dt>0&&item.walker.step(dt)==='arrived')item.walker=item.travel()
      const {x,y,z}=item.walker.position
      const lane=item.offset
      const xOffset=Math.min(1,Math.max(0,Math.abs(x)-3))
      const spacing=i%40>=20?.16:-.1
      const dir=z>-6?1:-1
      matrix.makeTranslation(x+lane*xOffset*Math.sign(x)+spacing*dir*(1-xOffset),
        y+.005,z+lane*(1-xOffset)*dir-spacing*xOffset*Math.sign(x)).toArray(item.actor.model)
      item.actor.motion.seconds=seconds+(i%4)*.15
    }
    const {liveGroups,stats}=director.prepare(actors,{camera,width:canvas.width,height:canvas.height},resources)
    for(const group of liveGroups)group.style=look==='cel'?'cel':'material'
    canvas.dataset.marchers=String(stats.full+stats.reduced)
    return {nodes,liveGroups}
  }
}
