// Generated from maverick.project.json. Do not edit.
import type { Game, Scene } from 'maverick';
import { TitleScene as Scene0 } from "../content/scenes/TitleScene";
import { FightScene as Scene1 } from "../content/scenes/FightScene";
import { GameOverScene as Scene2 } from "../content/scenes/GameOverScene";

const ownedScenes = new WeakMap<object, Function>();

export function registerProject(game: Game): void {
  const toAdd: Array<{ scene: Scene; ctor: Function }> = [];
  if (game.Scenes.has("title")) {
    if (ownedScenes.get(game.Scenes.get("title")) !== Scene0) {
      throw new Error("Conflicting scene registration: title");
    }
  } else {
    const scene = new Scene0(game.Logger);
    if (scene.Id !== "title") {
      throw new Error("Scene ID mismatch for title: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene0 });
  }
  if (game.Scenes.has("fight")) {
    if (ownedScenes.get(game.Scenes.get("fight")) !== Scene1) {
      throw new Error("Conflicting scene registration: fight");
    }
  } else {
    const scene = new Scene1(game.Logger);
    if (scene.Id !== "fight") {
      throw new Error("Scene ID mismatch for fight: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene1 });
  }
  if (game.Scenes.has("gameover")) {
    if (ownedScenes.get(game.Scenes.get("gameover")) !== Scene2) {
      throw new Error("Conflicting scene registration: gameover");
    }
  } else {
    const scene = new Scene2(game.Logger);
    if (scene.Id !== "gameover") {
      throw new Error("Scene ID mismatch for gameover: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene2 });
  }
  for (const entry of toAdd) {
    ownedScenes.set(entry.scene, entry.ctor);
    game.Scenes.add(entry.scene);
  }
}
