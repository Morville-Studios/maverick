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
      const canvas = game.mount(root, { shell: { title: 'Kung Fu', filter: 'pixelated', brightness: 100, storageKey: 'kungfu' } });
      canvas.focus();
    }
  } catch (error) {
    if (statusEl) {
      statusEl.textContent = `Kung-Fu could not start: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
})();
