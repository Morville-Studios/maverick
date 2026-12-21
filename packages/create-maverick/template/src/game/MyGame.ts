import { Game } from '@morvillestudios/maverick';
import { getLoadingPlan, getStartupSceneId, registerProject } from '../generated/registerProject';
import { configureInput } from './InputPreset';

// Structural types allow projects pinned to the previous SDK to compile during migration.
interface ProjectBatch {
  image(id: string, url: string, optional: boolean): void;
  audio(id: string, url: string, optional: boolean): void;
  task(id: string, load: () => Promise<void>, optional: boolean): void;
}

export class MyGame extends Game {
  constructor() {
    super({ name: 'MyGame', viewport: { width: 640, height: 360, bgColor: '#0f172a' }, accessibilityHost: typeof document === 'undefined' ? undefined : document.getElementById('maverick-accessibility') ?? undefined });
  }

  override onDraw(...args: Parameters<Game['onDraw']>): void {
    this.Viewport.clear();
    super.onDraw(...args);
  }

  managedLaunch = false;

  launchProject(id = getStartupSceneId(), quickPlay = false) {
    const plan = getLoadingPlan(this);
    const enqueue = (batch: ProjectBatch, keys: string[], optional = false) => {
      for (const key of keys) {
        const resource = plan.media.get(key)!;
        const [type, name] = key.split(':');
        if (type === 'spritesheet') batch.image(name, resource.url, optional);
        if (type === 'sound') batch.audio(name, resource.url, optional);
        if (resource.font) batch.task(key, resource.font, optional);
      }
    };
    configureInput(this);
    this.managedLaunch = true;
    registerProject(this);
    const bind = (host: object, required: string[], optional: string[] = []) => {
      const prior = (host as {onPreload?: (batch: ProjectBatch) => void}).onPreload;
      Object.assign(host, { onPreload(batch: ProjectBatch) {
        prior?.call(host, batch);
        enqueue(batch, required);
        enqueue(batch, optional, true);
      } });
    };
    bind(this, plan.shared);
    this.prepareFrames = () => {
      for (const [key, item] of plan.media) {
        if (item.frames && this.Sprites.hasSource(key.slice('spritesheet:'.length))) item.frames();
      }
    };
    for (const [sceneId, bundle] of Object.entries(plan.scenes)) {
      const scene = this.Scenes.get(sceneId);
      bind(scene, bundle.required ?? [], bundle.optional);
      const enter = scene.onEnter.bind(scene);
      scene.onEnter = game => {
        this.prepareFrames();
        enter(game);
      };
    }
    const managed = this as unknown as { launch(id: string, options: object): {ready: Promise<void>} };
    return managed.launch(id, { ...plan.settings, logo: plan.logo, quickPlay, target: this.Viewport.Canvas?.parentElement });
  }

  private prepareFrames = () => {};

  onReady(): void {
    if (this.managedLaunch) { this.prepareFrames(); return; }
    configureInput(this);
    registerProject(this);
    this.Scenes.switchTo(getStartupSceneId(), this);
  }

  onDisengaged(): void {}
}
