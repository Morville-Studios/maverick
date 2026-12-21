import {
  AssetManifestLoader,
  Game,
  SaveManager,
} from '@morvillestudios/maverick';
import { createKungFuManifest } from '../content/systems/assetManifest.js';
import {
  advanceProgressionOnWin,
  awardPoints,
  createInitialRunProgress,
  type RunProgress,
} from '../content/systems/CombatRules.js';
import { FIGHTER_SCALE, H, SPRITE_SCALE, W } from '../content/systems/constants.js';
import { getManagedSheet, registerProject } from '../generated/registerProject.js';

type OpponentSheet = 'wang' | 'tao' | 'chen' | 'lang' | 'mu';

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
      viewport: { renderer: 'three', width: W, height: H, dpr: SPRITE_SCALE, fps: 60, bgColor: '#000000', showFocusIndicator: false },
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
    const leeSheet = getManagedSheet('lee-managed');
    for (let pose = 0; pose < leeSheet.frames.length; pose++) {
      const frame = leeSheet.frames[pose];
      this.Sprites.addSprite(`lee_${pose}`, 'lee', {
        source: 'lee', spriteCoordinates: frame.rect,
        renderOffset: { x: -frame.pivot.x * leeSheet.renderScale, y: -frame.pivot.y * leeSheet.renderScale },
        scale: leeSheet.renderScale,
      });
    }

    const registerOpp = (sourceId: OpponentSheet, prefix: string, hasProj?: string) => {
      const sheet = getManagedSheet(`${sourceId}-managed`);
      for (let pose = 0; pose < 9; pose++) {
        const frame = sheet.frames[pose];
        this.Sprites.addSprite(`${prefix}_${pose}`, sourceId, {
          source: sourceId,
          spriteCoordinates: frame.rect,
          renderOffset: { x: -frame.pivot.x * sheet.renderScale, y: -frame.pivot.y * sheet.renderScale },
          scale: sheet.renderScale,
        });
      }
      if (hasProj) {
        const frame = sheet.frames[9];
        this.Sprites.addSprite(hasProj, sourceId, {
          source: sourceId,
          spriteCoordinates: frame.rect,
          renderOffset: { x: -frame.pivot.x * sheet.renderScale, y: -frame.pivot.y * sheet.renderScale },
          scale: sheet.renderScale,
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
    this.Input.bindAction('left', ['ArrowLeft', 'a', 'A', { gamepadButton: 14 }]);
    this.Input.bindAction('right', ['ArrowRight', 'd', 'D', { gamepadButton: 15 }]);
    this.Input.bindAction('up', ['ArrowUp', 'w', 'W', { gamepadButton: 12 }]);
    this.Input.bindAction('down', ['ArrowDown', 's', 'S', { gamepadButton: 13 }]);
    this.Input.bindAction('kick', ['z', 'Z', 'k', 'K', { gamepadButton: 1 }]);
    this.Input.bindAction('punch', ['x', 'X', 'j', 'J', { gamepadButton: 2 }]);
    this.Input.bindAction('start', ['Enter', ' ', { gamepadButton: 9 }]);

    this.Input.bindAction('confirm', [{ gamepadButton: 0 }]);
    this.Input.bindAction('restart', [{ gamepadButton: 8 }]);

    registerProject(this);
    this.Scenes.switchTo('title', this);
  }

  resetSceneInput(): void {
    // A held start button must not jump, pause or restart in the next scene.
    const held = ['confirm', 'restart', 'start'].map(action => this.Input.isActionPressed(action));
    this.Input.clearAll();
    if (held[0]) this.Input.captureGamepadButton(0);
    if (held[1]) this.Input.captureGamepadButton(8);
    if (held[2]) this.Input.captureGamepadButton(9);
  }

  onDisengaged(): void {
    this.UI.clear();
  }

  async startNewRun(): Promise<void> {
    // Gamepad input may leave browser audio locked until a key or pointer event.
    void this.Sounds.unlock().catch(() => {});
    const level = this.run.level;
    this.run = { ...createInitialRunProgress(this.run.hiScore), level };
    this.run = { ...this.run, lives: this.run.lives - 1 };
    this.Scenes.switchTo('fight', this, { type: 'fade', duration: 0.3 });
  }

  addScore(points: number): void {
    const res = awardPoints(this.run, points);
    this.run = res.run;
  }

  handleFightWin(): void {
    this.run = advanceProgressionOnWin(this.run);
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
