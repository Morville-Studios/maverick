import type { AssetManifest } from '@morvillestudios/maverick';

export function createKungFuManifest(): AssetManifest {
  return {
    version: '0.8.0',
    images: {
      lee: new URL('../spritesheets/lee.png', import.meta.url).href,
      wang: new URL('../spritesheets/wang.png', import.meta.url).href,
      tao: new URL('../spritesheets/tao.png', import.meta.url).href,
      chen: new URL('../spritesheets/chen.png', import.meta.url).href,
      lang: new URL('../spritesheets/lang.png', import.meta.url).href,
      mu: new URL('../spritesheets/mu.png', import.meta.url).href,
      'bonus-objects': new URL('../spritesheets/bonus_objects.png', import.meta.url).href,
      title: new URL('../spritesheets/title.png', import.meta.url).href,
      arena1: new URL('../spritesheets/arena1.png', import.meta.url).href,
      arena2: new URL('../spritesheets/arena2.png', import.meta.url).href,
      bonus: new URL('../spritesheets/bonus.png', import.meta.url).href,
    },
    sounds: {
      'bgm-fight': new URL('../audio/bgm-fight.wav', import.meta.url).href,
      'bgm-title': new URL('../audio/bgm-title.wav', import.meta.url).href,
      'sfx-attack': new URL('../audio/sfx-attack.wav', import.meta.url).href,
      'sfx-hit': new URL('../audio/sfx-hit.wav', import.meta.url).href,
      'sfx-bonus-hit': new URL('../audio/sfx-bonus-hit.wav', import.meta.url).href,
      'sfx-hurt': new URL('../audio/sfx-hurt.wav', import.meta.url).href,
      'sfx-jump': new URL('../audio/sfx-jump.wav', import.meta.url).href,
      'sfx-ko': new URL('../audio/sfx-ko.wav', import.meta.url).href,
      'sfx-pause': new URL('../audio/sfx-pause.wav', import.meta.url).href,
      'sfx-win': new URL('../audio/sfx-win.wav', import.meta.url).href,
      'sfx-bonus': new URL('../audio/sfx-bonus.wav', import.meta.url).href,
    },
  };
}
