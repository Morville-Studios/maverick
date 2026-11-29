import {
  AssetManifestLoader,
  Game,
  SaveManager,
} from 'maverick';
import { createKungFuManifest } from '../content/systems/assetManifest.js';
import {
  advanceProgressionOnWin,
  awardPoints,
  createInitialRunProgress,
  type RunProgress,
} from '../content/systems/CombatRules.js';
import { FIGHTER_SCALE, H, SPRITE_SCALE, W } from '../content/systems/constants.js';
import { registerProject } from '../generated/registerProject.js';

// Physical x coordinate of each pose's torso/stance pivot within its 224 px cell.
// GameViewport flips sprites around the element position, so using the same
// pivot for both directions keeps the visible fighter on its combat position.
const BODY_PIVOTS = {
  lee: [102, 110, 130, 145, 75, 100, 110, 150, 105, 92, 92],
  wang: [145, 145, 155, 155, 100, 100, 124, 100, 116],
  tao: [150, 130, 130, 125, 125, 95, 95, 115, 115],
  chen: [112, 100, 105, 150, 105, 105, 88, 85, 115],
  lang: [144, 104, 100, 100, 100, 102, 102, 122, 122],
  mu: [130, 135, 130, 95, 95, 105, 105, 115, 115],
} as const;

type OpponentSheet = Exclude<keyof typeof BODY_PIVOTS, 'lee'>;

export interface Top10Entry {
  name: string;
  score: number;
}

export class KungFuGame extends Game {
  readonly onStatus?: (msg: string) => void;
  readonly saves: SaveManager;

  private assetsReady = false;
  private loading: Promise<void> | null = null;
  private run: RunProgress;

  constructor(onStatus?: (msg: string) => void) {
    super({
      name: 'KungFuMaverick',
      viewport: { width: W, height: H, dpr: SPRITE_SCALE, fps: 60, bgColor: '#000000', showFocusIndicator: false },
    });
    this.onStatus = onStatus;
    this.saves = new SaveManager('maverick_kungfu', 1);
    const top10 = this.getTop10();
    const savedHi = Math.max(this.saves.load<{ hiScore?: number }>('hiscore')?.data?.hiScore ?? 0, top10[0]?.score ?? 0);
    this.run = createInitialRunProgress(savedHi);
  }

  getRun(): RunProgress {
    return this.run;
  }

  getSelectedLevel(): 0 | 1 {
    return this.run.level;
  }

  setSelectedLevel(level: 0 | 1): void {
    this.run = { ...this.run, level };
  }

  getHiScore(): number {
    return this.run.hiScore;
  }

  getTop10(): Top10Entry[] {
    const entries = this.saves.load<{ entries?: Top10Entry[] }>('top10')?.data?.entries;
    if (!Array.isArray(entries)) return [];
    return entries
      .filter((e) => e && typeof e.name === 'string' && typeof e.score === 'number')
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }

  qualifiesTop10(score: number): boolean {
    if (score <= 0) return false;
    const entries = this.getTop10();
    return entries.length < 10 || score > entries[entries.length - 1].score;
  }

  saveTop10Entry(name: string, score: number): Top10Entry[] {
    const clean = (name || '').trim().toUpperCase().slice(0, 10);
    const entries = [...this.getTop10(), { name: clean, score }]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    this.saves.save('top10', { entries });
    if (entries[0] && entries[0].score > this.run.hiScore) {
      this.run = { ...this.run, hiScore: entries[0].score };
      this.saves.save('hiscore', { hiScore: entries[0].score });
    }
    return entries;
  }

  initialize(): Promise<void> {
    if (this.loading) return this.loading;
    this.onStatus?.('Loading sprites...');
    const manifest = createKungFuManifest();
    // Audio decoding can outlast image loading; the title screen does not need to wait for it.
    void AssetManifestLoader.load(
      { version: manifest.version, sounds: manifest.sounds },
      this.Sprites,
      this.Sounds
    ).catch((error: unknown) => {
      this.Logger.warn(`Kung-Fu audio preload failed: ${error instanceof Error ? error.message : String(error)}`);
    });
    this.loading = AssetManifestLoader.load(
      { version: manifest.version, images: manifest.images },
      this.Sprites,
      this.Sounds,
      ({ loaded, total }) => this.onStatus?.(`Loading sprites ${loaded}/${total}...`)
    ).then(() => {
      this.registerSprites();
      this.assetsReady = true;
    }).catch((error: unknown) => {
      const msg = error instanceof Error ? error.message : String(error);
      this.onStatus?.(`Could not load Kung-Fu assets: ${msg}`);
      throw error;
    });
    return this.loading;
  }

  private registerSprites(): void {
    const cell = 56 * SPRITE_SCALE;
    const scale = FIGHTER_SCALE / SPRITE_SCALE;
    for (let pose = 0; pose < 11; pose++) {
      this.Sprites.addSprite(`lee_${pose}`, 'lee', {
        source: 'lee',
        spriteCoordinates: { x: pose * cell, y: 0, width: cell, height: cell },
        renderOffset: { x: -BODY_PIVOTS.lee[pose] * scale, y: -192 * scale },
        scale,
      });
    }

    const registerOpp = (sourceId: OpponentSheet, prefix: string, hasProj?: string) => {
      for (let pose = 0; pose < 9; pose++) {
        this.Sprites.addSprite(`${prefix}_${pose}`, sourceId, {
          source: sourceId,
          spriteCoordinates: { x: pose * cell, y: 0, width: cell, height: cell },
          renderOffset: { x: -BODY_PIVOTS[sourceId][pose] * scale, y: -192 * scale },
          scale,
        });
      }
      if (hasProj) {
        this.Sprites.addSprite(hasProj, sourceId, {
          source: sourceId,
          spriteCoordinates: { x: 9 * cell, y: 0, width: cell, height: cell },
          renderOffset: sourceId === 'chen'
            ? { x: -112 * scale, y: -112 * scale }
            : { x: -96 * scale, y: -96 * scale },
          scale,
        });
      }
    };

    registerOpp('wang', 'opp_wang');
    registerOpp('tao', 'opp_tao', 'proj_fire');
    registerOpp('chen', 'opp_chen', 'proj_chain');
    registerOpp('lang', 'opp_lang', 'proj_shuriken');
    registerOpp('mu', 'opp_mu');

    this.Sprites.addSprite('opp_gong', 'bonus-objects', {
      source: 'bonus-objects',
      spriteCoordinates: { x: 0, y: 0, width: cell, height: cell },
      renderOffset: { x: -96 * scale, y: -176 * scale },
      scale,
    });
    this.Sprites.addSprite('opp_bonus', 'bonus-objects', {
      source: 'bonus-objects',
      spriteCoordinates: { x: cell, y: 0, width: cell, height: cell },
      renderOffset: { x: -96 * scale, y: -96 * scale },
      scale,
    });
  }

  onReady(): void {
    if (!this.assetsReady) {
      throw new Error('Call and await initialize() before mounting KungFu.');
    }
    this.Input.bindAction('left', ['ArrowLeft', 'a', 'A']);
    this.Input.bindAction('right', ['ArrowRight', 'd', 'D']);
    this.Input.bindAction('up', ['ArrowUp', 'w', 'W']);
    this.Input.bindAction('down', ['ArrowDown', 's', 'S']);
    this.Input.bindAction('kick', ['z', 'Z', 'k', 'K']);
    this.Input.bindAction('punch', ['x', 'X', 'j', 'J']);
    this.Input.bindAction('select', ['Tab']);
    this.Input.bindAction('start', ['Enter', ' ']);

    registerProject(this);
    this.Scenes.switchTo('title', this);
  }

  onDisengaged(): void {
    this.UI.clear();
  }

  async startNewRun(): Promise<void> {
    await this.Sounds.unlock().catch(() => {});
    const level = this.run.level;
    this.run = { ...createInitialRunProgress(this.run.hiScore), level };
    // ROM $C2A8 decrements life counter upon entering first fight (3 -> 2)
    this.run = { ...this.run, lives: this.run.lives - 1 };
    this.Scenes.switchTo('fight', this, { type: 'fade', duration: 0.3 });
  }

  addScore(points: number): void {
    const res = awardPoints(this.run, points);
    this.run = res.run;
  }

  handleFightWin(): void {
    this.run = advanceProgressionOnWin(this.run);
    // Entering next fight decrements life counter ($C2A8 after $C350 increment -> net preserved)
    this.run = { ...this.run, lives: Math.max(0, this.run.lives - 1) };
    this.Scenes.switchTo('fight', this, { type: 'fade', duration: 0.35 });
  }

  handleFightLoss(): void {
    if (this.run.lives <= 0) {
      this.Scenes.switchTo('gameover', this, { type: 'fade', duration: 0.4 });
      return;
    }
    this.run = { ...this.run, lives: this.run.lives - 1 };
    this.Scenes.switchTo('fight', this, { type: 'fade', duration: 0.35 });
  }

}
