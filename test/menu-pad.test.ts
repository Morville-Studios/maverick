import test from 'node:test';
import assert from 'node:assert/strict';
import { MenuPadReader,menuMapping } from '../src/MenuPad';

function pad(id:string, buttons:number[]=[],axes=[0,0],mapping:GamepadMappingType='standard'):Gamepad {
  return {id,index:2,mapping,axes,connected:true,timestamp:0,
    buttons:Array.from({length:17},(_,i)=>({pressed:buttons.includes(i),touched:false,value:0}))} as unknown as Gamepad;
}

test('menu mappings use browser positions and allow explicit raw layouts',()=>{
  for(const [id,confirm] of [['Xbox','A'],['DualSense','Cross'],['Switch Pro','B'],['8BitDo','South']]){
    const map=menuMapping(pad(id),{});
    assert.equal(map?.confirm,0);
    assert.equal(map?.labels?.[0],confirm);
  }
  const raw=pad('8BitDo',[],[],'');
  assert.equal(menuMapping(raw,{}),undefined);
  const reader=new MenuPadReader({mapping:()=>({up:2,down:3,left:4,right:5,confirm:6,back:7,shortcut:[8,9]})});
  reader.poll([raw],0);
  assert.equal(reader.poll([pad(raw.id,[6],[],'')],1)?.command,'confirm');
  assert.throws(()=>new MenuPadReader({shortcut:[]}));
  assert.throws(()=>new MenuPadReader({deadzone:NaN}));
});

test('menu presses require neutral after reconnect, repeat only movement, and ignore drift',()=>{
  const reader=new MenuPadReader({});
  const next=(t:number,b:number[]=[],y=0)=>reader.poll([null,null,pad('Xbox',b,[0,y])],t)?.command;
  assert.equal(next(0,[16]),undefined);
  next(1);
  assert.equal(next(2,[16]),'toggle');
  assert.equal(next(800,[16]),undefined);
  assert.equal(next(900,[],.2),undefined);
  assert.equal(next(901,[4]),undefined);
  assert.equal(next(902,[4,5]),'toggle');
  next(903);
  assert.equal(next(904,[],.8),'down');
  assert.equal(next(1293,[],.8),undefined);
  assert.equal(next(1294,[],.8),'down');
  assert.equal(next(1403,[],.8),undefined);
  assert.equal(next(1404,[],.8),'down');
  reader.poll([],1500);
  assert.equal(next(1501,[0]),undefined);
  next(1502);
  assert.equal(next(1503,[0]),'confirm');
  assert.equal(next(2000,[0]),undefined);
  assert.equal(reader.poll([pad('replacement',[1])],2010),undefined);
});
