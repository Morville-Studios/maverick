import { Game } from '@morvillestudios/maverick';
import { getStartupSceneId, registerProject } from '../generated/registerProject';
import { configureInput } from './InputPreset';

export class MyGame extends Game {
  constructor() {
    super({ name: 'MyGame', viewport: { width: 640, height: 360, bgColor: '#0f172a' }, accessibilityHost: typeof document === 'undefined' ? undefined : document.getElementById('maverick-accessibility') ?? undefined });
  }

  override onDraw(...args: Parameters<Game['onDraw']>): void {
    this.Viewport.clear();
    super.onDraw(...args);
  }

  onReady(): void {
    configureInput(this);
    registerProject(this);
    this.Scenes.switchTo(getStartupSceneId(), this);
  }

  onDisengaged(): void {}
}
