import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/Game';

class PageGame extends Game {
  updates=0;
  onReady() {}
  onDisengaged() {}
  onUpdate() { this.updates++; }
  onDraw() {}
}

test('overlapping page events discard hidden time and respect manual pause and opt-in resume', () => {
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'document');
  const page=Object.assign(new EventTarget(),{hidden:true,defaultView:new EventTarget()});
  Object.defineProperty(globalThis,'document',{value:page,configurable:true});
  try {
    for (const autoResumeOnFocus of [false,true]) {
      page.hidden=true;
      const game=new PageGame({name:'activity',autoResumeOnFocus});
      try {
        game.start();
        assert.ok(game.IsPaused);
        page.dispatchEvent(new Event('freeze'));
        page.defaultView.dispatchEvent(new Event('pagehide'));
        page.hidden=false;
        page.dispatchEvent(new Event('visibilitychange'));
        page.defaultView.dispatchEvent(new Event('pageshow'));
        assert.equal(game.step(100),0);
        page.dispatchEvent(new Event('resume'));
        assert.equal(game.IsPaused,!autoResumeOnFocus);
        if (autoResumeOnFocus) game.pause();
        page.dispatchEvent(new Event('freeze'));
        page.dispatchEvent(new Event('resume'));
        assert.equal(game.step(100),0);
        assert.equal(game.updates,0);
      } finally { game.terminate(); }
      page.defaultView.dispatchEvent(new Event('pagehide'));
      page.defaultView.dispatchEvent(new Event('pageshow'));
      assert.ok(game.IsPaused && !game.IsLoopActive);
    }
  } finally {
    if (descriptor) Object.defineProperty(globalThis,'document',descriptor);
    else Reflect.deleteProperty(globalThis,'document');
  }
});
