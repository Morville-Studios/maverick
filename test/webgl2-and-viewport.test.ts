import { recordSurface } from './gpu-probe';
import test from 'node:test';
import assert from 'node:assert/strict';
import { GameLog, GameLogLevels, GameViewport, parseCssColorRgba, SpriteManager } from '../src';

test('Three is the default and a missing WebGL2 context never switches the visible canvas to Canvas2D', () => {
  const log = new GameLog('three', GameLogLevels.info);
  const vp = new GameViewport(new SpriteManager(log), log);
  const requested: string[] = [];
  const canvas = {
    ownerDocument: { createElement: () => ({ getContext: () => ({}) }) },
    getContext: (type: string) => { requested.push(type); return null; },
  } as unknown as HTMLCanvasElement;
  assert.throws(() => vp.attachCanvas(canvas), /webgl2-unavailable/);
  assert.deepEqual(requested, ['webgl2']);
  assert.equal(vp.Canvas, null);
  assert.equal(vp.Three, null);
});

test('a single surface receives the world before the interface and owns its teardown', () => {
  const log = new GameLog('mixed', GameLogLevels.info);
  const calls: string[] = [];
  const vp = new GameViewport(new SpriteManager(log), log);
  recordSurface();
  const frame = { nodes: [], camera: { kind: 'perspective', fov: 1, position: [0,0,4], target: [0,0,0] } } as const;
  vp.attachCanvas({ commands: () => ({
    draw3D: (f: typeof frame) => calls.push(f.camera.kind),
    fillRect: () => calls.push('overlay'),
    flush: () => calls.push('flush'),
    dispose: () => calls.push('dispose'),
  }) } as unknown as HTMLCanvasElement);
  vp.draw3D(frame);
  vp.drawRect(0, 0, 8, 8, 'blue');
  vp.flush();
  vp.detachCanvas();
  assert.deepEqual(calls, ['perspective', 'overlay', 'flush', 'dispose']);
  assert.throws(() => vp.draw3D(frame), /mounted Three/);
});

test('MAV-011: recorded GPU commands support draw primitives without a device', () => {
  recordSurface();
  const logger = new GameLog('vp-gl', GameLogLevels.info);
  const sprites = new SpriteManager(logger);
  const vp = new GameViewport(sprites, logger, { width: 320, height: 240 });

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
    commands: () => fakeCtx2d,
  } as any);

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
