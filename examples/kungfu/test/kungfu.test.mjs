import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import {
  CombatSimulation,
  advanceProgressionOnWin,
  awardPoints,
  createInitialRunProgress,
} from '../../../.tmp-test/kungfu/content/systems/CombatRules.js';
import { FIGHTER_SCALE, combatPx } from '../../../.tmp-test/kungfu/content/systems/constants.js';

const originalImage = globalThis.Image;
let KungFuGame;

class LoadedImage {
  complete = true;
  naturalWidth = 256;
  set src(value) { this.path = value; }
}

before(async () => {
  globalThis.Image = LoadedImage;
  const outfile = fileURLToPath(new URL('../../../.tmp-test/kungfu/KungFuGame.bundle.mjs', import.meta.url));
  await build({
    entryPoints: [fileURLToPath(new URL('../src/game/KungFuGame.ts', import.meta.url))],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    external: ['maverick'],
  });
  ({ KungFuGame } = await import(`file:///${outfile.replace(/\\/g, '/')}`));
});
after(() => { globalThis.Image = originalImage; });

test('Modern Kung Fu sheets preserve every registered 4x frame and backdrop size', () => {
  const sheets = {
    lee: [2464, 224], wang: [2016, 224], tao: [2240, 224],
    chen: [2240, 224], lang: [2240, 224], mu: [2016, 224],
    bonus_objects: [448, 224], title: [1024, 960],
    arena1: [1024, 960], arena2: [1024, 960], bonus: [1024, 960],
  };
  for (const [name, dimensions] of Object.entries(sheets)) {
    const png = readFileSync(fileURLToPath(new URL(`../src/content/spritesheets/${name}.png`, import.meta.url)));
    assert.equal(png.subarray(1, 4).toString(), 'PNG', `${name} is a PNG`);
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], dimensions, `${name} dimensions`);
  }
});

test('fighter pivots and projectile centers match their simulated positions', async () => {
  const game = new KungFuGame();
  await game.initialize();
  const idleCenters = {
    lee: 102, wang: 146, tao: 150, chen: 111, lang: 144, mu: 130,
  };
  for (const [name, center] of Object.entries(idleCenters)) {
    const sprite = game.Sprites.getSprite(name === 'lee' ? 'lee_0' : `opp_${name}_0`);
    assert.equal(sprite.scale, FIGHTER_SCALE / 4, `${name} uses 1.5x combat scale`);
    assert.ok(Math.abs(sprite.renderOffset.x + center * sprite.scale) <= 1.5, `${name} idle stance centers on combat x`);
    assert.equal(sprite.renderOffset.y + 192 * sprite.scale, 0, `${name} stands on combat ground y`);
  }
  const projectileCenters = {
    proj_fire: [96.5, 97.5], proj_chain: [112, 112],
    proj_shuriken: [95.5, 95.5], opp_bonus: [96.5, 100],
  };
  for (const [id, [x, y]] of Object.entries(projectileCenters)) {
    const sprite = game.Sprites.getSprite(id);
    assert.equal(sprite.scale, FIGHTER_SCALE / 4, `${id} uses 1.5x combat scale`);
    assert.ok(Math.abs(sprite.renderOffset.x + x * sprite.scale) <= 2, `${id} centers on projectile x`);
    assert.ok(Math.abs(sprite.renderOffset.y + y * sprite.scale) <= 2, `${id} centers on projectile y`);
  }
});

test('Wang staff and kick use their visible attack reaches', () => {
  const strike = (pose, distance) => {
    const sim = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
    sim.phase = 'active';
    sim.lee.x = 100;
    sim.opponent.x = 100 + distance;
    sim.oppAttackTimer = 9;
    sim.oppStrikePose = pose;
    sim.step({});
    return sim.lee.damage;
  };
  assert.ok(strike(4, combatPx(44)) > 0, 'scaled 66px staff reaches Lee at its edge');
  assert.equal(strike(4, combatPx(44) + 0.1), 0, 'staff misses just beyond its edge');
  assert.ok(strike(6, combatPx(28)) > 0, 'scaled 42px kick reaches Lee at its edge');
  assert.equal(strike(6, combatPx(28) + 0.1), 0, 'kick misses just beyond its edge');
});

test('1.5x Lee attack and projectile contact edges are symmetric', () => {
  assert.equal(FIGHTER_SCALE, 1.5);
  const punch = (facing, opponentX) => {
    const sim = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
    sim.lee.x = 100;
    sim.lee.facing = facing;
    sim.lee.pose = 2;
    sim.lee.actionCode = 0x10;
    sim.opponent.x = opponentX;
    sim.checkLeeAttackHit([]);
    return sim.opponent.damage;
  };
  const contact = combatPx(22 + 12);
  assert.equal(punch(1, 100 + contact), 1, 'right attack touches scaled hurtbox edge');
  assert.equal(punch(1, 100 + contact + 0.1), 0, 'right attack misses beyond edge');
  assert.equal(punch(-1, 100 - contact), 1, 'left attack touches scaled hurtbox edge');
  assert.equal(punch(-1, 100 - contact - 0.1), 0, 'left attack misses beyond edge');

  const projectileHit = (x, y, crouch = false) => {
    const sim = new CombatSimulation({ opponentIndex: 1, isBonusStage: false, level: 0, loop: 0 });
    sim.lee.x = 100;
    sim.lee.pose = crouch ? 4 : 0;
    sim.projectile.active = true;
    sim.projectile.x = x;
    sim.projectile.y = y;
    sim.projectile.vx = 0;
    sim.stepProjectile([]);
    return sim.lee.damage;
  };
  const leeTop = 191 - combatPx(28);
  const radius = combatPx(5);
  assert.ok(projectileHit(100 + combatPx(10), leeTop - radius) > 0, 'projectile touches scaled top and side');
  assert.equal(projectileHit(100 + combatPx(10) + 0.1, leeTop - radius), 0, 'projectile misses beyond side');
  assert.equal(projectileHit(100, leeTop - radius - 0.1), 0, 'projectile misses above top');
  assert.equal(projectileHit(100, 191 - combatPx(28), true), 0, 'crouch ducks under high projectile');
});

test('opponent distance bands and stance spacing expand with fighter scale', () => {
  const sim = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
  assert.equal(sim.computeDistanceBand(combatPx(36) - 0.1), 1);
  assert.equal(sim.computeDistanceBand(combatPx(36)), 2);

  const nextX = (distance) => {
    const fight = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
    fight.phase = 'active';
    fight.lee.x = 100;
    fight.opponent.x = 100 + distance;
    fight.oppCooldown = 1;
    fight.step({});
    return fight.opponent.x;
  };
  assert.ok(nextX(40) > 140, 'Wang retreats inside scaled 45px minimum');
  assert.equal(nextX(50), 150, 'Wang holds stance inside scaled spacing band');
  assert.ok(nextX(70) < 170, 'Wang advances beyond scaled 66px maximum');
});

test('CombatRules: Lee attack lock lasts 20 ticks and simultaneous punch+kick is ignored', () => {
  const sim = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
  sim.phase = 'active';

  // Simultaneous punch + kick does not trigger an attack (ROM $D3D7)
  const bothEvents = sim.step({ punchJustPressed: true, kickJustPressed: true });
  assert.equal(bothEvents.some((e) => e.type === 'attack'), false);
  assert.equal(sim.lee.actionTimer, 0);

  // Single kick starts 20-tick lock (0x14)
  const kickEvents = sim.step({ kickJustPressed: true });
  assert.equal(kickEvents.some((e) => e.type === 'attack'), true);
  assert.equal(sim.lee.actionTimer, 20);
  assert.equal(sim.lee.actionCode, 0x20);

  // Subsequent punch during lock is rejected
  const lockedEvents = sim.step({ punchJustPressed: true });
  assert.equal(lockedEvents.some((e) => e.type === 'attack'), false);
  assert.equal(sim.lee.actionTimer, 19);
});

test('CombatRules: Lee jump follows ROM $D1D9 trajectory and returns to GROUND_Y', () => {
  const sim = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
  sim.phase = 'active';
  const startY = sim.lee.y;

  const ev = sim.step({ upJustPressed: true });
  assert.equal(ev.some((e) => e.type === 'jump'), true);
  assert.ok(sim.lee.y === startY); // first delta is 0

  for (let i = 0; i < 19; i++) sim.step({});
  assert.ok(sim.lee.y <= startY - 50, 'Lee reaches ~56px jump height');

  for (let i = 0; i < 25; i++) sim.step({});
  assert.equal(sim.lee.y, startY, 'Lee lands back at GROUND_Y');
  assert.equal(sim.lee.jumpIdx, -1);
});

test('CombatRules: Lee jump cleanly dodges an oncoming projectile', () => {
  const sim = new CombatSimulation({ opponentIndex: 1, isBonusStage: false, level: 0, loop: 0 });
  sim.phase = 'active';
  sim.lee.x = 100;
  sim.projectile.active = true;
  sim.projectile.x = 140;
  sim.projectile.y = sim.lee.y - combatPx(22);
  sim.projectile.vx = -2.1;

  sim.step({ upJustPressed: true });
  for (let i = 0; i < 20; i++) sim.step({});
  assert.equal(sim.lee.damage, 0, 'Jumping over projectile takes 0 damage');
});

test('CombatRules: hitstop freezes briefly on hit, sets smack impact, and Lee can destroy projectiles', () => {
  const sim = new CombatSimulation({ opponentIndex: 1, isBonusStage: false, level: 0, loop: 0 });
  sim.phase = 'active';
  sim.lee.x = 100;
  sim.projectile.active = true;
  sim.projectile.x = 130;
  sim.projectile.y = sim.lee.y - combatPx(24);
  sim.projectile.vx = -2.1;

  sim.step({ punchJustPressed: true });
  // Step until active hit window (actionTimer <= 14)
  for (let i = 0; i < 6; i++) sim.step({});
  assert.equal(sim.projectile.active, false, 'Punch destroys oncoming projectile');
  assert.ok(sim.hitstopTimer > 0 && sim.impactTimer > 0, 'Hitstop and smack impact activate on hit');

  // During hitstop, opponent/lee positions stay frozen
  const frozenTick = sim.tick;
  const leeX = sim.lee.x;
  sim.step({ right: true });
  assert.equal(sim.tick, frozenTick + 1);
  assert.equal(sim.lee.x, leeX, 'Simulation freezes during hitstop');
});

test('CombatRules: high attack misses low projectile, cornered opponent dashes out, and Mu performs super dash', () => {
  // High punch does NOT destroy a low projectile (y = GROUND_Y - 10)
  const lowProj = new CombatSimulation({ opponentIndex: 1, isBonusStage: false, level: 0, loop: 0 });
  lowProj.phase = 'active';
  lowProj.lee.x = 100;
  lowProj.projectile.active = true;
  lowProj.projectile.x = 114;
  lowProj.projectile.y = lowProj.lee.y - 10;
  lowProj.projectile.vx = -2.0;
  lowProj.step({ punchJustPressed: true });
  for (let i = 0; i < 6; i++) lowProj.step({});
  assert.equal(lowProj.lee.damage, 2, 'High punch misses low projectile so it hits Lee for 2 bars on loop 0');

  // Cornered opponent dashes out toward the opposite side
  const corner = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
  corner.phase = 'active';
  corner.opponent.x = 220;
  corner.lee.x = 180;
  corner.oppCooldown = 5;
  corner.step({});
  assert.ok(corner.oppDashTimer > 0 && corner.oppDashVx < 0, 'Cornered opponent dashes out away from corner');

  // If stunned or fight ends mid-air, opponent falls back to GROUND_Y
  corner.step({});
  assert.ok(corner.opponent.y < 191, 'Opponent is airborne during dash');
  corner.opponent.stunTimer = 12;
  for (let i = 0; i < 12; i++) corner.step({});
  assert.equal(corner.opponent.y, 191, 'Airborne opponent returns to GROUND_Y when stunned');

  // Mu performs super dash at mid/long range
  const mu = new CombatSimulation({ opponentIndex: 4, isBonusStage: false, level: 0, loop: 0 });
  mu.phase = 'active';
  mu.lee.x = 64;
  mu.opponent.x = 168;
  mu.oppCooldown = 0;
  mu.step({});
  assert.ok(mu.oppDashTimer > 0 && mu.opponent.pose === 8, 'Mu triggers super dash pose 8');
});

test('CombatRules: Tao fires high/low fireballs, Chen extends hammer chain, and Lang retreats while throwing ninja stars', () => {
  // Tao (1) high & low fireballs
  const tao = new CombatSimulation({ opponentIndex: 1, isBonusStage: false, level: 0, loop: 0 });
  tao.phase = 'active';
  tao.oppCooldown = 0;
  tao.step({});
  assert.equal(tao.projectile.active, true);
  assert.equal(tao.projectile.kind, 'fireball');

  // Chen (2) extensible hammer chain
  const chen = new CombatSimulation({ opponentIndex: 2, isBonusStage: false, level: 0, loop: 0 });
  chen.phase = 'active';
  chen.lee.x = 110; // dx = 58
  chen.oppCooldown = 0;
  chen.step({});
  assert.equal(chen.chainExtending, true);
  assert.ok(chen.chainLength > 0);
  for (let i = 0; i < 40; i++) chen.step({});
  assert.equal(chen.chainLength, 0, 'Hammer chain retracts back to Chen');

  // Lang (3) retreats when chased and throws shurikens at range
  const langClose = new CombatSimulation({ opponentIndex: 3, isBonusStage: false, level: 0, loop: 0 });
  langClose.phase = 'active';
  langClose.lee.x = 130; // dx = 38 < 68
  const startX = langClose.opponent.x;
  langClose.step({});
  assert.ok(langClose.opponent.x > startX, 'Lang retreats away when chased');

  const langFar = new CombatSimulation({ opponentIndex: 3, isBonusStage: false, level: 0, loop: 0 });
  langFar.phase = 'active';
  langFar.lee.x = 64;
  langFar.oppCooldown = 0;
  langFar.step({});
  assert.equal(langFar.projectile.active, true);
  assert.equal(langFar.projectile.kind, 'shuriken');
});

test('CombatRules: roster progression follows Wang -> Tao -> Chen -> Bonus -> Lang -> Mu -> wrap', () => {
  let run = createInitialRunProgress();
  const order = [];
  for (let i = 0; i < 7; i++) {
    order.push(run.isBonusStage ? 'BONUS' : run.opponentIndex);
    run = advanceProgressionOnWin(run);
  }
  assert.deepEqual(order, [0, 1, 2, 'BONUS', 3, 4, 0]);
  assert.equal(run.loop, 1);
  assert.equal(run.stage, 8);
});

test('CombatRules: extra life is awarded at 30,000 points', () => {
  let run = createInitialRunProgress();
  const r1 = awardPoints(run, 29900);
  assert.equal(r1.gainedLife, false);
  assert.equal(r1.run.lives, 3);

  const r2 = awardPoints(r1.run, 200);
  assert.equal(r2.gainedLife, true);
  assert.equal(r2.run.lives, 4);
  assert.equal(r2.run.score, 30100);
});

test('CombatSimulation: 9 hits KO opponent and Bonus stage clears on target collision', () => {
  const sim = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
  sim.phase = 'active';
  sim.lee.x = 152;
  sim.opponent.x = 168;

  for (let hit = 0; hit < 9; hit++) {
    sim.lee.x = sim.opponent.x - 16;
    sim.oppCooldown = 999;
    sim.lee.damage = 0;
    sim.lee.stunTimer = 0;
    sim.lee.actionTimer = 0;
    sim.opponent.stunTimer = 0;
    sim.hitstopTimer = 0;
    sim.step({ kickJustPressed: true });
    for (let t = 0; t < 10; t++) sim.step({});
  }
  assert.equal(sim.opponent.damage, 9);
  assert.equal(sim.phase, 'won');

  const bonus = new CombatSimulation({ opponentIndex: 0, isBonusStage: true, level: 0, loop: 0 });
  bonus.phase = 'active';
  bonus.step({});
  assert.equal(bonus.projectile.active, true);
  bonus.projectile.x = bonus.lee.x;
  bonus.projectile.y = bonus.lee.y - 18;
  const bEvents = bonus.step({});
  assert.equal(bonus.phase, 'won');
  assert.equal(bEvents.some((e) => e.type === 'bonus-clear'), true);
});

test('KungFuGame: title start, 3-loss game over, and Top 10 save', async () => {
  const game = new KungFuGame();
  await game.initialize();
  game.onReady();
  assert.equal(game.Scenes.Current?.Id, 'title');
  assert.equal(game.getSelectedLevel(), 0);

  await game.startNewRun();
  game.Scenes.update(game, 0.4);
  assert.equal(game.Scenes.Current?.Id, 'fight');
  // Entered first fight with 2 lives remaining (3 -> 2 per ROM $C2A8)
  assert.equal(game.getRun().lives, 2);

  game.addScore(1500);
  // Lose 3 fights -> game over
  game.handleFightLoss();
  assert.equal(game.getRun().lives, 1);
  game.handleFightLoss();
  assert.equal(game.getRun().lives, 0);
  game.handleFightLoss();
  game.Scenes.update(game, 0.5);
  assert.equal(game.Scenes.Current?.Id, 'gameover');
  assert.equal(game.Scenes.Current.enteringName, true);

  game.Scenes.Current.nameInput.value = 'LEE';
  game.Scenes.Current.submitName();
  assert.deepEqual(game.getTop10()[0], { name: 'LEE', score: 1500 });

  // Submitting an empty name does NOT default to 'LEE'
  game.saveTop10Entry('   ', 900);
  const blankEntry = game.getTop10().find((e) => e.score === 900);
  assert.deepEqual(blankEntry, { name: '', score: 900 });
});

test('CombatRules & FightScene: low-HP alarm fires below 25% life and pause mutes music bus', async () => {
  const sim = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
  sim.phase = 'active';
  sim.lee.damage = 6; // 3/9 = 33.3% >= 25%
  const healthyEvents = sim.step({});
  assert.equal(healthyEvents.some((e) => e.type === 'low-hp-alarm'), false);

  sim.lee.damage = 7; // 2/9 = 22.2% < 25%
  const lowEvents = sim.step({});
  assert.equal(lowEvents.some((e) => e.type === 'low-hp-alarm'), true);

  sim.phase = 'lost';
  sim.lowHpAlarmTimer = 0;
  const lostEvents = sim.step({});
  assert.equal(lostEvents.some((e) => e.type === 'low-hp-alarm'), false);

  const game = new KungFuGame();
  await game.initialize();
  game.onReady();
  await game.startNewRun();
  game.Scenes.update(game, 0.4);
  assert.equal(game.Scenes.Current?.Id, 'fight');
  assert.equal(game.Sounds.isBusMuted('music'), false);

  game.Input.setKeyState('Enter', true);
  game.Input.update();
  game.Scenes.update(game, 1 / 60);
  assert.equal(game.Scenes.Current.isPaused(), true);
  assert.equal(game.Sounds.isBusMuted('music'), true);

  game.Input.setKeyState('Enter', false);
  game.Input.update();
  game.Input.setKeyState('Enter', true);
  game.Input.update();
  game.Scenes.update(game, 1 / 60);
  assert.equal(game.Scenes.Current.isPaused(), false);
  assert.equal(game.Sounds.isBusMuted('music'), false);
});

test('Title level selection and FightScene use one engine update per combat tick', async () => {
  const game = new KungFuGame();
  await game.initialize();
  game.onReady();
  const title = game.Scenes.Current;
  assert.equal(game.getSelectedLevel(), 0);
  game.Input.setKeyState('Tab', true);
  game.Input.update();
  title.onUpdate(game, 1 / 60);
  assert.equal(game.getSelectedLevel(), 1);
  game.Input.setKeyState('Tab', false);
  game.Input.update();

  await game.startNewRun();
  game.Scenes.update(game, 0.4);
  const fight = game.Scenes.Current;
  assert.equal(fight.getSimulation().level, 1);
  const before = fight.getSimulation().tick;
  fight.onUpdate(game, 1 / 60);
  assert.equal(fight.getSimulation().tick, before + 1);
});

test('CombatRules: loop damage scales (2 -> 3 -> 4), opponents keep distance, and near-cornered opponents always dash out', () => {
  for (const [loop, expectedDmg] of [[0, 2], [1, 3], [2, 4]]) {
    const sim = new CombatSimulation({ opponentIndex: 1, isBonusStage: false, level: 0, loop });
    sim.phase = 'active';
    sim.lee.x = 100;
    sim.projectile.active = true;
    sim.projectile.x = 104;
    sim.projectile.y = sim.lee.y - 20;
    sim.projectile.vx = -2.5;
    sim.step({});
    assert.equal(sim.lee.damage, expectedDmg, `Loop ${loop} deals ${expectedDmg} bars per hit`);
  }

  // Opponent keeps distance when Lee gets inside short range during cooldown
  const wang = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
  wang.phase = 'active';
  wang.lee.x = 110;
  wang.opponent.x = 128; // dx = 18 < 32
  wang.oppCooldown = 20;
  wang.step({});
  assert.ok(wang.opponent.x > 128, 'Wang backs away from Lee short range');

  // Near-cornered opponent always dashes toward opposite side regardless of cooldown
  const nearCorner = new CombatSimulation({ opponentIndex: 2, isBonusStage: false, level: 0, loop: 0 });
  nearCorner.phase = 'active';
  nearCorner.opponent.x = 56; // within MIN_X + 28 (63)
  nearCorner.lee.x = 100;
  nearCorner.oppCooldown = 30;
  nearCorner.step({});
  assert.ok(nearCorner.oppDashTimer > 0 && nearCorner.oppDashVx > 0, 'Near-cornered opponent dashes toward opposite side');

  // Wang strikes at 44px staff range and transitions from wind-up (pose 2) to active strike (pose 4 or 6)
  const wangStrike = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
  wangStrike.phase = 'active';
  wangStrike.lee.x = 100;
  wangStrike.opponent.x = 144; // dx = 44
  wangStrike.oppCooldown = 0;
  wangStrike.step({});
  assert.equal(wangStrike.opponent.pose, 2, 'Wang starts in wind-up pose 2');
  for (let i = 0; i < 6; i++) wangStrike.step({});
  assert.ok(wangStrike.opponent.pose === 4 || wangStrike.opponent.pose === 6, 'Wang transitions to active staff thrust/kick pose');

  // Post-hit with large space behind: rushes backwards away from Lee
  const postHitBack = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
  postHitBack.phase = 'active';
  postHitBack.lee.x = 80;
  postHitBack.opponent.x = 110; // spaceBehind = 222 - 110 = 112 >= 52
  postHitBack.opponent.stunTimer = 1;
  postHitBack.step({});
  assert.ok(postHitBack.oppDashTimer > 0 && postHitBack.oppDashVx > 0, 'Opponent rushes backwards when space behind is large');

  // Post-hit with little space behind: jumps across behind Lee
  const postHitCorner = new CombatSimulation({ opponentIndex: 0, isBonusStage: false, level: 0, loop: 0 });
  postHitCorner.phase = 'active';
  postHitCorner.lee.x = 180;
  postHitCorner.opponent.x = 205; // spaceBehind = 222 - 205 = 17 < 52
  postHitCorner.opponent.stunTimer = 1;
  postHitCorner.step({});
  assert.ok(postHitCorner.oppDashTimer > 0 && postHitCorner.oppDashVx < 0, 'Opponent jumps across behind Lee when space behind is tight');
  postHitCorner.step({});
  assert.ok(postHitCorner.opponent.y < 191, 'Opponent is airborne during corner-escape jump');

  // Fireball does not pause when Tao is hit (hitstop/stun)
  const taoFb = new CombatSimulation({ opponentIndex: 1, isBonusStage: false, level: 0, loop: 0 });
  taoFb.phase = 'active';
  taoFb.lee.x = 60;
  taoFb.opponent.x = 180;
  taoFb.projectile.active = true;
  taoFb.projectile.x = 140;
  taoFb.projectile.y = taoFb.lee.y - 24;
  taoFb.projectile.vx = -2.15;
  taoFb.hitstopTimer = 4;
  taoFb.opponent.stunTimer = 10;
  taoFb.step({});
  assert.ok(taoFb.projectile.x < 140, 'Projectile keeps moving during hitstop and opponent stun');
});
