import { CharacterController3D, CharacterAnimator3D } from '../../packages/render3d/dist/character.js';
import { NavigationGrid3D, NavigationAgent3D } from '../../packages/render3d/dist/navigation.js';

// World positions are metres in Maverick's right-handed, Y-up coordinate system.
export const DESKS = Object.freeze([
  { x: -2.6, z: -1.6 }, { x: 2.6, z: -1.6 },
  { x: -2.6, z: 1.6 }, { x: 2.6, z: 1.6 },
]);
const BOUNDS = { x: 6.15, z: 4.1 };
const PLAYER_SPEED = 2.15, RUN_SPEED = 4.0, NPC_SPEED = 0.8, RADIUS = 0.25;
const bounds = (x, y, z, sx, sy, sz) => ({ min: [x-sx/2,y-sy/2,z-sz/2], max: [x+sx/2,y+sy/2,z+sz/2] });
export const OFFICE_COLLIDERS = [
  bounds(0,-.09,0,13.2,.18,9.1),
  bounds(-6.6,1.65,0,.16,3.3,9.1), bounds(6.6,1.65,0,.16,3.3,9.1),
  bounds(0,1.65,-4.55,13.2,3.3,.16), bounds(0,1.65,4.55,13.2,3.3,.16),
  bounds(-5.25,.48,-3.55,1,.96,.6), bounds(5.75,.24,-3.7,.44,.48,.44),
  ...DESKS.flatMap(({x,z}) => [bounds(x,.42,z,1.9,.84,.96), bounds(x,.55,z+1.05,.55,1.1,.65)]),
];

export function isWalkable(x, z, radius = RADIUS) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || Math.abs(x) > BOUNDS.x || Math.abs(z) > BOUNDS.z) return false;
  return !DESKS.some(desk => Math.abs(x - desk.x) < 0.95 + radius && Math.abs(z - desk.z) < 0.48 + radius);
}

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
    time: 0, controller, player: controller.state,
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
  const right = Number(Boolean(input.right)) - Number(Boolean(input.left));
  const forward = Number(Boolean(input.down)) - Number(Boolean(input.up));
  const yaw = Number.isFinite(input.cameraYaw) ? input.cameraYaw : 0;
  const dx = right * Math.cos(yaw) + forward * Math.sin(yaw);
  const dz = forward * Math.cos(yaw) - right * Math.sin(yaw);
  const people = world.people.map(person => bounds(person.x,.9,person.z,.5,1.8,.5));
  world.controller.step(dt, { x: dx, z: dz, run: input.run, jump: input.jump }, [...OFFICE_COLLIDERS, ...people]);
  world.playerMotion = world.animator.step(dt, world.player);
  for (const person of world.people) {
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
