import test from 'node:test';
import assert from 'node:assert/strict';
import {castShape2D,RigidWorld2D,type Collider2D} from '../src';

const disk={kind:'circle',radius:1} as const;
const box={kind:'rectangle',width:2,height:2} as const;
const line={kind:'segment',a:{x:0,y:-3},b:{x:0,y:3}} as const;
const from={x:-10,y:0},to={x:10,y:0};
const wall={x:0,y:0,shape:line};
const near=(x:number,y:number)=>assert.ok(Math.abs(x-y)<1e-6,x+' vs '+y);

test('G112 swept shapes include tangency and thin obstacles without mutating the world',()=>{
  const world=new RigidWorld2D();
  const end=world.add({...wall,x:11,mass:0});
  const mid=world.add({...wall,mass:0});
  const hit=world.cast(disk,from,to)!;
  assert.equal(hit.target,mid);
  near(hit.fraction,.45);near(hit.distance,9);near(hit.position.x,-1);near(hit.normal.x,-1);
  assert.equal(world.cast(disk,from,to,b=>b===end)?.fraction,1);
  assert.equal(mid.x,0);
  near(world.cast(box,{...from,angle:Math.PI/4},to)!.position.x,-Math.SQRT2);
  near(world.cast(line,from,to)!.fraction,.5);
  near(world.cast({kind:'polygon',points:[{x:-1,y:0},{x:1,y:1},{x:1,y:-1}]},from,to)!.fraction,.45);
  for(const shape of [line,disk,box]){
    const target={x:0,y:0,shape};
    assert.equal(castShape2D([target],disk,target,target)?.fraction,0);
    assert.equal(castShape2D([target],disk,from,from),undefined);
  }
  const circle={x:0,y:0,shape:disk};
  near(castShape2D([circle],disk,{x:-10,y:2},{x:10,y:2})!.fraction,.5);
  assert.equal(castShape2D([circle],disk,{x:-10,y:2.01},{x:10,y:2.01}),undefined);
  const corner=castShape2D([{...circle,shape:box}],disk,{x:-10,y:1.6},{x:10,y:1.6})!;
  near(corner.position.x,-1.8);near(corner.normal.y,.6);
  near(castShape2D([circle],box,{x:-10,y:1.6},{x:10,y:1.6})!.position.x,-1.8);
  assert.throws(()=>castShape2D([],disk,from,{x:NaN,y:0}),RangeError);
});

test('G112 concave targets preserve open notches and ties follow iteration order',()=>{
  const shape:Collider2D={kind:'polygon',points:[[0,0],[6,0],[6,1],[1,1],[1,6],[0,6]].map(([x,y])=>({x,y}))};
  const target={x:0,y:0,shape};
  const start={x:5,y:4};
  assert.equal(castShape2D([target],disk,start,{x:3,y:4}),undefined);
  const hit=castShape2D([target,{...target}],disk,start,{x:0,y:4})!;
  assert.equal(hit.target,target);
  near(hit.position.x,2);
});
