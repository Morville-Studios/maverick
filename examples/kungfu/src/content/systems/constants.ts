export const W = 256;
export const H = 240;
export const SPRITE_SCALE = 4;
/** Enlarges combat art and contact geometry without changing the stage grid. */
export const FIGHTER_SCALE = 1.5;
export const combatPx = (basePixels: number): number => basePixels * FIGHTER_SCALE;
export const GROUND_Y = 191;
export const MIN_X = 35;  // 0x23
export const MAX_X = 222; // 0xDE
export const MAX_DAMAGE = 9;
export const EXTRA_LIFE_1 = 30000;
export const EXTRA_LIFE_2 = 100000;

/** Jump Y-delta table (signed pixel offsets per 60Hz tick, ~56px peak over 38 ticks). */
export const JUMP_Y_DELTAS: readonly number[] = [
  0, -5, -5, -5, -5, -4, -4, -4, -3, -3, -3, -3, -2, -2, -2, -2, -1, -1, -1,
  1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 0,
];

/** ROM $E47E six distance thresholds per opponent index (0..4). */
export const OPPONENT_DISTANCE_BANDS: readonly (readonly number[])[] = [
  [0x0e, 0x24, 0x30, 0x48, 0x50, 0x70], // 0: WANG
  [0x0a, 0x14, 0x2c, 0x40, 0x50, 0x70], // 1: TAO
  [0x0c, 0x23, 0x30, 0x40, 0x50, 0x70], // 2: CHEN
  [0x0b, 0x15, 0x23, 0x3c, 0x58, 0x70], // 3: LANG
  [0x15, 0x20, 0x38, 0x45, 0x60, 0x70], // 4: MU
];

/** ROM $E73E LEVEL 1 / LEVEL 2 difficulty threshold table. */
export const LEVEL_THRESHOLD_TABLE: readonly number[] = [
  4, 3, 2, 3, 1, 1, 2, 1, 2, 1, 1, 1,
];

export interface OpponentDef {
  readonly index: number;
  readonly name: string;
  readonly arena: 'arena1' | 'arena2';
  readonly spriteId: string;
  readonly altSpriteId: string;
  readonly projectileKind: 'none' | 'fireball' | 'chain' | 'shuriken';
  readonly moveSpeed: number;
  readonly attackCooldown: number;
}

export const OPPONENTS: readonly OpponentDef[] = [
  { index: 0, name: 'WANG', arena: 'arena1', spriteId: 'opp_wang', altSpriteId: 'opp_wang_atk', projectileKind: 'none', moveSpeed: 0.9, attackCooldown: 46 },
  { index: 1, name: 'TAO', arena: 'arena1', spriteId: 'opp_tao', altSpriteId: 'opp_tao_atk', projectileKind: 'fireball', moveSpeed: 0.85, attackCooldown: 52 },
  { index: 2, name: 'CHEN', arena: 'arena1', spriteId: 'opp_chen', altSpriteId: 'opp_chen_atk', projectileKind: 'chain', moveSpeed: 0.95, attackCooldown: 44 },
  { index: 3, name: 'LANG', arena: 'arena2', spriteId: 'opp_lang', altSpriteId: 'opp_lang_atk', projectileKind: 'shuriken', moveSpeed: 1.15, attackCooldown: 40 },
  { index: 4, name: 'MU', arena: 'arena2', spriteId: 'opp_mu', altSpriteId: 'opp_mu_atk', projectileKind: 'none', moveSpeed: 1.2, attackCooldown: 34 },
];
