import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLog, GameLogLevels, GameViewport, SpriteManager } from '../src';

test('MAV-017: GameViewport.setPostProcess clamps vignette/glow and draws vignette in Canvas 2D fallback', () => {
  const logger = new GameLog('pp', GameLogLevels.info);
  const sprites = new SpriteManager(logger);
  const vp = new GameViewport(sprites, logger, { width: 320, height: 240 });
  let fills = 0;

  vp.attachCanvas({
    width: 0,
    height: 0,
    getContext: () => ({
      save: () => {},
      restore: () => {},
      setTransform: () => {},
      createRadialGradient: () => ({ addColorStop: () => {} }),
      fillRect: () => { fills += 1; },
      fillStyle: '',
    }),
  } as any);

  vp.setPostProcess({ vignette: 1.5, glow: -0.2, tint: '#ffeedd' });
  assert.deepEqual(vp.PostProcess, { vignette: 1, glow: 0, tint: '#ffeedd' });

  vp.flush();
  assert.equal(fills, 1);

  vp.detachCanvas();
  assert.equal(vp.ActiveRenderer, 'canvas2d');
});
