import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,Scene} from 'three'
import {worlds} from '../dist/passes.js'
import {SurfaceMarks3D,blendDecal3D,projectMark3D} from '../dist/production.js'
const base={normal:[0,0,1],roughness:.5,metallic:0,occlusion:1,emission:[0,.1,0],color:[.2,.3,.1]}
function panel(id,a,b,reverse=false){
  return {id,material:{...base,metallic:id==='left'?0:1},
    positions:new Float32Array([a[0],-1,a[1],b[0],-1,b[1],b[0],1,b[1],a[0],1,a[1]]),
    indices:new Uint16Array(reverse?[2,1,0,3,2,0]:[0,1,2,0,2,3])}
}
const mark={normal:[0,0,1],position:[0,0,0],size:[1,1],depth:2,start:1,lifetime:2}
test('G031 100 corner, curved and stepped projections, 50 expiry cycles',()=>{
  const view={},scene=new Scene()
  worlds.set(view,{scene,leases:new Set()})
  const marks=new SurfaceMarks3D({capacity:100}).attach(view)
  const all=[]
  for(let i=0;i<100;i++){
    const angle=[45,90,135][i%3]*Math.PI/360
    const path=i%5===3?[[-1,0],[-.1,0],[.1,.2],[1,.2]]:i%5===4?
      Array.from({length:17},(_,n)=>[Math.sin((n-8)*.12),Math.cos((n-8)*.12)-1]):
      [[-Math.cos(angle),Math.sin(angle)],[0,0],[Math.cos(angle),Math.sin(angle)]]
    const surfaces=path.slice(1).map((p,j)=>panel('strip'+j,path[j],p))
    const input={...mark,size:[.61+i*.001,.72],receivers:surfaces.map(r=>r.id).concat('back')}
    surfaces.push(panel('back',[-1,0],[1,0],true),panel('excluded',[-1,0],[1,0]))
    const parts=projectMark3D(input,surfaces)
    assert.ok(parts.length>=2&&!parts.some(p=>['back','excluded'].includes(p.id)))
    const spans=parts.map(p=>p.uv.filter((_,j)=>!(j%2)))
    for(let j=1;j<spans.length;j++)assert.ok(Math.abs(Math.max(...spans[j-1])-Math.min(...spans[j]))*1920<.001)
    all.push([input,surfaces])
  }
  const snapshot=()=>{
    const data=[]
    scene.traverseVisible(o=>{if(o instanceof Mesh&&!o.isInstancedMesh)data.push(o.geometry.attributes.position.array.slice())})
    return data
  }
  for(let i=0;i<50;i++){
    for(const pair of all)assert.equal(marks.project(...pair),true)
    marks.update(2)
    const initial=snapshot()
    assert.equal(marks.activeCount,100)
    marks.update(3);assert.equal(marks.activeCount,0)
    marks.update(2);assert.deepEqual(snapshot(),initial)
    marks.update(4);marks.discardBefore(4)
    assert.equal(scene.children[0].children.length,1)
  }
  marks.dispose()
  assert.equal(scene.children.length,0)
})
test('G032 six independently blended channels with untouched properties preserved',()=>{
  const target={color:[.1,.9,.8],normal:[1,0,0],roughness:.12,metallic:.72,occlusion:.3,emission:[1,.2,.1]}
  for(let i=0;i<100;i++){
    const amount=(i+1)/100
    const all=blendDecal3D(base,target,amount)
    for(const key in target){
      const single=blendDecal3D(base,{[key]:target[key]},amount)
      for(const k in target)assert.deepEqual(single[k],key===k?all[k]:base[k])
      const expected=[base[key]].flat().map((v,n)=>v+( [target[key]].flat()[n]-v)*amount)
      const divisor=key==='normal'?Math.hypot(...expected):1
      for(const [j,value] of [all[key]].flat().entries())assert.ok(Math.abs(value-expected[j]/divisor)<1e-6)
    }
  }
})
