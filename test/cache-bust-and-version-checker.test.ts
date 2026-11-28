import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendCacheBust,
  AssetManifestLoader,
  GameLog,
  GameLogLevels,
  SoundMixer,
  SpriteManager,
  VersionChecker,
} from '../src/index';

test('appendCacheBust handles relative URLs, existing queries, hashes, and special URIs', () => {
  assert.equal(appendCacheBust('assets/hero.png', '1.2.0'), 'assets/hero.png?v=1.2.0');
  assert.equal(
    appendCacheBust('https://cdn.example.com/map.json?level=1', '1.2.0'),
    'https://cdn.example.com/map.json?level=1&v=1.2.0'
  );
  assert.equal(
    appendCacheBust('assets/hero.png?v=old&w=32#frame1', '2.0.0'),
    'assets/hero.png?v=2.0.0&w=32#frame1'
  );
  assert.equal(appendCacheBust('assets/hero.png', null), 'assets/hero.png');
  assert.equal(appendCacheBust('data:image/png;base64,AAA', '1.2.0'), 'data:image/png;base64,AAA');
  assert.equal(appendCacheBust('blob:https://example.com/123', '1.2.0'), 'blob:https://example.com/123');
});

test('SpriteManager and SoundMixer apply manager-level and per-source cache busting', async () => {
  const log = new GameLog('test', GameLogLevels.warn);
  const sprites = new SpriteManager(log);
  sprites.setCacheBust('0.7.1');

  const s1 = sprites.addSource('hero', 'sprites/hero.png');
  const s2 = sprites.addSource('inline', 'data:image/png;base64,AAA');
  const s3 = sprites.addSource('raw', 'sprites/raw.png', { cacheBust: false });
  const s4 = sprites.addSource('custom', 'sprites/boss.png', { cacheBust: 'b99', cacheBustParam: 'rev' });

  assert.equal(s1.path, 'sprites/hero.png?v=0.7.1');
  assert.equal(s2.path, 'data:image/png;base64,AAA');
  assert.equal(s3.path, 'sprites/raw.png');
  assert.equal(s4.path, 'sprites/boss.png?rev=b99');

  await assert.rejects(() => sprites.preload());

  const sounds = new SoundMixer(log, 2);
  sounds.setCacheBust('0.7.1', 'v', 'no-store');
  sounds.addSource('coin', 'audio/coin.wav');
  sounds.addSource('local', 'audio/local.wav', { cacheBust: false });
  assert.equal(sounds.getSourceState('coin'), 'idle');
  assert.equal(sounds.getSourceState('local'), 'idle');
});

test('AssetManifestLoader forwards manifest.version to SpriteManager and SoundMixer', async () => {
  const log = new GameLog('manifest-test', GameLogLevels.warn);
  const sprites = new SpriteManager(log);
  const sounds = new SoundMixer(log, 2);

  await assert.rejects(() =>
    AssetManifestLoader.load(
      {
        version: '2026.11.28',
        images: { hero: 'assets/hero.png' },
        sounds: { bgm: 'assets/bgm.mp3' },
      },
      sprites,
      sounds
    )
  );

  // Even in Node (no Image constructor), resolved path was recorded on SpriteSource
  assert.equal(sprites.sources.hero.path, 'assets/hero.png?v=2026.11.28');
});

test('VersionChecker bypasses caches, detects updates, and cleans up timers', async () => {
  let seenUrl = '';
  let seenInit: RequestInit | undefined;
  let callbackCount = 0;
  let signalCount = 0;

  const checker = new VersionChecker({
    currentVersion: '1.0.0',
    versionUrl: 'https://game.example.com/version.json',
    onUpdateAvailable: () => {
      callbackCount += 1;
    },
    fetcher: (async (input: RequestInfo | URL, init?: RequestInit) => {
      seenUrl = String(input);
      seenInit = init;
      return {
        ok: true,
        status: 200,
        json: async () => ({ version: '1.0.1', changelog: 'Bug fixes' }),
      } as Response;
    }) as typeof fetch,
  });

  checker.onUpdate.connect(() => {
    signalCount += 1;
  });

  const result = await checker.check();
  assert.match(seenUrl, /^https:\/\/game\.example\.com\/version\.json\?_t=\d+$/);
  assert.equal(seenInit?.cache, 'no-store');
  assert.equal(result.updateAvailable, true);
  assert.equal(result.currentVersion, '1.0.0');
  assert.equal(result.latestVersion, '1.0.1');
  assert.equal(callbackCount, 1);
  assert.equal(signalCount, 1);
  assert.equal(checker.LatestResult?.latestVersion, '1.0.1');

  const sameChecker = new VersionChecker({
    currentVersion: '1.0.1',
    fetcher: (async () =>
      ({
        ok: true,
        status: 200,
        json: async () => ({ version: '1.0.1' }),
      }) as Response) as typeof fetch,
  });
  const same = await sameChecker.check();
  assert.equal(same.updateAvailable, false);

  checker.dispose();
});
