import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLog, GameLogLevels, GameViewport, SpriteManager } from '../src';

test('MAV-017: GameViewport.setPostProcess clamps vignette/glow and submits GPU effects', () => {
  const logger = new GameLog('pp', GameLogLevels.info);
  const sprites = new SpriteManager(logger);
  const vp = new GameViewport(sprites, logger, { width: 320, height: 240 });
  const effects: unknown[] = [];
  vp.attachCanvas({ commands: () => ({ flush: (config: unknown) => effects.push(config) }) } as unknown as HTMLCanvasElement);
  vp.setPostProcess({ vignette: 1.5, glow: -0.2, tint: '#ffeedd' });
  assert.deepEqual(vp.PostProcess, { vignette: 1, glow: 0, tint: '#ffeedd' });

  vp.flush();
  assert.deepEqual(effects, [vp.PostProcess]);

  vp.detachCanvas();
  assert.equal(vp.Three, null);
  vp.flush();
  assert.equal(effects.length, 1);
});
