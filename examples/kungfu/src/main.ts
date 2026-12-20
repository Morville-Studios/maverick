import { graphics } from '../../spatial/graphics.js';
import { KungFuGame } from './game/KungFuGame';

const statusEl = document.getElementById('status');
const game = new KungFuGame((msg: string) => {
  if (statusEl) statusEl.textContent = msg;
});

(async () => {
  try {
    await game.initialize();
    const root = document.getElementById('game-root');
    if (root) {
      const canvas = game.mount(root);
      canvas.focus();
      graphics({canvas, key:'kungfu', settings:['filter','brightness']});
    }
  } catch (error) {
    if (statusEl) {
      statusEl.textContent = `Kung-Fu could not start: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
})();
