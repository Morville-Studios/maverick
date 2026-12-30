import assert from 'node:assert/strict'

export async function checkPlayerMenu(browser,url,enginePath){
  const context=await browser.newContext({viewport:{width:960,height:720}})
  try{
    const page=await context.newPage(),errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await context.route('**/player13',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><main style="width:640px;height:360px"></main>'}))
    await context.route('**/player13.js',route=>route.fulfill({path:enginePath,contentType:'text/javascript'}))
    await page.goto(url+'player13')
    await page.evaluate(async()=>{
      const {mountGameShell,InputManager}=await import('/player13.js')
      const input=new InputManager()
      input.bindAction('jump',['Space',{gamepadButton:0}])
      input.bindAction('private',['q'])
      const pad={id:'Xbox',mapping:'standard',connected:true,index:0,buttons:[],axes:[0,0]}
      const events=[]
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]})
      const shell=mountGameShell(document.querySelector('main'),{navigation:true,shading:'realistic',
        storageKey:'player13',initialResolution:'high',onMenuChange:o=>events.push(o),
        inputMenu:{read:()=>input.getProfile(),apply:p=>input.applyProfile(p),
          actions:[{action:'jump',label:'Jump',keys:['Space','j'],buttons:[{index:0,label:'A'},{index:2,label:'X'}]}],
          calibration:{deadzone:true,sensitivity:true,invertAxes:[1]}}})
      const canvas=document.createElement('canvas')
      canvas.tabIndex=0
      shell.surface.append(canvas)
      canvas.focus()
      const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      window.testMenu={shell,input,events,pad,tick,async press(...keys){
        pad.buttons=Array.from({length:17},(_,i)=>({pressed:keys.includes(i)}))
        await tick()
        pad.buttons=Array.from({length:17},()=>({pressed:false}))
        await tick()
      }}
      await tick()
    })
    const press=(...keys)=>page.evaluate(keys=>window.testMenu.press(...keys),keys)
    const dialog=page.locator('dialog')
    const focus=label=>dialog.locator('[aria-label="'+label+'"]').focus()
    const state=()=>page.evaluate(()=>window.testMenu.shell.settings)
    await press(4,5)
    assert.ok(await dialog.isVisible())
    await press(13)
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Master volume')
    await press(14)
    assert.equal((await state()).master,.99)
    await focus('Shading')
    await press(15)
    assert.equal((await state()).shading,'cel')
    await focus('Render scale')
    await press(15)
    assert.equal((await state()).renderScale,.8)
    await press(1)
    assert.equal((await state()).renderScale,1)
    await press(15)
    await press(0)
    assert.equal((await state()).renderScale,.8)
    await press(15)
    assert.equal((await state()).renderScale,.75)
    await page.waitForFunction(()=>window.testMenu.shell.settings.renderScale===.8,undefined,{timeout:20000})
    for(const label of ['Jump keyboard','Jump controller','Stick dead zone','Stick sensitivity','Invert axis 1']){
      await focus(label)
      await press(15)
    }
    const profile=await page.evaluate(()=>window.testMenu.input.getProfile())
    assert.deepEqual(profile.actions,{jump:['j',{gamepadButton:2}],private:['q']})
    assert.equal(profile.deadzone,.2)
    assert.equal(profile.sensitivity,1.25)
    assert.deepEqual(profile.invertedAxes,[1])
    await focus('Close options')
    await page.keyboard.press('Shift+Tab')
    assert.ok(await dialog.evaluate(d=>d.contains(document.activeElement)))
    await press(1)
    await page.waitForFunction(()=>document.activeElement.tagName==='CANVAS')
    await page.keyboard.press('F2')
    assert.ok(await dialog.isVisible())
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>window.testMenu.events.length===4)
    assert.deepEqual(await page.evaluate(()=>window.testMenu.events),[true,false,true,false])
    await page.evaluate(()=>window.testMenu.shell.dispose())
    await page.keyboard.press('F2')
    assert.equal(await dialog.count(),0)
    await page.evaluate(async()=>{
      const {Game}=await import('/player13.js')
      class Fixture extends Game { onReady(){} onDisengaged(){} }
      const game=window.testMenu.game=new Fixture()
      const canvas=game.mount(document.querySelector('main'),{deferStart:true,
        shell:{navigation:{key:'F4',shortcut:[6,7]},storageKey:'player13',
          controls:{audio:false,display:false,input:false}}})
      canvas.focus()
      game.Input.bindAction('back',[{gamepadButton:1}])
      await window.testMenu.tick()
    })
    await press(6,7)
    assert.ok(await dialog.isVisible())
    assert.equal(await dialog.locator('input[type=range]').count(),0)
    assert.equal(await dialog.locator('[aria-label="Fullscreen"]').count(),0)
    assert.equal(await dialog.locator('[aria-label="Render scale"]').inputValue(),'0.8')
    await page.evaluate(async()=>{
      const {pad,tick}=window.testMenu
      pad.axes[0]=.9
      pad.buttons[1].pressed=true
      await tick()
    })
    await page.waitForFunction(()=>document.activeElement.tagName==='CANVAS')
    const resumed=await page.evaluate(()=>{
      const {pad,game}=window.testMenu
      function sample(){
        game.Input.pollGamepads()
        game.Input.update()
        return [game.Input.isActionPressed('back'),game.Input.getGamepadAxis(0)]
      }
      const held=sample()
      pad.buttons[1].pressed=false
      pad.axes[0]=0
      sample()
      pad.buttons[1].pressed=true
      pad.axes[0]=.9
      return [game.IsPaused,held,sample()]
    })
    assert.deepEqual(resumed,[true,[false,0],[true,.9]])
    await page.keyboard.press('F4')
    assert.ok(await dialog.isVisible())
    await page.evaluate(()=>window.testMenu.game.unmount())
    assert.equal(await dialog.count(),0)
    assert.deepEqual(errors,[])
  }finally{await context.close()}
}
