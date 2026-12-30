import { canSeeCharacter3D, headingTo3D, CharacterController3D, CharacterAnimator3D } from '@morvillestudios/maverick/render3d';
import { NavigationGrid3D, NavigationAgent3D } from '@morvillestudios/maverick/render3d';
import { starterRoom, createRoomSimulation } from '@morvillestudios/maverick/production';

// Reuse Office's one prepared Rowan asset for two independent Room actors.
export function practiceRoom(){
  const room=starterRoom();
  room.assets=[{id:'rowan',bytes:18621812,sha256:'34f2d285638af10a3776d51e6de5f43156d603222d86e63d2bcfef96eff5de66'}];
  const actor={asset:'rowan',idle:'idle',walk:'walk',run:'run',jump:'jump'};
  room.actors=[
    {...actor,id:'player',control:'player',position:[-2,0,2]},
    {...actor,id:'patrol',control:'patrol',position:[2,0,-2],route:[[2,0,2],[2,0,-2]]}
  ];
  return createRoomSimulation(room);
}

// World positions are metres in Maverick's right-handed, Y-up coordinate system.
export const DESKS = Object.freeze([
  { x: -2.6, z: -1.6 }, { x: 2.6, z: -1.6 },
  { x: -2.6, z: 1.6 }, { x: 2.6, z: 1.6 },
]);
export const GUIDE = Object.freeze({id:'guide',name:'Celia Leung',x:-1.25,y:0,z:1,heading:.5});
const talkRange=1.5;
const talkAngle=Math.PI/2;

function inReach(world,from,to,angle){
  // Waist height keeps desks from acting like open space. Neither participant blocks their own ray.
  const blockers=[...furniture];
  for(const other of [GUIDE,world.player,...world.people]){
    if(other!==from && other!==to) blockers.push(bounds(other.x,(other.y??0)+.9,other.z,.5,1.8,.5));
  }
  return canSeeCharacter3D(
    {x:from.x,y:(from.y??0)+.8,z:from.z,heading:from.heading},
    {x:to.x,y:(to.y??0)+.8,z:to.z},talkRange,angle,blockers);
}

export function nearbyWorker(world, matches=()=>true) {
  const player=world.player;
  let nearest, range=Infinity;
  for(const person of [GUIDE,...world.people]){
    const d=Math.hypot(person.x-player.x,person.z-player.z);
    if(d<range && inReach(world,player,person,talkAngle) && matches(person)){
      nearest=person;
      range=d;
    }
  }
  return nearest;
}

// Only the conversation pose changes. Keep the original navigation heading for resuming.
export function conversationHeading(world,person){
  const pair=world.conversation;
  if(!pair) return person.heading;
  if(person===pair[0]) return headingTo3D(person,pair[1]);
  if(person===pair[1]) return headingTo3D(person,pair[0]);
  return person.heading;
}

function coworkerChat(world) {
  if(world.conversation && world.time>=world.chatEnds) world.conversation=null;
  if(world.conversation || world.time<world.nextChat) return;
  world.nextChat=world.time+.5;
  for(const [i,a] of world.people.entries()){
    for(const b of world.people.slice(i+1)){
      if(!inReach(world,a,b,Math.PI*2)) continue;
      world.conversation=[a,b];
      world.chatEnds=world.time+2;
      world.nextChat=world.time+12;
      return;
    }
  }
}

// Select outfits once per visit. The simulation and its navigation stay deterministic.
function outfit(asset,name,scale,top,trousers,trim,hair,shoes) {
  return {name,scale,hair,colors:{top,topBinding:trim,swimwear:trousers,swimwearBinding:trousers,
    Waistband:trousers,Footwear:shoes,Soles:trim,browMat:hair,
    ...(asset==='amara'
      ? {Collar:trim,Neckwear:trim,Knot:trim,coilMat:hair}
      : {Hood:trim,'Hood binding':top,'Hood cords':shoes,Eyewear:trim,cropMat:hair})}};
}
export function officeRoster(random=Math.random) {
  const profiles={
    amara:[
      outfit('amara','Priya',.92,0xffba38,0x293c61,0x692748,0x321520,0xaa382d),
      outfit('amara','Mina',1.06,0x9e5dcc,0xffdfae,0xf9d778,0xc14f27,0x3c2359),
      outfit('amara','Zoe',.99,0xf45566,0x352751,0xfef3e4,0x352038,0xffac3c)],
    rowan:[
      outfit('rowan','Leon',1.08,0xc34b25,0x343441,0xffcd5a,0x592c1c,0x603520),
      outfit('rowan','Ben',.91,0x51833b,0x805336,0xe7d5aa,0xe0b75e,0xf4ebe4),
      outfit('rowan','Noah',.97,0x4b86cf,0xeac099,0x152952,0x1f162a,0x213353)]
  };
  const styles={guide:{name:GUIDE.name,scale:1,hair:0x283347,colors:{top:0x138a80}}};
  for(const [i,key] of ['amara','rowan','amara','rowan'].entries()){
    const pool=profiles[key];
    styles['colleague-'+(i+1)]=pool.splice(Math.floor(random()*pool.length),1)[0];
  }
  return styles;
}

const jokes=[
  'I put the printer on a diet. It still eats paper.',
  'My calendar has a meeting about finding free time.',
  'I named my spreadsheet Final. It has seven sequels.',
  'The coffee machine got promoted. It runs the office.',
  'My out-of-office reply gets more replies than I do.',
  'I asked for a raise. They gave me a standing desk.',
  'Our new intern is a plant. Great at branching out.',
  'I took a keyboard shortcut and ended up in a meeting.',
  'I finished my to-do list. Now I have to do it.',
  'My chair and I go way back. Especially when I lean.'
];
export function nextJoke(previous,random=Math.random) {
  const choices=jokes.filter(joke=>joke!==previous);
  return choices[Math.floor(random()*choices.length)];
}
const PLAYER_SPEED = 2.15, RUN_SPEED = 4.0, NPC_SPEED = 0.8;
const bounds = (x, y, z, sx, sy, sz) => ({ min: [x-sx/2,y-sy/2,z-sz/2], max: [x+sx/2,y+sy/2,z+sz/2] });
const furniture = [
  bounds(0,-.09,0,13.2,.18,9.1),
  bounds(-6.6,1.65,0,.16,3.3,9.1), bounds(6.6,1.65,0,.16,3.3,9.1),
  bounds(0,1.65,-4.55,13.2,3.3,.16), bounds(0,1.65,4.55,13.2,3.3,.16),
  bounds(-5.25,.48,-3.55,1,.96,.6), bounds(5.75,.24,-3.7,.44,.48,.44),
  ...DESKS.flatMap(({x,z}) => [bounds(x,.42,z,1.9,.84,.96), bounds(x,.55,z+1.05,.55,1.1,.65)]),
];

export const OFFICE_COLLIDERS = [...furniture,bounds(GUIDE.x,.9,GUIDE.z,.5,1.8,.5)];

export function createOffice() {
  const controller = new CharacterController3D({ position: [0,0,3.25], walkSpeed: PLAYER_SPEED, runSpeed: RUN_SPEED });
  controller.step(1/120, {}, OFFICE_COLLIDERS);
  const grid = new NavigationGrid3D({ minX:-6.3, minZ:-4.2, maxX:6.3, maxZ:4.2, cellSize:.35, radius:.25, height:1.8, obstacles:OFFICE_COLLIDERS });
  const person = (id,asset,x,z,route) => {
    const body = new CharacterController3D({position:[x,0,z],walkSpeed:NPC_SPEED});
    body.step(1/120,{},OFFICE_COLLIDERS);
    const navigator = new NavigationAgent3D(grid,body);
    navigator.setGoal({x:route[0][0],z:route[0][1]});
    return {id,asset,x,z,heading:0,distance:0,target:0,route,body,navigator,
      animator:new CharacterAnimator3D({idle:'idle',walk:'walk',run:'run',jump:'jump'}),
      motion:{motions:[{clip:'idle',seconds:0,weight:1}]}};
  };
  return {
    time: 0, conversation:null, chatEnds:0, nextChat:5, grid, controller, player: controller.state,
    animator: new CharacterAnimator3D({ idle: 'idle', walk: 'walk', run: 'run', jump: 'jump' }),
    playerMotion: { motions: [{ clip: 'idle', seconds: 0, weight: 1 }] },
    people: [
      person('colleague-1','amara',-5.1,-3,[[5.1,-3],[-5.1,3]]),
      person('colleague-2','rowan',5.1,3,[[-5.1,3],[5.1,-3]]),
      person('colleague-3','amara',-.9,-3,[[5.1,3],[-.9,-3]]),
      person('colleague-4','rowan',.9,2.6,[[-5.1,3],[.9,-3]]),
    ],
  };
}

/** Advance world movement once per Maverick fixed update. */
export function updateOffice(world, dt, input) {
  if (!Number.isFinite(dt) || dt <= 0) return;
  world.time += dt;
  const digital = input.left || input.right || input.up || input.down;
  const stick = digital ? null : input.stick;
  const right = stick?.x ?? (Number(Boolean(input.right)) - Number(Boolean(input.left)));
  const forward = stick?.y ?? (Number(Boolean(input.down)) - Number(Boolean(input.up)));
  // A full stick reaches running speed. Digital directions retain their walk speed.
  const run = stick ? stick.magnitude * RUN_SPEED > PLAYER_SPEED : input.run;
  const scale = stick && !run ? RUN_SPEED / PLAYER_SPEED : 1;
  const yaw = Number.isFinite(input.cameraYaw) ? input.cameraYaw : 0;
  const dx = right * Math.cos(yaw) + forward * Math.sin(yaw);
  const dz = forward * Math.cos(yaw) - right * Math.sin(yaw);
  const people = world.people.map(person => bounds(person.x,.9,person.z,.5,1.8,.5));
  world.controller.step(dt, { x: dx * scale, z: dz * scale, run, jump: input.jump }, [...OFFICE_COLLIDERS, ...people]);
  world.playerMotion = world.animator.step(dt, world.player);
  coworkerChat(world);
  for (const person of world.people) {
    if(world.conversation?.includes(person)){
      person.motion=person.animator.step(dt,{grounded:true,moving:false,running:false});
      continue;
    }
    const others = [world.player, ...world.people.filter(other => other !== person)].map(other => bounds(other.x,.9,other.z,.5,1.8,.5));
    const status = person.navigator.step(dt,others), state = person.body.state;
    person.x=state.x; person.z=state.z; person.heading=state.heading; person.distance=state.distance;
    person.motion=person.animator.step(dt,state);
    if (status === 'arrived') {
      person.target = (person.target+1)%person.route.length;
      const [x,z]=person.route[person.target]; person.navigator.setGoal({x,z});
    }
  }
}
