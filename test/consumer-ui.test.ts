import test from 'node:test';
import assert from 'node:assert/strict';
import {hasNativeTabStops,mountManagedUIAccessibility} from '../src/ManagedUIAccessibility';
import { Game, UIManager, UIButton, UITextInput, UISelection, UIVirtualGrid, RuntimeDiagnostics,
  mountManagedUI, validateManagedUILayout, type GameViewport } from '../src';

const bounds = { x: 10, y: 10, width: 90, height: 20 };
const options = ['漢字', 'カナ', '한글'];
const click = (ui:UIManager, x:number, y:number) => {
  assert.ok(ui.handlePointerDown(x,y));
  assert.ok(ui.handlePointerUp(x,y));
};
class TestGame extends Game {
  onReady() {}
  onDisengaged() {}
}

test('M14-UI-01 only usable native controls take Tab from canvas navigation',()=>{
  class Control extends EventTarget {
    dataset = {};
    isConnected = true;
    disabled = false;
    hidden = false;
    inertAncestor = false;
    tabIndex = 0;
    textContent = '';
    contains(){return false;}
    matches(){return this.disabled;}
    closest(){return this.hidden || this.inertAncestor ? this : null;}
    getAttribute(){return null;}
    setAttribute(){}
    append(){}
    remove(){}
  }
  const button=new Control();
  const root=Object.assign(new Control(),{querySelectorAll:()=>[button]});
  const host={append(){},ownerDocument:{
    activeElement:null,defaultView:{HTMLElement:Control},
    createElement:(tag:string)=>tag==='section'?root:button,
  }} as unknown as HTMLElement;
  const game=new TestGame({name:'native tab'});
  const layout=validateManagedUILayout({schemaVersion:1,id:'test',nodes:[
    {type:'button',id:'play',bounds,text:'Play',command:'play'}
  ]});
  const node=new UIButton({id:'play',label:'Play',bounds});
  const bridge=mountManagedUIAccessibility(game,layout,{nodes:new Map([['play',node]])},host);
  try {
    assert.equal(hasNativeTabStops(game),true);
    node.visible=false;
    bridge.sync();
    assert.equal(hasNativeTabStops(game),false);
    node.visible=true;
    node.enabled=false;
    bridge.sync();
    assert.equal(hasNativeTabStops(game),false);
    node.enabled=true;
    bridge.sync();
    button.inertAncestor=true;
    assert.equal(hasNativeTabStops(game),false);
    button.inertAncestor=false;
    button.tabIndex=-1;
    assert.equal(hasNativeTabStops(game),false);
    button.tabIndex=0;
    assert.equal(hasNativeTabStops(game),true);
  } finally { bridge.dispose(); }
  assert.equal(hasNativeTabStops(game),false);
});

test('M14-UI-01 managed dropdown selects above other controls, cancels and validates',()=>{
  const game = new TestGame({name:'choice'});
  const received: unknown[] = [];
  const item = {type:'selection', id:'lang', bounds, mode:'dropdown', options, command:'set'};
  const layout = validateManagedUILayout({schemaVersion:1,id:'options',nodes:[item]});
  const handle = mountManagedUI(game,layout,{commands:{set:index=>received.push(index)}});
  const menu = handle.nodes.get('lang') as UISelection;
  game.UI.add(new UIButton({id:'back',label:'back',zIndex:2,bounds:{...bounds,y:50},onClick:()=>received.push('wrong')}));
  click(game.UI,20,15);
  assert.equal(menu.expanded,true);
  click(game.UI,20,55);
  assert.deepEqual(received,[1]);
  for(const key of ['Enter','End','Escape'])assert.ok(game.UI.handleKeyDown(key));
  assert.equal(menu.selected,1);
  for(const key of ['Enter','End','Enter'])assert.ok(game.UI.handleKeyDown(key));
  assert.deepEqual(received,[1,2]);
  game.UI.handleKeyDown('Enter');
  game.UI.handleKeyDown('Tab');
  assert.equal(menu.expanded,false);
  handle.dispose();
  assert.throws(()=>validateManagedUILayout({...layout,nodes:[{...item,value:3}]}));
  assert.throws(()=>validateManagedUILayout({...layout,nodes:[{...item,options:[]}]}));
});

test('M14-UI-01 tab, radio and segment commands share one keyboard and pointer selection',()=>{
  for(const mode of ['tabs','radio','segments'] as const){
    const ui = new UIManager();
    const menu = new UISelection({id:'mode',bounds,options,mode});
    ui.add(menu);
    click(ui,85,24);
    assert.equal(menu.selected,2);
    ui.handleKeyDown('ArrowRight');
    assert.equal(menu.selected,0);
    ui.handleKeyDown('ArrowLeft');
    assert.equal(menu.selected,2);
    const labels:string[]=[];
    ui.draw({Draw:{fillRect(){},strokeRect(){}},drawTextBlock(text:string){labels.push(text)},drawRect(){}} as unknown as GameViewport);
    assert.ok(options.every((label,i)=>labels[i].endsWith(label)));
  }
});

test('M14-UI-01 virtual cells are bounded, scrollable, and drag only reports intent on release',()=>{
  const ui = new UIManager();
  const seen:number[]=[], moves:number[][]=[];
  const grid = new UIVirtualGrid({id:'items',bounds:{...bounds,height:40},columns:3,rowHeight:20,count:10000,
    drawItem(_,i){seen.push(i)},onInsert:(from,slot)=>moves.push([from,slot])});
  ui.add(grid);
  const view={Draw:{save(){},beginPath(){},rect(){},clip(){},restore(){}},drawRect(){}} as unknown as GameViewport;
  ui.draw(view);
  assert.deepEqual(seen,[0,1,2,3,4,5]);
  ui.handlePointerDown(12,12);
  ui.handlePointerMove(65,14);
  assert.equal(grid.insertionSlot,2);
  ui.cancelPointer();
  ui.handlePointerUp(65,14);
  assert.equal(grid.insertionSlot,undefined);
  assert.equal(moves.length,0);
  ui.handlePointerDown(12,12);
  ui.handlePointerUp(65,14);
  assert.deepEqual(moves,[[0,2]]);
  ui.handleKeyDown('End');
  seen.length=0;
  ui.draw(view);
  assert.deepEqual(seen,[9996,9997,9998,9999]);
  grid.count=0;
  assert.equal(grid.focusedIndex,undefined);
  assert.equal(grid.ScrollY,0);
  assert.throws(()=>grid.count=-1);
});

test('M14-DIAG-01 scope excludes unrelated sessions and counts each view once',()=>{
  const view={status:'ready'};
  const a={IsLoopActive:true,Viewport:{Three:view}};
  const b={IsLoopActive:false,Viewport:{Three:view}};
  assert.deepEqual(RuntimeDiagnostics.gameActivity([a,b,b]),{games:2,activeLoops:1,mountedContexts:1,readyContexts:1});
  view.status='disposed';
  assert.equal(RuntimeDiagnostics.gameActivity([b]).mountedContexts,0);
});

test('M14-UI-01 CJK wrapping and direct editing preserve grapheme clusters',()=>{
  const game = new TestGame({name:'text'});
  const font = {size:'10px', family:'sans-serif'};
  for (const text of ['漢字漢字','カナカナ','한글한글']) {
    assert.deepEqual(game.Viewport.measureText(text,font,12).lines,[text.slice(0,2),text.slice(2)]);
  }
  const field = new UITextInput({id:'name',bounds,value:'日か\u3099'});
  field.onKeyDown('Backspace');
  assert.equal(field.value,'日');
  field.onKeyDown('𠮷');
  assert.equal(field.value,'日𠮷');
  field.onKeyDown('Backspace');
  assert.equal(field.value,'日');
});

test('a full grid keeps the append marker inside the last visible row',()=>{
  const grid = new UIVirtualGrid({id:'items',bounds:{...bounds,height:40},columns:3,rowHeight:20,count:6,
    drawItem(){},onInsert(){}});
  grid.onPointerDown(12,12);
  grid.onPointerMove(98,45);
  const markers:number[][]=[];
  grid.draw({Draw:{save(){},beginPath(){},rect(){},clip(){},restore(){}},
    drawRect(...args:number[]){ markers.push(args.slice(0,4)); }} as unknown as GameViewport);
  assert.equal(grid.insertionSlot,6);
  assert.deepEqual(markers,[[99,30,2,20]]);
});
