import { Game } from 'maverick';
import { registerProject } from '../generated/registerProject';

export class MyGame extends Game {
  constructor() {
    super({ name: 'MyGame', viewport: { width: 640, height: 360, bgColor: '#0f172a' } });
  }

  onReady(): void {
    registerProject(this);
    this.Scenes.switchTo('starter', this);
  }

  onDisengaged(): void {}
}
