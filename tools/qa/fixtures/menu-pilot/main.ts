import { MyGame } from './game/MyGame';

const root = document.getElementById('game-root');
if (root) {
  const game = new MyGame();
  (window as Window & { __menuPilot?: MyGame }).__menuPilot = game;
  game.mount(root);
}
