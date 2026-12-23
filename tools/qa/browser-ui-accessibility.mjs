import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { browserSession } from './browser-session.mjs';
import { editorBrowser } from './editor-browser.mjs';

const repo = process.cwd();
const project = path.resolve(repo, process.env.MAVERICK_QA_PROJECT || '.artifacts/mav098-title');
const management = process.argv.includes('--management');
const builtGame = management ? path.join(repo, 'examples/management/dist') : process.argv.includes('--game') ? path.join(project, 'dist') : null;
const wizard = process.argv.includes('--wizard');
const codeStudio = process.argv.includes('--code');
const server = http.createServer((req, res) => {
  if (builtGame) { const relative = req.url === '/' ? 'index.html' : req.url.slice(1); const target = path.resolve(builtGame, relative); if (!target.startsWith(builtGame + path.sep) || !fs.existsSync(target)) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': target.endsWith('.js') ? 'text/javascript' : 'text/html' }); res.end(fs.readFileSync(target)); }
  else if (codeStudio || wizard) { const root = path.join(repo, 'tools/editor'); const target = path.resolve(root, req.url === '/' ? (wizard ? 'new-project.html' : 'code-studio.html') : req.url.slice(1)); if (!target.startsWith(root + path.sep) || !fs.existsSync(target)) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': /\.m?js$/.test(target) ? 'text/javascript' : target.endsWith('.css') ? 'text/css' : 'text/html' }); res.end(fs.readFileSync(target)); }
  else if (req.url === '/engine.js') { res.writeHead(200, { 'content-type': 'text/javascript' }); res.end(fs.readFileSync(path.join(repo, 'dist/browser/index.js'))); }
  else { res.writeHead(200, { 'content-type': 'text/html' }); res.end('<!doctype html><title>Managed UI test</title><main id="host"></main>'); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const {socket, close} = await browserSession(editorBrowser).catch(error => {
  server.close();
  throw error;
});
let serial = 0; const pending = new Map(), errors = [];
socket.onmessage = event => { const message = JSON.parse(event.data); if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text); if (pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } };
function send(method, params = {}) { return new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); }); }
async function evaluate(expression) { const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (result.result?.exceptionDetails) throw new Error(result.result.exceptionDetails.exception?.description ?? result.result.exceptionDetails.text); return result.result.result.value; }
try {
  console.log((await send('Browser.getVersion')).result.product);
  await send('Runtime.enable'); await send('Page.enable'); await send('Accessibility.enable');
  await send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
  if (builtGame) {
    for (let i=0; i<150; i++) {
      if (await evaluate("!!document.querySelector('#maverick-accessibility button') && !document.querySelector('[data-maverick-loading]')")) break;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    assert.ok(await evaluate("!!document.querySelector('#maverick-accessibility button') && !document.querySelector('[data-maverick-loading]')"),
      await evaluate("document.body.innerText.slice(0,300)") + errors.join('\n'));
  } else await new Promise(resolve => setTimeout(resolve, 400));
  if (wizard) {
    const { checkWizard } = await import('./wizard-accessibility.mjs');
    await checkWizard(send, evaluate);
    assert.deepEqual(errors, []);
  } else if (management) {
    const result = await evaluate(`(async () => {
      const host=document.querySelector('#maverick-accessibility'); const wait=ms=>new Promise(r=>setTimeout(r,ms));
      const button=text=>{ const found=[...host.querySelectorAll('button')].find(b=>b.textContent===text && !b.closest('[inert]')); if(!found) throw Error('Missing button '+text+' in '+host.textContent); found.click(); };
      button('Load game'); button('Slot 5'); await wait(80); const empty=host.textContent; button('Close');
      button('Start'); await wait(150);
      // Exercise a partially scrolled canvas regardless of the browser window size.
      const canvas=document.querySelector('canvas');
      document.body.style.paddingBottom='100vh';
      window.scrollBy(0,canvas.getBoundingClientRect().top+74);
      const rect=canvas.getBoundingClientRect();
      if(Math.abs(rect.top+74)>1)throw Error('Could not position the scrolled canvas');
      function clickTile(x,y){
        const bounds=canvas.getBoundingClientRect();
        const clientX=bounds.left+x/640*bounds.width,clientY=bounds.top+y/360*bounds.height;
        for(const kind of ['mousedown','mouseup','click'])
          canvas.dispatchEvent(new MouseEvent(kind,{bubbles:true,button:0,clientX,clientY}));
      }
      clickTile(320,212);
      if(document.activeElement!==canvas||canvas.getBoundingClientRect().top!==rect.top)
        throw Error('Pointer focus moved the scrolled canvas or failed to focus it');
      await wait(300); const blocked=host.textContent;
      clickTile(352,196);
      await wait(450); canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); await wait(100); canvas.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter',bubbles:true})); await wait(100);
      const farm=host.textContent;
      const touch=new Touch({identifier:7,target:canvas,clientX:rect.left+320/640*rect.width,clientY:rect.top+180/360*rect.height});
      canvas.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[touch],targetTouches:[touch],changedTouches:[touch]})); await wait(250);
      canvas.dispatchEvent(new TouchEvent('touchend',{bubbles:true,cancelable:true,touches:[],targetTouches:[],changedTouches:[touch]})); await wait(100);
      const touchPosition=host.textContent; button('Inventory'); const inventory=host.textContent;
      const pad={index:0,buttons:Array.from({length:16},()=>({pressed:false})),axes:[0,0]}; Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
      await wait(100); pad.buttons[0].pressed=true; await wait(100); pad.buttons[0].pressed=false; await wait(100);
      if(host.querySelector('[role=dialog]')) throw Error('Gamepad did not close inventory');
      button('Save'); button('Slot 1');
      button('Settings'); const night=host.querySelector('input[type=checkbox]'); night.click(); button('Close');
      button('Travel'); await wait(120); const market=host.textContent;
      for(let slot=2;slot<=5;slot++){ button('Save'); button('Slot '+slot); }
      button('Travel'); await wait(120); button('Load'); button('Slot 1'); await wait(100); const loadedFarm=host.textContent;
      button('Settings'); const restoredDay=!host.querySelector('input[type=checkbox]').checked; button('Close');
      button('Load'); button('Slot 3'); await wait(150);
      const loaded=host.textContent; const saves=[1,2,3,4,5].map(i=>JSON.parse(localStorage.getItem('maverick-management:save:'+i)).data);
      clickTile(352,196);
      await wait(400); button('Deliver'); await wait(100);
      const delivered=host.textContent;
      button('Save'); button('Slot 3'); await wait(100);
      const nested=host.querySelectorAll('[role=dialog]').length===2 && host.querySelectorAll('[role=dialog]:not([inert])').length===1;
      button('Cancel'); button('Close');
      const unchanged=JSON.parse(localStorage.getItem('maverick-management:save:3')).data.supplies;
      button('Save'); button('Slot 3'); button('Replace');
      button('Travel'); await wait(100); button('Load'); button('Slot 3'); await wait(100);
      const restored=host.textContent;
      localStorage.setItem('maverick-management:save:5','{bad');
      button('Load'); button('Slot 5'); await wait(100); const invalid=host.textContent;
      button('Close');
      button('Travel'); await wait(120);
      button('Walk to store');
      for(let i=0;i<100 && !host.textContent.includes('At store');i++) await wait(30);
      if (!host.querySelector('[role=status][data-maverick-node=objective]')?.textContent.includes('At store')) throw Error('Store arrival was not announced');
      button('Collect'); await wait(120);
      if (!host.querySelector('[role=status][data-maverick-node=supplies]')?.textContent.includes('Supplies: 1')) throw Error('Collection was not announced. '+host.textContent+' after '+delivered);
      return {delivered,nested,unchanged,restored,invalid,empty,blocked,farm,touchPosition,inventory,market,loadedFarm,restoredDay,loaded,saves};
    })()`);
    assert.match(result.empty, /Slot 5 is empty/); assert.match(result.blocked, /Farm.*\(2,2\)/); assert.match(result.farm, /Farm.*Supplies: 1.*\(3,2\)/); assert.match(result.touchPosition, /Farm.*\(2,2\)/); assert.match(result.inventory, /Supplies: 1/);
    assert.match(result.market, /Market.*Supplies: 1/); assert.match(result.loaded, /Market.*Supplies: 1/);
    assert.match(result.loadedFarm, /Farm.*Supplies: 1/); assert.equal(result.restoredDay, true);
    assert.equal(result.saves[0].map, 'starter'); assert.equal(result.saves[0].night, false);
    for (const save of result.saves.slice(1)) { assert.equal(save.map, 'market'); assert.equal(save.night, true); assert.equal(save.supplies, 1); }
    assert.match(result.delivered, /Delivered: 1/); assert.match(result.delivered, /Supplies: 0/);
    assert.equal(result.nested, true); assert.equal(result.unchanged, 1);
    assert.match(result.restored, /Market.*Supplies: 0/); assert.match(result.restored, /Delivered: 1/);
    assert.match(result.invalid, /Cannot load slot 5/); assert.match(result.invalid, /Market.*Supplies: 0/);
    assert.deepEqual(errors, []); console.log('Management game passed title, click movement, interaction, modal screens, lighting setting, map travel and five save/load slots.');
  } else if (builtGame) {
    const initial = await evaluate(`document.querySelector('#maverick-accessibility button')?.textContent`);
    assert.equal(initial, 'Start game');
    const tree = await send('Accessibility.getFullAXTree');
    assert.ok(tree.result.nodes.some(node => node.name?.value === 'Start game'));
    await evaluate(`document.querySelector('#maverick-accessibility button').click()`);
    for (let i=0; i<100; i++) {
      if (!await evaluate("document.querySelector('#maverick-accessibility').textContent.includes('Start game')")) break;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    const remaining = await evaluate(`document.querySelector('#maverick-accessibility').textContent`);
    assert.ok(!remaining.includes('Start game'));
    assert.deepEqual(errors, []);
    console.log('Generated visual game exposed its managed title and transitioned through an accessible button.');
  } else if (codeStudio) {
    const files = [];
    function collect(dir, prefix) { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name), relative = `${prefix}/${entry.name}`; if (entry.isDirectory()) collect(full, relative); else files.push({path:relative,base64:fs.readFileSync(full).toString('base64')}); } }
    collect(path.join(project, 'src'), 'src');
    files.push({path:'maverick.project.json',base64:fs.readFileSync(path.join(project, 'maverick.project.json')).toString('base64')});
    const result = await evaluate(`(async () => {
      const folder=await (await navigator.storage.getDirectory()).getDirectoryHandle('code-color',{create:true});
      for (const file of ${JSON.stringify(files)}) { const parts=file.path.split('/'); let dir=folder; for(const part of parts.slice(0,-1)) dir=await dir.getDirectoryHandle(part,{create:true}); const out=await (await dir.getFileHandle(parts.at(-1),{create:true})).createWritable(); await out.write(Uint8Array.from(atob(file.base64),c=>c.charCodeAt(0))); await out.close(); }
      window.showDirectoryPicker=async()=>folder; document.getElementById('open').click();
      for(let i=0;i<100 && !document.querySelector('#files option');i++) await new Promise(r=>setTimeout(r,50));
      const select=document.getElementById('files'); select.value='src/game/MyGame.ts'; select.dispatchEvent(new Event('change'));
      for(let i=0;i<100 && !document.getElementById('source').value;i++) await new Promise(r=>setTimeout(r,50));
      const source=document.getElementById('source'); source.value += '\\n// <img src=x>\\n'; source.dispatchEvent(new Event('input'));
      return {source:source.value, rendered:document.getElementById('source-highlight').textContent, keyword:!!document.querySelector('#source-highlight .keyword'), image:!!document.querySelector('#source-highlight img')};
    })()`);
    assert.equal(result.rendered, result.source + '\n'); assert.equal(result.keyword, true); assert.equal(result.image, false);
    assert.deepEqual(errors, []); console.log('Code Studio syntax coloring preserves edited source and treats markup as text.');
  } else {
  const state = await evaluate(`(async () => {
    const m = await import('/engine.js'); window.__engine = m;
    class TestGame extends m.Game { onReady() {} onDisengaged() {} }
    const game = new TestGame({name:'accessibility', viewport:{width:320,height:180}});
    const host = document.getElementById('host'); let count = 0, volume = 0, checked = false, typed = '', chosen = 0;
    const canvas = document.createElement('canvas'); canvas.style.width='210px'; canvas.style.height='90px'; document.body.append(canvas); game.Viewport.attachCanvas(canvas);
    const layout = {schemaVersion:1,id:'settings',modal:true,referenceSize:{width:320,height:180},nodes:[
      {id:'title',type:'label',text:'Settings',bounds:{x:0,y:0,width:80,height:20}},
      {id:'sound',type:'slider',ariaLabel:'Volume',command:'volume',min:0,max:10,step:1,value:5,bounds:{x:10,y:30,width:100,height:20},anchors:{horizontal:'stretch'}},
      {id:'close',type:'button',text:'Close settings',command:'close',bounds:{x:10,y:60,width:100,height:20}},
      {id:'music',type:'checkbox',text:'Music',command:'music',bounds:{x:10,y:85,width:100,height:20}},
      {id:'name',type:'text-input',ariaLabel:'Player name',command:'name',bounds:{x:10,y:110,width:100,height:20}},
      {id:'dialog',type:'dialog',text:'Pick one',choices:[{label:'Accept',command:'choose'}],bounds:{x:10,y:135,width:100,height:40}}
    ]};
    const view = m.mountManagedUI(game,layout,{accessibilityHost:host,commands:{close:()=>count++,volume:v=>volume=v,music:v=>checked=v,name:v=>typed=v,choose:()=>chosen++}});
    const slider=host.querySelector('input[type=range]'), button=host.querySelector('button');
    slider.value='8'; slider.dispatchEvent(new Event('input',{bubbles:true})); button.click();
    const box=host.querySelector('input[type=checkbox]'); box.click(); const text=host.querySelector('input[type=text]'); text.value='Ada'; text.dispatchEvent(new Event('input',{bubbles:true}));
    view.update(10); [...host.querySelectorAll('button')].find(x=>x.textContent==='Accept').click(); view.update(0);
    game.Viewport.resize(420,180);
    const mapped = game.Viewport.clientToLogical(canvas.getBoundingClientRect().left + 105, canvas.getBoundingClientRect().top + 45);
    const before = {count,volume,checked,typed,chosen,slider:slider.value,focusable:button.textContent,bounds:view.nodes.get('sound').bounds.width,modal:host.querySelector('[role=dialog]').getAttribute('aria-modal'),canvasWidth:canvas.width,mappedX:mapped.x};
    window.__ui = {game,view,host}; return before;
  })()`);
  assert.deepEqual(state, { count: 1, volume: 8, checked: true, typed: 'Ada', chosen: 1, slider: '8', focusable: 'Close settings', bounds: 200, modal: 'true', canvasWidth: 420, mappedX: 210 });
  const tree = await send('Accessibility.getFullAXTree');
  const named = (tree.result.nodes ?? []).map(node => node.name?.value).filter(Boolean);
  assert.ok(named.includes('Volume')); assert.ok(named.includes('Close settings')); assert.ok(named.includes('Player name')); assert.ok(named.includes('Accept'));
  const nested = await evaluate(`(() => {
    const {game,host,view} = window.__ui; const first=host.firstElementChild;
    first.querySelector('button').focus();
    const m = {schemaVersion:1,id:'confirm',modal:true,nodes:[{id:'yes',type:'button',text:'Confirm',command:'yes',bounds:{x:0,y:0,width:20,height:20}}]};
    const second=window.__ui.second=window.__engine.mountManagedUI(game,m,{accessibilityHost:host,commands:{yes:()=>{}}}); const button=host.lastElementChild.querySelector('button'); if (document.activeElement !== button) throw Error('Nested modal did not receive focus'); button.dispatchEvent(new KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true})); return {firstInert:first.inert,secondInert:host.lastElementChild.inert,focus:document.activeElement.textContent};
  })()`);
  assert.deepEqual(nested, { firstInert: true, secondInert: false, focus: 'Confirm' });
  assert.deepEqual(await evaluate(`(() => { const {host,second}=window.__ui; second.dispose(); return {remaining:host.children.length,inert:host.firstElementChild.inert,focus:document.activeElement.textContent}; })()`), {remaining:1,inert:false,focus:'Close settings'});
  const keyboard = await evaluate(`(() => {
    const {game,host,view} = window.__ui;
    const bounds={x:0,y:0,width:100,height:20};
    let commands=0;
    const mount=(id,nodes)=>window.__engine.mountManagedUI(game,{schemaVersion:1,id,modal:true,nodes},
      {accessibilityHost:host,commands:{emit:()=>commands++}});
    const button=(id,props={})=>({id,type:'button',text:id,command:'emit',bounds,...props});
    const tab=(shiftKey=false)=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Tab',shiftKey,bubbles:true,cancelable:true}));
    const conversation=mount('conversation',[button('after',{focusOrder:2}),
      {id:'line',type:'dialog',text:'Hey',choices:[{label:'Yes',command:'emit'}],bounds,focusOrder:1}]);
    if(document.activeElement.textContent!=='Continue') throw Error('Dialog ignored focus order');
    conversation.update(10);
    const firstChoice=document.activeElement;
    if(firstChoice.textContent!=='Yes') throw Error('Dialog lost focus after reveal');
    conversation.nodes.get('line').show('Next','',[{label:'One'},{label:'Two'}]);
    conversation.update(10); tab();
    if(document.activeElement.textContent!=='Two') throw Error('Dynamic choice order');
    tab();
    if(document.activeElement.textContent!=='after') throw Error('Focus did not leave dialog choices');
    conversation.dispose();
    const parent=mount('menu',[button('disabled',{focusOrder:0,enabled:false}),button('last'),button('first',{focusOrder:1})]);
    const initial=document.activeElement, order=[initial.textContent];
    tab(true); order.push(document.activeElement.textContent);
    tab(); order.push(document.activeElement.textContent);
    const child=mount('empty',[{id:'label',type:'label',text:'Busy',bounds}]);
    tab();
    const emptyFocused=document.activeElement===host.lastElementChild;
    initial.click();
    parent.dispose();
    initial.click();
    child.dispose();
    const restored=document.activeElement.textContent;
    const engineFocus=view.nodes.get('close').isFocused;
    view.dispose();
    return {order,commands,emptyFocused,restored,engineFocus,remaining:host.children.length};
  })()`);
  assert.deepEqual(keyboard,{order:['first','last','first'],commands:0,emptyFocused:true,restored:'Close settings',engineFocus:true,remaining:0});
  assert.deepEqual(errors, []);
  console.log('Chromium accessible UI controls, commands, resize, accessibility tree and disposal passed.');
  }
} finally { close(); server.close(); }
