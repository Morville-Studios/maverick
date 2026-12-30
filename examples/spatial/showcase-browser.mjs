import assert from 'node:assert/strict'

// The portal harness already checks graphics settings, Town and Signal Run.
export async function checkShowcase({send,run,wait,origin,errors}){
  await run("document.getElementById('feed').click();document.getElementById('portrait').click()")
  await wait('window.__officeTest?.diagnostics()?.feedPixels===256*144')
  assert.equal(await run("__officeTest.frame().actors.find(a=>a.id==='guide').portrait.materials.bodySkin.role"),'skin')
  await run("document.getElementById('feed').click()")
  await wait('(__officeTest.diagnostics()?.feedPixels??0)===0')
  const room=await run("document.getElementById('practice').href")
  assert.equal(room,origin+'/office/?room=1')
  await send('Page.navigate',{url:room+'&qa'})
  await wait("window.__officeTest?.practice?.tick>0")
  const saved=await run(`(()=>{
    const sim=__officeTest.practice
    document.getElementById('save-room').click()
    return sim.snapshot()
  })()`)
  await wait('__officeTest.practice.tick>'+saved.tick+'+5')
  const restored=await run(`(()=>{
    document.getElementById('resume-room').click()
    return __officeTest.practice.snapshot()
  })()`)
  assert.deepEqual(restored,saved)
  await send('Page.navigate',{url:origin+'/controller/'})
  await wait("!!document.querySelector('#game canvas') && !!document.getElementById('record')?.onclick")
  await run("document.getElementById('record').click()")
  const key={key:' ',code:'Space',windowsVirtualKeyCode:32}
  await send('Input.dispatchKeyEvent',{type:'keyDown',...key})
  await wait("!document.getElementById('replay').disabled")
  await send('Input.dispatchKeyEvent',{type:'keyUp',...key})
  await run("document.getElementById('replay').click()")
  await wait("document.getElementById('capture').textContent.startsWith('Replay complete')")
  assert.deepEqual(errors,[])
  console.log('Office live monitor, Room restoration and Controller replay passed')
}
