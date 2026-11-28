import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Game,
  GameElement,
  GameLog,
  GameLogLevels,
  PrefabRegistry,
  SCENE_SCHEMA_VERSION,
  Scene,
  SceneSerializer,
} from '../src';

class SceneTestGame extends Game {
  onReady(): void {}
  onDisengaged(): void {}
}

class Actor extends GameElement {
  drawOrder?: string[];
  onUpdate(_game: Game, timeDelta: number): void {
    this.State.ticks = (this.State.ticks ?? 0) + 1;
    this.State.lastDelta = timeDelta;
  }
  onDraw(_game: Game, _timeDelta: number): void {
    this.drawOrder?.push(this.Config.name);
  }
}

test('SceneManager switches scenes with onExit/onEnter and Game delegates step', () => {
  const events: string[] = [];
  const drawOrder: string[] = [];
  const game = new SceneTestGame({ name: 'SceneGame', viewport: { fps: 60 } });

  class TrackedScene extends Scene {
    onEnter(): void {
      events.push(`enter:${this.Id}`);
    }
    onExit(): void {
      events.push(`exit:${this.Id}`);
    }
  }

  const menu = new TrackedScene(game.Logger, { id: 'menu' });
  const level1 = new TrackedScene(game.Logger, { id: 'level1', depthSort: true });

  const back = new Actor(game.Logger, { name: 'back', pos: { x: 0, y: 10 } });
  back.drawOrder = drawOrder;
  const front = new Actor(game.Logger, { name: 'front', pos: { x: 0, y: 50 } });
  front.drawOrder = drawOrder;

  level1.Elements.add(front);
  level1.Elements.add(back);

  game.Scenes.add(menu);
  game.Scenes.add(level1);
  assert.throws(() => game.Scenes.add(menu), /already exists/);

  game.Scenes.switchTo('menu', game);
  assert.deepEqual(events, ['enter:menu']);

  game.Scenes.switchTo('level1', game);
  assert.deepEqual(events, ['enter:menu', 'exit:menu', 'enter:level1']);

  game.start();
  try {
    const steps = game.step(1 / 60);
    assert.equal(steps, 1);
    assert.equal(back.State.ticks, 1);
    assert.deepEqual(drawOrder, ['back', 'front']);
  } finally {
    game.terminate();
  }
});

test('SceneSerializer round-trips scenes and migrates v0 schema', () => {
  const logger = new GameLog('test', GameLogLevels.warn);
  const prefabs = new PrefabRegistry();
  prefabs.register('actor', (log, config, state) => new Actor(log, config, state));

  assert.throws(
    () => prefabs.register('actor', (log, config, state) => new Actor(log, config, state)),
    /already registered/
  );

  const original = new Scene(logger, { id: 'town', depthSort: true, metadata: { biome: 'forest' } });
  original.Elements.add(
    prefabs.create(
      'actor',
      logger,
      {
        name: 'npc1',
        parent: 'townRoot',
        sprite: 'villager',
        pos: { x: 120, y: 80 },
        size: { width: 32, height: 48, scale: 1.5 },
        zIndex: 2,
      },
      { hp: 100 }
    )
  );

  const json = SceneSerializer.serialize(original);
  assert.equal(json.version, SCENE_SCHEMA_VERSION);
  assert.equal(json.elements.length, 1);

  const restored = SceneSerializer.deserialize(json, logger, prefabs);
  assert.equal(restored.Id, 'town');
  assert.equal(restored.Config.depthSort, true);
  assert.deepEqual(restored.Config.metadata, { biome: 'forest' });

  const npc = restored.Elements.get('npc1');
  assert.equal(npc.Config.type, 'actor');
  assert.equal(npc.Config.parent, 'townRoot');
  assert.equal(npc.Config.zIndex, 2);
  assert.deepEqual(npc.Config.pos, { x: 120, y: 80 });
  assert.deepEqual(npc.State, { hp: 100 });

  // Migrate legacy v0 payload (no version field)
  const legacyV0 = {
    id: 'legacy-map',
    elements: [{ name: 'guard', type: 'actor', pos: { x: 5, y: 15 } }],
  };
  const migratedScene = SceneSerializer.deserialize(legacyV0, logger, prefabs);
  assert.equal(migratedScene.Id, 'legacy-map');
  assert.deepEqual(migratedScene.Elements.get('guard').Config.pos, { x: 5, y: 15 });

  assert.throws(
    () => SceneSerializer.deserialize({ version: 99, id: 'future', elements: [] }, logger, prefabs),
    /Unsupported scene schema version/
  );
});
