import { mock } from 'node:test';
import { GameViewport } from '../src';

// Portable tests record commands without shipping a simulation renderer.
// The browser tests use the real factory, WebGL2 submission and readback.
export function recordSurface() {
  const prototype = GameViewport.prototype as unknown as { openSurface(canvas: HTMLCanvasElement): unknown };
  return mock.method(prototype, 'openSurface', (canvas: HTMLCanvasElement) => {
    const probe = (canvas as unknown as { commands?: () => Record<string, unknown> }).commands?.() ?? {};
    return {
      draw: probe,
      resize(w: number, h: number, ratio: number) {
        canvas.width = Math.floor(w * ratio);
        canvas.height = Math.floor(h * ratio);
      },
      draw3D: probe.draw3D,
      lighting: probe.lighting,
      flush: probe.flush ?? (() => {}),
      dispose: probe.dispose ?? (() => {}),
      discard() {},
    };
  });
}
