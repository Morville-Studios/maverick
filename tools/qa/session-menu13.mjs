import assert from 'node:assert/strict'

// Two genuine tabs share the browser's IndexedDB, but never share the game's state.
export async function checkSessionMenu(browser,url,enginePath){
  const context=await browser.newContext({viewport:{width:960,height:720}})
  const errors=[]
  context.setDefaultTimeout(10000)
  await context.route('**/menu13',route=>route.fulfill({contentType:'text/html',
    body:'<!doctype html><main style="width:640px;height:360px"></main>'}))
  await context.route('**/engine13.js',route=>route.fulfill({path:enginePath,contentType:'text/javascript'}))
  async function tab(stage){
    const page=await context.newPage()
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(url+'menu13')
    await page.evaluate(async stage=>{
      const {openSaveSession,createSessionSaveMenu,mountGameShell,SaveManager}=await import('/engine13.js')
      const policy={manual:['one','two'],checkpoint:true,confirmOverwrite:true,confirmDelete:true,
        validate:data=>Number.isSafeInteger(data?.stage)}
      const legacy=new SaveManager('legacy13',1).slots(policy)
      if(!legacy.metadata('two').ok&&!legacy.save('two',{stage:42}).ok)throw Error('Legacy setup')
      const opened=await openSaveSession('menu13',1,policy)
      if(!opened.ok)throw Error(opened.reason)
      const session=opened.value
      const state=window.fixture={session,legacy,stage,restores:0,captures:0,approval:true}
      const saves=createSessionSaveMenu(session,()=>{
        state.captures++
        return {stage:state.stage}
      },data=>{
        state.restores++
        state.stage=data.stage
      },{legacy,confirm:()=>state.approval==='wait'?new Promise(resolve=>state.release=resolve):state.approval})
      state.shell=mountGameShell(document.querySelector('main'),{saves,controls:{display:false,graphics:false,audio:false}})
    },stage)
    await page.locator('[data-options]').click()
    await ready(page)
    return page
  }
  function panel(page){return page.locator('fieldset').filter({has:page.locator('[aria-label="Save slot"]')})}
  async function ready(page){
    await page.waitForFunction(()=>document.querySelector('[aria-label="Save slot"]')?.closest('fieldset').disabled===false)
  }
  async function press(page,name){
    await panel(page).getByRole('button',{name,exact:true}).click()
    await ready(page)
    return panel(page).getByRole('status').textContent()
  }
  async function read(page,slot='one'){
    const row=await page.evaluate(slot=>window.fixture.session.load(slot),slot)
    assert.equal(row.ok,true)
    return [row.value.revision,row.value.envelope?.data.stage??null]
  }
  try{
    const a=await tab(1),b=await tab(2)
    await panel(a).getByRole('button',{name:'Save',exact:true}).evaluate(el=>{el.click();el.click()})
    await ready(a)
    assert.deepEqual(await read(b),[1,1])
    assert.equal(await a.evaluate(()=>fixture.captures),1)
    assert.match(await press(b,'Save'),/changed elsewhere/)
    assert.deepEqual(await read(a),[1,1])
    assert.equal(await b.evaluate(()=>fixture.stage),2)
    await b.locator('dialog').evaluate(el=>el.close())
    await b.locator('[data-options]').click()
    await ready(b)
    assert.ok(await panel(b).getByRole('button',{name:'Save',exact:true}).isDisabled())
    assert.equal(await press(b,'Load'),'Game loaded.')
    assert.equal(await b.evaluate(()=>fixture.stage),1)
    await b.evaluate(()=>fixture.stage=3)
    assert.equal(await press(b,'Save'),'Game saved.')
    assert.match(await press(a,'Delete'),/changed elsewhere/)
    assert.deepEqual(await read(a),[2,3])
    await press(a,'Load')
    await a.evaluate(()=>fixture.approval=false)
    assert.equal(await press(a,'Delete'),'Cancelled.')
    await a.evaluate(()=>fixture.approval='wait')
    await panel(a).getByRole('button',{name:'Delete'}).click()
    await a.evaluate(()=>{document.querySelector('dialog').close();fixture.release(true)})
    assert.deepEqual(await read(a),[2,3])
    await a.locator('[data-options]').click()
    await ready(a)
    await a.evaluate(()=>fixture.approval=true)
    assert.equal(await press(a,'Delete'),'Save deleted.')
    assert.deepEqual(await read(b),[3,null])
    assert.ok(await panel(a).getByRole('button',{name:'Import'}).isDisabled())
    assert.match(await press(b,'Save'),/changed elsewhere/)
    await a.evaluate(()=>fixture.stage=4)
    await press(a,'Save')
    assert.match(await press(b,'Use empty slot'),/changed elsewhere/)
    assert.equal(await b.evaluate(()=>fixture.stage),3)
    assert.deepEqual(await read(b),[4,4])
    await a.evaluate(()=>fixture.stage=3)
    await a.locator('[aria-label="Save slot"]').selectOption({index:1})
    await ready(a)
    await a.evaluate(()=>fixture.approval=false)
    assert.equal(await press(a,'Import'),'Cancelled.')
    assert.deepEqual(await read(a,'two'),[0,null])
    await a.evaluate(()=>fixture.approval=true)
    assert.equal(await press(a,'Import'),'Save imported.')
    assert.deepEqual(await read(b,'two'),[1,42])
    assert.equal(await a.evaluate(()=>fixture.legacy.load('two').value.data.stage),42)
    await a.evaluate(()=>{
      fixture.original=fixture.session.save
      fixture.session.save=async()=>({ok:false,reason:'quota'})
    })
    assert.match(await press(a,'Save'),/quota/)
    assert.deepEqual(await read(b,'two'),[1,42])
    await a.evaluate(()=>fixture.session.save=fixture.original)
    assert.equal(await press(a,'Save'),'Game saved.')
    assert.deepEqual(await read(b,'two'),[2,3])
    assert.equal(await a.evaluate(()=>fixture.legacy.load('two').value.data.stage),42)
    await a.evaluate(()=>{
      const load=fixture.session.load
      fixture.session.load=slot=>fixture.pending=new Promise(resolve=>fixture.resume=()=>resolve(load(slot)))
    })
    await panel(a).getByRole('button',{name:'Load',exact:true}).click()
    await a.evaluate(async()=>{
      document.querySelector('dialog').close()
      fixture.resume()
      await fixture.pending
    })
    assert.equal(await a.evaluate(()=>fixture.restores),1)
    await b.locator('[aria-label="Save slot"]').selectOption({index:2})
    await ready(b)
    for(const name of ['Save','Delete','Import'])
      assert.ok(await panel(b).getByRole('button',{name,exact:true}).isDisabled())
    assert.deepEqual(errors,[])
    console.log('Session menu passed two-tab conflict, cancellation, recovery and migration checks')
  }finally{await context.close()}
}
