import { MyGame } from './game/MyGame';

const root = document.getElementById('game-root');
if (root) {
  const game = new MyGame();
  if ('launch' in game) {
    game.mount(root, { deferStart: true, shell: { title: document.title } } as Parameters<MyGame['mount']>[1]);
    void game.launchProject().ready.catch(error => console.error('Project loading', error));
  } else {
    // Compatibility with the previously published SDK.
    root.querySelector('[data-maverick-loading]')?.remove();
    (game as MyGame).mount(root);
  }
}
