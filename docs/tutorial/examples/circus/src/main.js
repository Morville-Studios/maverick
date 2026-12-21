import {
  AssetManifestLoader,
  Blackboard,
  Game,
  SaveManager,
  UIProgressBar,
} from '../maverick.esm.js';
import { H, SPRITE_SCALE, W } from './constants.js';
import { GameOverScene } from './scene/GameOverScene.js';
import { Stage1LionScene } from './scene/Stage1LionScene.js';
import { Stage2TightropeScene } from './scene/Stage2TightropeScene.js';
import { Stage3BallScene } from './scene/Stage3BallScene.js';
import { Stage4HorseScene } from './scene/Stage4HorseScene.js';
import { Stage5TrapezeScene } from './scene/Stage5TrapezeScene.js';
import { TitleScene } from './scene/TitleScene.js';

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
    if (!this.Scenes.has('title')) {
      this.Scenes.add(new TitleScene(this));
      this.Scenes.add(new Stage1LionScene(this));
      this.Scenes.add(new Stage2TightropeScene(this));
      this.Scenes.add(new Stage3BallScene(this));
      this.Scenes.add(new Stage4HorseScene(this));
      this.Scenes.add(new Stage5TrapezeScene(this));
      this.Scenes.add(new GameOverScene(this));
    }
  }

  manifest() {
    return {
        version: '0.8.31',
        images: {
          logo: './assets/sprites/logo.png',
          performer: './assets/sprites/performer.png',
          lionOnly: './assets/sprites/lion_only.png',
          walker: './assets/sprites/walker.png',
          trapeze: './assets/sprites/trapeze.png',
          monkey: './assets/sprites/monkey.png',
          monkeyPink: './assets/sprites/monkey_pink.png',
          obstacles: './assets/sprites/obstacles.png',
          pedestal: './assets/sprites/pedestal.png',
          hoop: './assets/sprites/hoop.png',
          hoopSmall: './assets/sprites/hoop_small.png',
          bag: './assets/sprites/bag.png',
          spring: './assets/sprites/spring.png',
          crowd: './assets/sprites/crowd.png',
          ball: './assets/sprites/ball.png',
          horse: './assets/sprites/horse.png',
          horseOnly: './assets/sprites/horse_only.png',
          wave: './assets/sprites/wave.png',
        },
        sounds: {
          bgm: './assets/audio/bgm.wav',
          bgm_stage2: './assets/audio/bgm_stage2.wav',
          bgm_stage5: './assets/audio/bgm_stage5.wav',
          jump: './assets/audio/jump.wav',
          score: './assets/audio/score.wav',
          hurt: './assets/audio/hurt.wav',
          clear: './assets/audio/clear.wav',
          gameover: './assets/audio/gameover.wav',
        },
      };
  }

  onPreload(batch) {
    batch.manifest(this.manifest());
  }

  launchCircus(target, onActive) {
    this.managedBoot = true;
    this.registerScenes();
    this.mount(target, { deferStart: true, shell: { title: 'Circus Charlie', filter: 'pixelated', brightness: 100, storageKey: 'circus' } });
    const request = this.launch('title');
    const unsubscribe = this.Assets.subscribe(state => {
      if (state.phase !== 'active') return;
      unsubscribe();
      this.onStatus?.('Title screen ready \u2014 press Space or click to play!');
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
    this.Input.bindAction('left', ['ArrowLeft', 'a', 'A']);
    this.Input.bindAction('right', ['ArrowRight', 'd', 'D']);
    this.Input.bindAction('jump', [' ', 'ArrowUp', 'w', 'W', 'z', 'Z']);
    if (!this.managedBoot) {
      this.registerScenes();
      this.Scenes.switchTo('title', this);
    }
    if (!this.managedBoot) this.onStatus?.('Title screen ready — press Space or click to play!');
  }

  onDisengaged() { this.UI.clear(); }

  onKeyDown(e) {
    if (e.key !== 'm' && e.key !== 'M') return;
    const current = this.Scenes.Current;
    if (current?.Id === 'gameover' && current.enteringName) return;
    this.toggleMute();
  }

  registerSprites() {
    const S = SPRITE_SCALE;
    for (let i = 0; i < 2; i++) {
      this.Sprites.addSprite(`crowd_${i}`, 'crowd', {
        source: 'crowd',
        spriteCoordinates: { x: i * 128 * S, y: 0, width: 128 * S, height: 48 * S },
        renderOffset: { x: 0, y: 0 },
        scale: 1 / S,
      });
    }
    for (let i = 0; i < 4; i++) {
      this.Sprites.addSprite(`perf_${i}`, 'performer', {
        source: 'performer',
        spriteCoordinates: { x: i * 32 * S, y: 0, width: 32 * S, height: 40 * S },
        renderOffset: { x: 0, y: -8 },
        scale: 1 / S,
      });
      this.Sprites.addSprite(`walk_${i}`, 'walker', {
        source: 'walker',
        spriteCoordinates: { x: i * 24 * S, y: 0, width: 24 * S, height: 24 * S },
        renderOffset: { x: 0, y: 0 },
        scale: 1 / S,
      });
      this.Sprites.addSprite(`ball_${i}`, 'ball', {
        source: 'ball',
        spriteCoordinates: { x: i * 24 * S, y: 0, width: 24 * S, height: 24 * S },
        renderOffset: { x: 0, y: 0 },
        scale: 1 / S,
      });
      this.Sprites.addSprite(`horse_${i}`, 'horse', {
        source: 'horse',
        spriteCoordinates: { x: i * 48 * S, y: 0, width: 48 * S, height: 48 * S },
        renderOffset: { x: -8, y: -16 },
        scale: 1 / S,
      });
    }
    for (let i = 0; i < 3; i++) {
      this.Sprites.addSprite(`monkey_${i}`, 'monkey', {
        source: 'monkey',
        spriteCoordinates: { x: i * 24 * S, y: 0, width: 24 * S, height: 24 * S },
        renderOffset: { x: 0, y: 0 },
        scale: 1 / S,
      });
    }
    for (let i = 0; i < 5; i++) {
      this.Sprites.addSprite(`trap_${i}`, 'trapeze', {
        source: 'trapeze',
        spriteCoordinates: { x: i * 24 * S, y: 0, width: 24 * S, height: 24 * S },
        renderOffset: { x: 0, y: 0 },
        scale: 1 / S,
      });
    }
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

  async startStage(stageNum = 1, resetScore = true) {
    if (resetScore) {
      this.store.set('score', 0);
      this.store.set('lives', 3);
    }
    this.store.set('stage', stageNum);
    this.store.set('bonus', 5000);
    this.Input.clearAll();
    await this.Sounds.unlock();
    const bgmKey = (stageNum === 2 || stageNum === 3) ? 'bgm_stage2' : (stageNum === 5 ? 'bgm_stage5' : 'bgm');
    this.Sounds.playMusic(bgmKey, { volume: 0.45 }).catch(() => {});
    this.Scenes.switchTo(`stage${stageNum}`, this, { type: 'fade', duration: 0.35 });
  }

  restartRun() {
    return this.startStage(1, true);
  }

  drawHud() {
    const ctx = this.Viewport.Canvas2DContext;
    ctx.save();

    // Modern dark slate gradient header bar
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 38);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, 38);

    // Subtle bottom gold accent line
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

    // Top row pills: SCORE, HI, STAGE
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

    // Bottom row: BONUS bar + Lives hearts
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

    // Lives pill with crisp heart icons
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
