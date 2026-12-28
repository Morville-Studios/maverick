import assert from 'node:assert/strict'

export async function checkShellPreferences(send,evaluate){
  const preferences=await evaluate(`(async()=>{
    const {mountGameShell,readGamePreferences}=await import('/engine.js')
    const host=document.querySelector('main')
    const shell=mountGameShell(host,{storageKey:'room',initialResolution:'medium',
      backend:'auto',profile:'balanced',shading:'realistic'})
    const set=(name,value)=>{
      const el=host.querySelector('[aria-label="'+name+'"]')
      el.value=value
      el.dispatchEvent(new Event('change'))
    }
    if(shell.settings.renderScale!==.8||readGamePreferences('room'))throw Error('Initial defaults persisted')
    set('Render scale','0.65')
    set('Graphics backend','webgl2')
    set('Shading','anime')
    shell.dispose()
    const second=mountGameShell(host,{storageKey:'forest',profile:'quality'})
    if(second.settings.renderScale!==1||second.settings.profile!=='quality'||readGamePreferences('forest'))
      throw Error('Settings leaked between games')
    set('Render scale','0.5')
    if(second.settings.profile!=='manual')throw Error('Lost legacy scale behavior')
    second.dispose()
    return readGamePreferences('room')
  })()`)
  assert.deepEqual(preferences,{renderScale:.65,backend:'webgl2',profile:'balanced',shading:'anime'})

  await send('Page.enable')
  const previous=await evaluate('performance.timeOrigin')
  await send('Page.reload',{ignoreCache:true})
  for(let i=0;i<100;i++){
    try{
      if(await evaluate('performance.timeOrigin!=='+previous+' && document.readyState==="complete" && !!document.querySelector("main")'))break
    }catch(error){
      if(!/context/i.test(error.message))throw error
    }
    await new Promise(resolve=>setTimeout(resolve,50))
  }
  assert.notEqual(await evaluate('performance.timeOrigin'),previous)
  const reset=await evaluate(`(async()=>{
    const {mountGameShell,readGamePreferences}=await import('/engine.js')
    const host=document.querySelector('main')
    const options={storageKey:'room',initialResolution:'medium',backend:'auto',profile:'balanced',shading:'realistic'}
    const shell=mountGameShell(host,options)
    const {renderScale,profile,shading,backend}=shell.settings
    if(renderScale!==.65||profile!=='balanced'||shading!=='anime'||backend!=='webgl2')
      throw Error('Stored preference lost on reload')
    host.querySelector('[aria-label="Reset graphics"]').click()
    if(shell.settings.renderScale!==.8||shell.settings.profile!=='balanced')throw Error('Reset ignored defaults')
    shell.dispose()
    const restored=readGamePreferences('room')
    if(readGamePreferences('forest').renderScale!==.5)throw Error('Reset leaked between games')
    for(const bad of ['broken','null','[]','{"scale":4,"backend":"webgl3"}']){
      localStorage.setItem('maverick.graphics.room',bad)
      const next=mountGameShell(host,options)
      if(readGamePreferences('room')||next.settings.renderScale!==.8||next.settings.backend!=='auto')
        throw Error('Invalid settings applied')
      next.dispose()
    }
    const descriptor=Object.getOwnPropertyDescriptor(window,'localStorage')
    try{
      Object.defineProperty(window,'localStorage',{configurable:true,get(){throw Error('Storage denied')}})
      const next=mountGameShell(host,options)
      if(readGamePreferences('room')||next.settings.renderScale!==.8)throw Error('Defaults unavailable')
      next.cycleShading()
      if(next.settings.shading!=='cel')throw Error('Controls blocked')
      next.dispose()
    }finally{Object.defineProperty(window,'localStorage',descriptor)}
    return restored
  })()`)
  assert.deepEqual(reset,{renderScale:.8,backend:'auto',profile:'balanced',shading:'realistic'})
}

// Exact viewport and keyboard navigation reproduce the recorded walkthrough.
export async function checkGraphicsLayout(send,evaluate){
  await send('Emulation.setDeviceMetricsOverride',{width:960,height:720,deviceScaleFactor:1,mobile:false})
  const rows=[]
  for(const scale of [1,1.25,1.5,2]){
    await evaluate(`(async()=>{
      const {mountGameShell}=await import('/engine.js')
      const host=document.querySelector('main')
      window.layoutShell=mountGameShell(host,{
        profile:'balanced',backend:'auto',shading:'realistic',shadows:true,
        filter:'auto',brightness:100,accessibility:{uiScale:${scale}}
      })
      host.querySelector('[data-options]').click()
      window.optionsDialog=host.querySelector('dialog')
      optionsDialog.querySelector('[aria-label="Pixel filtering"]').focus()
    })()`)
    for(const expected of ['Reset graphics','Subtitles']){
      for(const type of ['keyDown','keyUp'])
        await send('Input.dispatchKeyEvent',{type,key:'Tab',code:'Tab',windowsVirtualKeyCode:9})
      assert.equal(await evaluate('document.activeElement.getAttribute("aria-label")'),expected)
      assert.ok(await evaluate(`(()=>{
        const rect=document.activeElement.getBoundingClientRect(),d=optionsDialog.getBoundingClientRect()
        return rect.top>=d.top && rect.bottom<=d.bottom && rect.left>=d.left && rect.right<=d.right
      })()`),'Focused control clipped at '+scale)
    }
    const row=await evaluate(`(()=>{
      const dialog=optionsDialog
      const reset=dialog.querySelector('[aria-label="Reset graphics"]').getBoundingClientRect()
      const heading=[...dialog.querySelectorAll('strong')].find(e=>e.textContent==='Accessibility').getBoundingClientRect()
      const scrolling=dialog.scrollHeight>dialog.clientHeight && dialog.scrollTop>0
      const gap=heading.top-reset.bottom
      const width=dialog.scrollWidth-dialog.clientWidth
      const size=parseFloat(getComputedStyle(dialog).fontSize)
      layoutShell.dispose()
      return {size,gap,width,scrolling}
    })()`)
    rows.push(row)
  }
  console.log('Reset graphics / Accessibility measurements',rows)
  rows.forEach(({size,gap,width,scrolling},i)=>{
    assert.equal(size,[14,17.5,21,28][i])
    assert.ok(gap>0,'Accessibility heading overlaps reset at '+size+'px')
    assert.equal(width,0,'Unexpected horizontal scroll at '+size+'px')
    assert.ok(scrolling,'Dialog did not scroll at '+size+'px')
  })
}
