import { KungFuGame } from './KungFuGame.js';

// The hosted editor prepares assets before mounting the selected scene.
export class MyGame extends KungFuGame {
  prepareEditorPlay() { return this.initialize(); }
}
