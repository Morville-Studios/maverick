// Generated from maverick.project.json. Do not edit.
import { Scene, SceneSerializer, PrefabRegistry } from '@morvillestudios/maverick';
import type { Game, ElementFactory } from '@morvillestudios/maverick';
import type { FrameSheet, AnimationClip } from '@morvillestudios/maverick';
import { ManagedTileMap } from '@morvillestudios/maverick';
import type { ManagedMapData } from '@morvillestudios/maverick';
import type { ManagedUILayoutData } from '@morvillestudios/maverick';
import { ManagedVisualScene } from '@morvillestudios/maverick';
import { ManagedVisualElement } from '@morvillestudios/maverick';
import { StarterScene as Scene0 } from "../content/scenes/StarterScene";
import sceneData0 from "../content/scenes/starter.scene.json";
import { TitleScene as Scene1 } from "../content/scenes/TitleScene";
import sceneData1 from "../content/scenes/title.scene.json";
import { MarketScene as Scene2 } from "../content/scenes/MarketScene";
import sceneData2 from "../content/scenes/market.scene.json";
import objectData0 from "../content/objects/store.object.json";
import sheetData0 from "../content/spritesheets/ground.frames.json";
import mapData0 from "../content/maps/ground.map.json";
import mapData1 from "../content/maps/market.map.json";
import uiData0 from "../content/ui/title.ui.json";
import uiData1 from "../content/ui/hud.ui.json";
import uiData2 from "../content/ui/hud-compact.ui.json";
import uiData3 from "../content/ui/inventory.ui.json";
import uiData4 from "../content/ui/settings.ui.json";
import uiData5 from "../content/ui/overwrite.ui.json";
import uiData6 from "../content/ui/saves.ui.json";

const ownedScenes = new WeakSet<Scene>();

export function getStartupSceneId(): string { return "title"; }

const ownedMedia = new WeakMap<Game, { sources: Map<string, object>; sprites: Map<string, object> }>();

export function getManagedSheet(id: string): FrameSheet {
  switch (id) {
    case "ground": return sheetData0 as unknown as FrameSheet;
    default: throw new Error(`Unknown managed sheet: ${id}`);
  }
}

export function getManagedClip(id: string): AnimationClip {
  switch (id) {
    default: throw new Error(`Unknown managed clip: ${id}`);
  }
}

export function getManagedMapData(id: string): ManagedMapData {
  switch (id) {
    case "ground": return mapData0 as unknown as ManagedMapData;
    case "market": return mapData1 as unknown as ManagedMapData;
    default: throw new Error(`Unknown managed map: ${id}`);
  }
}

export function getManagedUILayout(id: string): ManagedUILayoutData {
  switch (id) {
    case "title": return uiData0 as unknown as ManagedUILayoutData;
    case "hud": return uiData1 as unknown as ManagedUILayoutData;
    case "hud-compact": return uiData2 as unknown as ManagedUILayoutData;
    case "inventory": return uiData3 as unknown as ManagedUILayoutData;
    case "settings": return uiData4 as unknown as ManagedUILayoutData;
    case "overwrite": return uiData5 as unknown as ManagedUILayoutData;
    case "saves": return uiData6 as unknown as ManagedUILayoutData;
    default: throw new Error(`Unknown managed UI layout: ${id}`);
  }
}

export function getLoadingPlan(game: Game) {
  return {
    settings: {},
    logo: undefined,
    shared: ["spritesheet:ground"] as string[],
    scenes: {} as Record<string, {required?:string[];optional?:string[]}>,
    media: new Map<string, {url:string; font?:()=>Promise<void>; frames?:()=>void}>([
      ["spritesheet:ground", { url:new URL("../content/spritesheets/ground.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("ground"); for (const frame of sheet.frames) { const name = "ground" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "ground", { source:"ground", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
    ])
  };
}

export function registerProject(game: Game): void {
  const prefabs = new PrefabRegistry();
  prefabs.register("store", (logger, config, state) => new ManagedVisualElement(logger, config, state));
  const toAdd: Scene[] = [];
  if (game.Scenes.has("starter")) {
    if (!ownedScenes.has(game.Scenes.get("starter"))) throw new Error("Conflicting scene registration: starter");
  } else {
    const scene = new Scene0(game.Logger);
    if (scene.Id !== "starter") throw new Error("Scene ID mismatch for starter: " + scene.Id);
    if (scene.Map) throw new Error("Scene starter already owns a map; remove its scripted map before attaching the managed map.");
    scene.setMap(new ManagedTileMap(getManagedMapData("ground")));
    scene.registerObjectDefinition(objectData0 as unknown as import('@morvillestudios/maverick').ManagedObjectDefinition);
    SceneSerializer.populate(scene, sceneData0, prefabs);
    for (const object of (sceneData0 as unknown as { elements: { name: string; visualPhysics?: import('@morvillestudios/maverick').KinematicConfig }[] }).elements) {
      const element = scene.Elements.get(object.name);
      if (element instanceof ManagedVisualElement) element.configureManagedFrames([getManagedSheet("ground")]);
      if (object.visualPhysics) scene.addVisualPhysics(object.name, object.visualPhysics);
    }
    toAdd.push(scene);
  }
  if (game.Scenes.has("title")) {
    if (!ownedScenes.has(game.Scenes.get("title"))) throw new Error("Conflicting scene registration: title");
  } else {
    const scene = new Scene1(game.Logger);
    if (scene.Id !== "title") throw new Error("Scene ID mismatch for title: " + scene.Id);
    scene.registerObjectDefinition(objectData0 as unknown as import('@morvillestudios/maverick').ManagedObjectDefinition);
    SceneSerializer.populate(scene, sceneData1, prefabs);
    for (const object of (sceneData1 as unknown as { elements: { name: string; visualPhysics?: import('@morvillestudios/maverick').KinematicConfig }[] }).elements) {
      const element = scene.Elements.get(object.name);
      if (element instanceof ManagedVisualElement) element.configureManagedFrames([getManagedSheet("ground")]);
      if (object.visualPhysics) scene.addVisualPhysics(object.name, object.visualPhysics);
    }
    toAdd.push(scene);
  }
  if (game.Scenes.has("market")) {
    if (!ownedScenes.has(game.Scenes.get("market"))) throw new Error("Conflicting scene registration: market");
  } else {
    const scene = new Scene2(game.Logger);
    if (scene.Id !== "market") throw new Error("Scene ID mismatch for market: " + scene.Id);
    if (scene.Map) throw new Error("Scene market already owns a map; remove its scripted map before attaching the managed map.");
    scene.setMap(new ManagedTileMap(getManagedMapData("market")));
    scene.registerObjectDefinition(objectData0 as unknown as import('@morvillestudios/maverick').ManagedObjectDefinition);
    SceneSerializer.populate(scene, sceneData2, prefabs);
    for (const object of (sceneData2 as unknown as { elements: { name: string; visualPhysics?: import('@morvillestudios/maverick').KinematicConfig }[] }).elements) {
      const element = scene.Elements.get(object.name);
      if (element instanceof ManagedVisualElement) element.configureManagedFrames([getManagedSheet("ground")]);
      if (object.visualPhysics) scene.addVisualPhysics(object.name, object.visualPhysics);
    }
    toAdd.push(scene);
  }
  const priorMedia = ownedMedia.get(game) ?? { sources: new Map<string, object>(), sprites: new Map<string, object>() };
  if (game.Sprites.hasSource("ground") && priorMedia.sources.get("ground") !== game.Sprites.sources["ground"]) throw new Error("Conflicting sprite source: ground");
  for (const frame of sheetData0.frames) {
    const id = "ground/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  const addedSources: string[] = [];
  const addedSprites: string[] = [];
  const added: Scene[] = [];
  try {
    if (!(game as {managedLaunch?: boolean}).managedLaunch) {
    if (!game.Sprites.hasSource("ground")) {
      game.Sprites.addSource("ground", new URL("../content/spritesheets/ground.png", import.meta.url).href);
      addedSources.push("ground");
    }
    for (const frame of sheetData0.frames) {
      const id = "ground/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "ground", { source: "ground", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData0.renderScale, y: -frame.pivot.y * sheetData0.renderScale }, scale: sheetData0.renderScale });
        addedSprites.push(id);
      }
    }
    }
    for (const scene of toAdd) {
      game.Scenes.add(scene);
      added.push(scene);
    }
  } catch (error) {
    for (const scene of added.reverse()) game.Scenes.remove(scene.Id);
    for (const id of addedSprites.reverse()) game.Sprites.removeSprite(id);
    for (const id of addedSources.reverse()) game.Sprites.unload(id);
    throw error;
  }
  for (const scene of added) ownedScenes.add(scene);
  priorMedia.sources.set("ground", game.Sprites.sources["ground"]);
  for (const frame of sheetData0.frames) {
    const id = "ground/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  ownedMedia.set(game, priorMedia);
}
