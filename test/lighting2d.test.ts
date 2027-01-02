import { recordSurface } from './gpu-probe';
recordSurface();
import test from 'node:test';
import assert from 'node:assert/strict';
import { Camera2D, GameLog, GameLogLevels, GameViewport, Lighting2D, SpriteManager } from '../src';

test('MAV-012: Lighting2D manages point lights, culls offscreen lights, and disposes cleanly', () => {
  const lighting = new Lighting2D({ ambientAlpha: 0.8 });
  const torch = lighting.addLight({ id: 'torch', x: 100, y: 100, radius: 80, color: '#ff8c1a' });
  lighting.addLight({ id: 'far', x: 5000, y: 5000, radius: 50 });

  assert.equal(lighting.Lights.length, 2);
  assert.equal(lighting.getLight('torch')?.radius, 80);
  torch.x = 120;
  assert.equal(lighting.getLight('torch')?.x, 120);

  const logger = new GameLog('light', GameLogLevels.info);
  const sprites = new SpriteManager(logger);
  const vp = new GameViewport(sprites, logger, { width: 320, height: 240 });
  const calls: {x:number,y:number,radius:number}[][] = [];
  vp.attachCanvas({
    commands: () => ({
      lighting(_ambient:string, _alpha:number, lights: typeof calls[number]) { calls.push(lights); },
    }),
  } as unknown as HTMLCanvasElement);

  const cam = new Camera2D({ viewportWidth: 320, viewportHeight: 240, x: 160, y: 120 });
  lighting.draw(vp, cam);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].length, 1);
  assert.equal(calls[0][0].x, 120);
  assert.equal(calls[0][0].radius, 80);

  assert.equal(lighting.removeLight('far'), true);
  assert.equal(lighting.Lights.length, 1);
  lighting.dispose();
  assert.equal(lighting.Lights.length, 0);
});
