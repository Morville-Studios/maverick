// Fixture adapter only. All skeletal names, contacts and tuning come from
// the reference simulation. The engine sees body-local geometry and limits.
const xyz=v=>[v.x,v.y,v.z]

export function bindContacts(snapshot,sim){
  const probes=[], joints=[]
  for(const shape of snapshot.descriptor.shapes){
    const body=sim.bodies.get(shape.id)
    // Supply only spheres extending beyond the core rounded segment.
    const g=shape.geometry
    for(const [i,offset] of body.shapeOffsets.entries()){
      const q=xyz(offset), e=g.kind==='sphere'?0:g.height/2-g.radius
      const axis=g.axis??[1,0,0]
      const d=Math.min(e,Math.max(-e,q.reduce((sum,n,k)=>sum+n*axis[k],0)))
      const distance=Math.hypot(...q.map((v,k)=>v-d*axis[k]))
      if(distance+body.shapes[i].radius>g.radius+1e-7)
        probes.push({body:shape.id,offset:q,radius:body.shapes[i].radius})
    }
  }
  for(const link of snapshot.descriptor.constraints){
    const constraints=sim.world.constraints.filter(c=>c.bodyB.label===link.b&&c.bodyA.label===link.a)
    const main=constraints.find(c=>c.equations.length>1)
    const entry={id:link.id,axisA:xyz(main.axisA),axisB:xyz(main.axisB),stops:[]}
    if(main.twistEquation){
      entry.swing=main.angle
      entry.limitsRad=[-main.twistAngle,main.twistAngle]
    }else entry.limitsRad=[-Math.PI,Math.PI]
    for(const stop of constraints)if(stop!==main)
      entry.stops.push({axisA:xyz(stop.axisA),axisB:xyz(stop.axisB),angle:stop.angle})
    joints.push(entry)
  }
  return {probes,joints}
}
