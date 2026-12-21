import { graphics } from '../../spatial/graphics.js';
import { CircusGame } from './game/CircusGame.js';

const statusEl = document.getElementById('status');
const game = new CircusGame((msg: string) => {
  if (statusEl) statusEl.textContent = msg;
});

(async () => {
  try {
    const root = document.getElementById('game-root');
    if (root) {
      await game.launchCircus(root, (canvas: HTMLCanvasElement) => {
        canvas.focus();
        graphics({canvas, key:'circus', settings:['filter','brightness']});
      }).ready;
    }
  } catch (error) {
    if (statusEl) {
      statusEl.textContent = `Circus could not start: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
})();
