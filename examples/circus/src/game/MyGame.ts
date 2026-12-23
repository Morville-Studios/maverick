import { CircusGame } from './CircusGame.js';

// The hosted editor prepares assets before mounting the selected scene.
export class MyGame extends CircusGame {
  prepareEditorPlay() { return this.initialize(); }
}
