import test from 'node:test';
import assert from 'node:assert/strict';
import { RigidWorld2D, shapeContact2D, spriteCollider2D, PolygonMesh2D, TileLayout2D, TerrainTiles2D,
  lightAt2D, sampleSpriteSkin2D, type Collider2D, type SpriteSkin2D } from '../src';

const near=(a:number,b:number,tol=1e-7)=>assert.ok(Math.abs(a-b)<=tol,a+' expected '+b);
const shape={kind:'circle',radius:1} as const;

test('G001 ballistic position, spin, sleep and impulse',()=>{
  const world=new RigidWorld2D({x:0,y:10});
  world.add({x:500,y:301,shape:{kind:'rectangle',width:1200,height:2},mass:0});
  const bodies=Array.from({length:100},(_,i)=>world.add({x:i*10,y:i,shape,spin:i*.001,friction:.4}));
  for(let t=1;t<=3600;t++){
    world.step(1/60);
    bodies.forEach((b,i)=>{
      const y=i+5*(t/60)**2;
      if(y<299){near(b.y,y);near(b.spin,i*.001);near(b.angle,i*.001*t/60);}
    });
  }
  for(const b of bodies){
    assert.ok(b.sleeping);near(b.y,299);
    b.impulse({x:0,y:-10});assert.ok(!b.sleeping);
  }
});

test('G002 independent edge probes on five rotated sprite shapes',()=>{
  const points=[{x:-2,y:-2},{x:2,y:-2},{x:2,y:2},{x:-2,y:2}];
  const shapes:Collider2D[]=[{kind:'rectangle',width:4,height:4},{kind:'circle',radius:2},
    {kind:'polygon',points},{kind:'segment',a:points[1],b:points[2]},
    {kind:'polygon',points:[...points,{x:-1,y:0}]}];
  for(const source of shapes)for(let i=0;i<500;i++){
    const rotation=i*.17;
    const {shape:body,pose}=spriteCollider2D({Config:{name:'sprite',rotation},getWorldPosition:()=>({x:10,y:5})},source);
    const d=i%2?3.6:2.4,x=Math.cos(rotation),y=Math.sin(rotation);
    const hit=shapeContact2D(body,pose,shape,{x:10+x*d,y:5+y*d});
    assert.equal(!!hit,i%2===0);
    if(hit)assert.ok(Math.hypot(hit.point.x-10-x*2,hit.point.y-5-y*2)<=1);
  }
  assert.equal(shapeContact2D(shapes[4],{x:0,y:0},{kind:'circle',radius:.1},{x:-1.7,y:0}),undefined);
});

test('G003 constraints track position, period and removal',()=>{
  for(const kind of ['spring','pin','groove'] as const){
    const world=new RigidWorld2D({x:0,y:0});
    const a=world.add({x:0,y:0,shape,mass:0}),b=world.add({x:11,y:0,shape,velocity:{x:0,y:kind==='spring'?0:1}});
    const release=world.connect(kind==='groove'?{kind,a,b,from:{x:5,y:0},to:{x:20,y:0}}:
      kind==='pin'?{kind,a,b,length:10}:{kind,a,b,length:10,stiffness:4*Math.PI**2,damping:.02});
    let previous=b.x;
    const crossings:number[]=[];
    for(let i=0;i<3600;i++){
      world.step(1/60);
      if(kind==='pin')near(Math.hypot(b.x,b.y),10);
      if(kind==='groove')near(b.y,0);
      if(kind==='spring'&&previous>=10&&b.x<10)crossings.push(i);
      previous=b.x;
    }
    if(kind==='spring'){assert.ok(crossings.length>=59);near((crossings[58]-crossings[0])/(58*60),1,.02);}
    assert.ok(release());
    b.impulse({x:100,y:100});const expected={...b.velocity};
    world.step(1/60);assert.deepEqual(b.velocity,expected);
  }
});

test('G004 two weighted meshes sampled in both directions and mirrored',()=>{
  for(const weight of [.25,.8]){
    const skin:SpriteSkin2D={joints:[
      {parent:-1,keys:[{x:1,y:2,time:0},{x:11,y:2,time:1}]},
      {parent:0,keys:[{x:2,y:1,angle:0,time:0},{x:2,y:1,angle:Math.PI,time:1}]}],
      vertices:[0,1,2].map(i=>({uv:{x:+(i===1),y:+(i===2)},weights:[
        {joint:0,weight,offset:{x:i,y:0}},{joint:1,weight:1-weight,offset:{x:i,y:0}}]})),triangles:[[0,1,2]]};
    for(const mirror of [true,false])for(const reverse of [true,false])for(let i=0;i<240;i++){
      const t=(reverse?239-i:i)/239,root=1+10*t,sign=mirror?-1:1;
      const pose=sampleSpriteSkin2D(skin,t,mirror);
      near(pose.joints[1].x,sign*(root+2));near(pose.joints[1].y,3);
      pose.vertices.forEach((p,k)=>{
        near(p.x,sign*(root+k*weight+(1-weight)*(2+k*Math.cos(Math.PI*t))));
        near(p.y,2+(1-weight)*(1+k*Math.sin(Math.PI*t)));
      });
    }
  }
});

test('G005 polygon shadow positions and normal-map response',()=>{
  const blockers=Array.from({length:10},(_,i)=>[{x:10,y:100*i-1},{x:10,y:100*i+1},{x:11,y:100*i}]);
  for(let i=0;i<120;i++)for(let j=0;j<4;j++){
    const y=(i+j)%10*100,shift=Math.sin(i*.1+j)*.5;
    const light={id:String(j),x:0,y:y+shift,radius:80,height:10};
    const edge=y+2-shift;
    const below={x:20,y:edge-.05},above={x:20,y:edge+.05};
    near(lightAt2D(light,below,{blockers}),0);
    assert.ok(lightAt2D(light,above,{blockers})>0);
    let peak=0,best=0;
    for(let deg=0;deg<180;deg++){
      const a=deg*Math.PI/180,f=lightAt2D(light,{x:0,y:light.y-10},{blockers,normalAt:()=>[0,Math.sin(a),Math.cos(a)]});
      if(f>best){best=f;peak=deg;}
    }
    near(peak,45,5);
  }
});

test('G006 signed grid centres, parity and reciprocal neighbors',()=>{
  for(const layout of ['flat-hex','pointy-hex','staggered','half-offset'] as const){
    const grid=new TileLayout2D(layout,32,24);
    for(let i=-500;i<500;i++){
      const x=i,y=i%11||0,p=grid.centre(x,y);
      assert.deepEqual(grid.cell(p.x,p.y),{x,y});
      const cells=grid.neighbors(x,y);
      assert.equal(new Set(cells.map(c=>JSON.stringify(c))).size,layout==='staggered'?4:6);
      for(const c of cells){
        const q=grid.centre(c.x,c.y);
        assert.ok(grid.neighbors(c.x,c.y).some(n=>n.x===x&&n.y===y));
        assert.ok(Math.abs(p.x-q.x)<=32&&Math.abs(p.y-q.y)<=24);
      }
    }
  }
});

test('G007 every rule, local dirtiness, stable variants, traversal and light',()=>{
  const terrain=new TerrainTiles2D(Array.from({length:256},(_,m)=>({
    tiles:[m,m+256],walkable:!(m&1),blocksLight:!!(m&1)})),43);
  terrain.set(50,50);terrain.set(0,0);
  const far=terrain.get(50,50);
  for(let m=0;m<256;m++){
    for(let i=0;i<8;i++){
      const a=Math.PI*i/4;
      terrain.set(Math.round(Math.sin(a)),Math.round(-Math.cos(a)),!!(m&(1<<i)));
    }
    const c=terrain.get(0,0)!;
    assert.equal(c.mask,m);assert.equal(c.tile%256,m);assert.equal(terrain.isWalkable(0,0),!(m&1));
    assert.equal(terrain.blockers(1,1).some(r=>r[0].x===0&&r[0].y===0),!!(m&1));
    terrain.set(0,0,false);terrain.set(0,0);
    assert.deepEqual(c,terrain.get(0,0));assert.equal(far,terrain.get(50,50));
  }
});

test('G008 1000 paths around rectangle holes follow analytic shortest routes',()=>{
  const rect=(x:number,y:number,w:number,h:number)=>[{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];
  for(let i=0;i<20;i++){
    const h=i+1,mesh=new PolygonMesh2D(rect(0,-30,100,60),[rect(40,-h,20,2*h)]);
    assert.deepEqual(mesh.findPath({x:0,y:0},{x:50,y:0}),[]);
    for(let j=0;j<50;j++){
      const x=j*.5,path=mesh.findPath({x,y:0},{x:100-x,y:0});
      let total=0;
      for(let k=1;k<path.length;k++){
        const a=path[k-1],b=path[k];
        assert.ok(a.x>=60||b.x<=40||Math.abs(a.y)>=h&&a.y===b.y);
        total+=Math.hypot(a.x-b.x,a.y-b.y);
      }
      near(total,20+2*Math.hypot(40-x,h));
    }
  }
});

test('G001 sleeping bodies wake after support removal and gravity changes',()=>{
  const world=new RigidWorld2D({x:0,y:10});
  const floor=world.add({x:0,y:2,mass:0,shape:{kind:'rectangle',width:40,height:2}});
  const ball=world.add({x:0,y:0,shape});
  for(let i=0;i<100;i++)world.step(1/60);
  assert.ok(ball.sleeping);
  world.remove(floor);
  for(let i=0;i<60;i++)world.step(1/60);
  near(ball.y,5);
  assert.equal(ball.sleeping,false);
  world.gravity.y=0;
  ball.velocity.y=0;
  for(let i=0;i<60;i++)world.step(1/60);
  assert.ok(ball.sleeping);
  world.gravity.y=-10;
  world.step(.1);
  near(ball.y,4.95);
});
