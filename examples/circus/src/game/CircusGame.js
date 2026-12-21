import {
  AssetManifestLoader,
  Blackboard,
  Game,
  SaveManager,
  UIProgressBar,
} from '../../maverick.esm.js';
import { createCircusManifest } from '../content/systems/assetManifest.js';
import { H, W } from '../content/systems/constants.js';
import { registerProject } from '../generated/registerProject.js';
import performerSheet from '../content/spritesheets/performer-managed.frames.json' with { type: 'json' };
import crowdSheet from '../content/spritesheets/crowd-managed.frames.json' with { type: 'json' };
import walkerSheet from '../content/spritesheets/walker-managed.frames.json' with { type: 'json' };
import ballSheet from '../content/spritesheets/ball-managed.frames.json' with { type: 'json' };
import horseSheet from '../content/spritesheets/horse-managed.frames.json' with { type: 'json' };
import monkeySheet from '../content/spritesheets/monkey-managed.frames.json' with { type: 'json' };
import trapezeSheet from '../content/spritesheets/trapeze-managed.frames.json' with { type: 'json' };

export class CircusGame extends Game {
  constructor(onStatus) {
    super({
      name: 'CircusMaverick',
      viewport: { renderer: 'three', width: W, height: H, dpr: 4, fps: 60, bgColor: '#090d16', showFocusIndicator: false },
    });
    this.onStatus = onStatus;
    this.saves = new SaveManager('maverick_circus', 1);
    const top10 = this.getTop10();
    const savedHi = Math.max(this.saves.load('hiscore')?.data?.hiScore ?? 0, top10[0]?.score ?? 0);
    this.store = new Blackboard({
      score: 0,
      hiScore: savedHi,
      lives: 3,
      stage: 1,
      bonus: 5000,
      muted: false,
      completedStages: [false, false, false, false, false],
      runWon: false,
    });
    this.assetsReady = false;
    this.loading = null;
    this.bonusBar = new UIProgressBar({
      id: 'bonus-bar',
      bounds: { x: 43, y: 24.5, width: 90, height: 5 },
      value: 1,
      trackColor: '#1e293b',
      fillColor: '#fbbf24',
      borderColor: '#ec4899',
    });
  }

  getTop10() {
    const entries = this.saves.load('top10')?.data?.entries;
    if (!Array.isArray(entries)) return [];
    return entries
      .filter((e) => e && typeof e.name === 'string' && typeof e.score === 'number')
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }

  qualifiesTop10(score) {
    if (score <= 0) return false;
    const entries = this.getTop10();
    return entries.length < 10 || score > entries[entries.length - 1].score;
  }

  saveTop10Entry(name, score) {
    const clean = (name || '').trim().toUpperCase().slice(0, 10) || 'PLAYER';
    const entries = [...this.getTop10(), { name: clean, score }]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    this.saves.save('top10', { entries });
    if (entries[0] && entries[0].score > this.store.get('hiScore', 0)) {
      this.store.set('hiScore', entries[0].score);
      this.saves.save('hiscore', { hiScore: entries[0].score });
    }
    return entries;
  }

  registerScenes() {
    registerProject(this);
  }

  manifest() {
    return createCircusManifest();
  }

  onPreload(batch) {
    batch.manifest(this.manifest());
    for (const id of Object.keys(this.Sprites.sources)) batch.task('sheet:' + id, () => this.Sprites.preload(id));
    batch.task('cue:managed-stage-clear', () => this.Sounds.preload('managed-stage-clear'));
  }

  launchCircus(target, onActive) {
    this.managedBoot = true;
    this.registerScenes();
    this.mount(target, { deferStart: true, shell: { title: 'Circus Charlie', filter: 'pixelated', brightness: 100, storageKey: 'circus' } });
    const request = this.launch('title');
    const unsubscribe = this.Assets.subscribe(state => {
      if (state.phase !== 'active') return;
      unsubscribe();
      this.onStatus?.('Title screen ready \u2014 press A / Cross, Space or click to play!');
      onActive?.(this.Viewport.Canvas);
    });
    return request;
  }

  initialize() {
    if (this.loading) return this.loading;
    this.onStatus?.('Loading sprites and 8-bit audio...');
    this.loading = AssetManifestLoader.load(
      this.manifest(),
      this.Sprites,
      this.Sounds
    ).then(() => {
      this.registerSprites();
      this.assetsReady = true;
    }).catch((error) => {
      this.onStatus?.(`Could not load Circus assets: ${error.message || error}`);
      throw error;
    });
    return this.loading;
  }

  onReady() {
    if (this.managedBoot && !this.assetsReady) { this.registerSprites(); this.assetsReady = true; }
    if (!this.assetsReady) throw new Error('Call and await initialize() before mounting Circus.');
    this.Input.bindAction('left', ['ArrowLeft', 'a', 'A', { gamepadButton: 14 }]);
    this.Input.bindAction('right', ['ArrowRight', 'd', 'D', { gamepadButton: 15 }]);
    this.Input.bindAction('jump', [' ', 'ArrowUp', 'w', 'W', 'z', 'Z']);
    this.Input.bindAction('confirm', [{ gamepadButton: 0 }]);
    this.Input.bindAction('menu', ['p', 'P', { gamepadButton: 9 }]);
    this.Input.bindAction('restart', [{ gamepadButton: 8 }]);
    this.Input.bindAction('previous', [{ gamepadButton: 12 }]);
    this.Input.bindAction('next', [{ gamepadButton: 13 }]);
    if (!this.managedBoot) {
      this.registerScenes();
      this.Scenes.switchTo('title', this);
    }
    if (!this.managedBoot) this.onStatus?.('Title screen ready — press A / Cross, Space or click to play!');
  }

  resetControls() {
    // Require release before a held confirm can activate the next screen.
    this.Input.setSuppressed(true);
    this.Input.setSuppressed(false);
  }

  onDisengaged() { this.UI.clear(); }

  onKeyDown(e) {
    const current = this.Scenes.Current;
    if (current?.Id === 'stage-select' && typeof current.handleKeyDown === 'function') {
      if (current.handleKeyDown(e.key)) return;
    }
    if (e.key !== 'm' && e.key !== 'M') return;
    if (current?.Id === 'gameover' && current.enteringName) return;
    this.toggleMute();
  }

  registerSprites() {
    const registerFrames = (sheet, source, prefix) => {
      sheet.frames.forEach((frame, i) => this.Sprites.addSprite(`${prefix}_${i}`, source, {
        source,
        spriteCoordinates: frame.rect,
        renderOffset: { x: -frame.pivot.x * sheet.renderScale, y: -frame.pivot.y * sheet.renderScale },
        scale: sheet.renderScale,
      }));
    };
    registerFrames(crowdSheet, 'crowd', 'crowd');
    registerFrames(performerSheet, 'performer', 'perf');
    registerFrames(walkerSheet, 'walker', 'walk');
    registerFrames(ballSheet, 'ball', 'ball');
    registerFrames(horseSheet, 'horse', 'horse');
    registerFrames(monkeySheet, 'monkey', 'monkey');
    registerFrames(trapezeSheet, 'trapeze', 'trap');
  }

  addScore(pts) {
    const next = this.store.increment('score', pts);
    if (next > this.store.get('hiScore', 0)) {
      this.store.set('hiScore', next);
      this.saves.save('hiscore', { hiScore: next });
    }
  }

  toggleMute() {
    const muted = !this.store.get('muted', false);
    this.store.set('muted', muted);
    this.Sounds.setBusMuted('master', muted);
    return muted;
  }

  resetRunState() {
    this.store.set('score', 0);
    this.store.set('lives', 3);
    this.store.set('stage', 1);
    this.store.set('bonus', 5000);
    this.store.set('completedStages', [false, false, false, false, false]);
    this.store.set('runWon', false);
  }

  isStageCompleted(stageNum) {
    const completed = this.store.get('completedStages', []);
    return Boolean(completed[stageNum - 1]);
  }

  areAllStagesCompleted() {
    const completed = this.store.get('completedStages', []);
    return [0, 1, 2, 3, 4].every((idx) => Boolean(completed[idx]));
  }

  completeStage(stageNum) {
    if (stageNum < 1 || stageNum > 5 || this.isStageCompleted(stageNum)) return false;
    const next = [...this.store.get('completedStages', [false, false, false, false, false])];
    next[stageNum - 1] = true;
    this.store.set('completedStages', next);
    if (this.areAllStagesCompleted()) {
      this.store.set('runWon', true);
    }
    return true;
  }

  async startStage(stageNum = 1, resetScore = false) {
    if (this.isStageCompleted(stageNum)) return false;
    if (resetScore) {
      this.resetRunState();
    }
    this.store.set('stage', stageNum);
    this.store.set('bonus', 5000);
    this.resetControls();
    // playMusic handles audio unlock. Browsers can defer it until a click or keypress.
    const bgmKey = (stageNum === 2 || stageNum === 3) ? 'bgm_stage2' : (stageNum === 5 ? 'bgm_stage5' : 'bgm');
    this.Sounds.playMusic(bgmKey, { volume: 0.45 }).catch(() => {});
    this.Scenes.switchTo(`stage${stageNum}`, this, { type: 'fade', duration: 0.35 });
    return true;
  }

  restartRun() {
    this.resetRunState();
    this.resetControls();
    this.Scenes.switchTo('stage-select', this, { type: 'fade', duration: 0.35 });
  }

  drawHud() {
    const ctx = this.Viewport.Canvas2DContext;
    ctx.save();

    const bgGrad = ctx.createLinearGradient(0, 0, 0, 38);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, 38);

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 36, W, 1.5);
    ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
    ctx.fillRect(0, 34, W, 2);

    const drawPill = (x, y, w, h, border) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 4);
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const pad6 = (n) => String(Math.floor(n)).padStart(6, '0');
    const score = pad6(this.store.get('score', 0));
    const hi = pad6(this.store.get('hiScore', 0));
    const stage = String(this.store.get('stage', 1)).padStart(2, '0');
    const bonusVal = Math.max(0, Math.floor(this.store.get('bonus', 0)));
    const bonus = String(bonusVal).padStart(4, '0');
    const lives = Math.max(0, this.store.get('lives', 0));

    drawPill(6, 4, 82, 15, 'rgba(56, 189, 248, 0.45)');
    drawPill(92, 4, 82, 15, 'rgba(251, 191, 36, 0.45)');
    drawPill(178, 4, 72, 15, 'rgba(244, 114, 182, 0.45)');

    ctx.textBaseline = 'middle';
    ctx.font = 'bold 7px system-ui, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('SCR', 10, 11.5);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText('HI', 97, 11.5);
    ctx.fillStyle = '#f472b6';
    ctx.fillText('STG', 183, 11.5);

    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(score, 84, 12);
    ctx.fillStyle = '#fde047';
    ctx.fillText(hi, 170, 12);
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(stage, 245, 12);

    drawPill(6, 21, 168, 12, 'rgba(236, 72, 153, 0.35)');
    ctx.textAlign = 'left';
    ctx.font = 'bold 7px system-ui, sans-serif';
    ctx.fillStyle = '#f472b6';
    ctx.fillText('BONUS', 11, 27.5);

    this.bonusBar.Value = bonusVal / 5000;
    this.bonusBar.draw(this.Viewport);

    ctx.textAlign = 'right';
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = '#fbcfe8';
    ctx.fillText(bonus, 169, 27.5);

    drawPill(178, 21, 72, 12, 'rgba(251, 113, 133, 0.45)');
    const drawHeart = (hx, hy) => {
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(hx + 1, hy, 2, 1);
      ctx.fillRect(hx + 4, hy, 2, 1);
      ctx.fillRect(hx, hy + 1, 7, 2);
      ctx.fillRect(hx + 1, hy + 3, 5, 1);
      ctx.fillRect(hx + 2, hy + 4, 3, 1);
      ctx.fillRect(hx + 3, hy + 5, 1, 1);
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(hx + 1, hy + 1, 1, 1);
    };
    const shown = Math.min(lives, 5);
    for (let i = 0; i < shown; i++) {
      drawHeart(184 + i * 10, 24);
    }
    if (lives > 5) {
      ctx.textAlign = 'right';
      ctx.font = 'bold 8px monospace';
      ctx.fillStyle = '#fda4af';
      ctx.fillText(`+${lives - 5}`, 246, 27.5);
    } else if (lives === 0) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 7px system-ui, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('LAST', 214, 27.5);
    }

    ctx.restore();
  }
}
