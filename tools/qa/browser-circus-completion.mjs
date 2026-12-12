import assert from 'node:assert/strict';
import fs from 'node:fs';

const target = await (await fetch('http://127.0.0.1:9233/json/new?http://127.0.0.1:4198/nested/game/', { method: 'PUT' })).json();
if (!target.webSocketDebuggerUrl) throw new Error('Could not create an Edge tab.');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0;
const pending = new Map(), errors = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
};
function send(method, params = {}) { return new Promise((resolve, reject) => {
  const id = ++serial, timeout = setTimeout(() => { pending.delete(id); reject(new Error(`${method} timed out`)); }, 30000);
  pending.set(id, value => { clearTimeout(timeout); resolve(value); }); socket.send(JSON.stringify({ id, method, params }));
}); }
async function evaluate(expression) {
  console.log('CDP evaluate:', expression.slice(0, 80));
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.result?.exceptionDetails) throw new Error(response.result.exceptionDetails.exception?.description ?? response.result.exceptionDetails.text);
  return response.result?.result?.value;
}
await send('Runtime.enable'); await send('Page.enable');
console.log('CDP enabled');
await send('Page.navigate', { url: 'http://127.0.0.1:4198/nested/game/' });
for (let i = 0; i < 70; i++) {
  await new Promise(resolve => setTimeout(resolve, 150));
  if (await evaluate(`!!window.__maverickQaGame?.assetsReady && !!document.querySelector('#game-root canvas')`)) break;
}
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
await new Promise(resolve => setTimeout(resolve, 80));
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
await new Promise(resolve => setTimeout(resolve, 950));
const journey = await evaluate(`(async () => {
  const game = window.__maverickQaGame;
  if (!game?.assetsReady) throw new Error('Packed Circus QA hook did not become ready.');
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  game.restartRun();
  await sleep(500);
  const states = [];
  for (const stageNum of [5, 2, 4, 1, 3]) {
    if (game.Scenes.Current?.Id !== 'stage-select') throw new Error('Expected stage-select before stage ' + stageNum);
    const started = await game.Scenes.Current.chooseStage(stageNum);
    await sleep(500);
    if (!started || game.Scenes.Current?.Id !== 'stage' + stageNum) throw new Error('Could not enter Stage ' + stageNum);
    const stage = game.Scenes.Current;
    stage.fsm.setState('clear');
    stage.fsm.update(2.1);
    await sleep(500);
    states.push({ stage: stageNum, completed: game.isStageCompleted(stageNum), score: game.store.get('score'),
      next: game.Scenes.Current?.Id, remaining: game.store.get('completedStages').filter(value => !value).length });
  }
  return { states, runWon: game.store.get('runWon'), current: game.Scenes.Current?.Id,
    status: document.getElementById('status')?.textContent, score: game.store.get('score') };
})()`);
const shot = await send('Page.captureScreenshot', { format: 'png' });
if (shot.result?.data) fs.writeFileSync('.artifacts/ac6-circus-packed-completion.png', Buffer.from(shot.result.data, 'base64'));
const save = await evaluate(`(() => {
  const game = window.__maverickQaGame;
  const scene = game.Scenes.Current;
  if (scene?.Id !== 'gameover') throw new Error('Expected gameover after five clears.');
  const before = game.getTop10().length;
  if (scene.enteringName) { scene.nameInput.value = 'QA'; scene.submitName(); }
  return { before, after: game.getTop10().length, top: game.getTop10()[0]?.name,
    hiScore: game.store.get('hiScore'), current: game.Scenes.Current?.Id };
})()`);
socket.close();
assert.deepEqual(errors, []);
assert.deepEqual(journey.states.map(item => item.stage), [5, 2, 4, 1, 3]);
assert.ok(journey.states.every(item => item.completed));
assert.deepEqual(journey.states.map(item => item.remaining), [4, 3, 2, 1, 0]);
assert.ok(journey.states.every((item, index) => index === 0 || item.score > journey.states[index - 1].score));
assert.equal(journey.runWon, true);
assert.equal(journey.current, 'gameover');
assert.equal(save.top, 'QA');
console.log(JSON.stringify({ journey, save, errors }, null, 2));
