import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLog, GameLogLevels, GameViewport, parseCssColorRgba, SpriteManager } from '../src';

test('MAV-011: GameViewport falls back cleanly to canvas2d when webgl2 is unavailable and supports draw primitives', () => {
  const logger = new GameLog('vp-gl', GameLogLevels.info);
  const sprites = new SpriteManager(logger);
  const vp = new GameViewport(sprites, logger, { width: 320, height: 240, renderer: 'webgl2' });

  const calls: string[] = [];
  const fakeCtx2d: any = {
    globalCompositeOperation: 'source-over',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    setTransform: () => {},
    clearRect: () => calls.push('clearRect'),
    fillRect: () => calls.push('fillRect'),
    strokeRect: () => calls.push('strokeRect'),
    beginPath: () => {},
    arc: () => calls.push('arc'),
    fill: () => calls.push('fill'),
    stroke: () => calls.push('stroke'),
    moveTo: () => {},
    lineTo: () => {},
  };

  vp.attachCanvas({
    width: 0,
    height: 0,
    getContext: (type: string) => (type === '2d' ? fakeCtx2d : null),
  } as any);

  assert.equal(vp.ActiveRenderer, 'canvas2d');
  vp.setBlendMode('additive');
  assert.equal(fakeCtx2d.globalCompositeOperation, 'lighter');
  vp.setBlendMode('normal');
  assert.equal(fakeCtx2d.globalCompositeOperation, 'source-over');

  vp.drawRect(10, 20, 40, 30, '#00d4ff', '#ffffff', 2);
  vp.drawCircle(50, 50, 12, '#ff8c1a');
  vp.drawLine(0, 0, 100, 100, '#ffffff', 2);
  assert.ok(calls.includes('fillRect'));
  assert.ok(calls.includes('strokeRect'));
  assert.ok(calls.includes('arc'));
  assert.ok(calls.includes('stroke'));

  assert.deepEqual(parseCssColorRgba('#00ff00', 0.5), [0, 1, 0, 0.5]);
});
