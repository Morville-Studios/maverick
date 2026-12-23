import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'

// Exercise Chromium activation with real Enter events. The folder is browser-private.
export async function checkWizard(send,evaluate){
  async function until(condition){
    for(let n=0;n<150;n++){
      if(await evaluate(condition))return
      await wait(100)
    }
    assert.fail(condition+' · '+await evaluate("document.querySelector('#status')?.textContent"))
  }
  await until("document.readyState==='complete' && !!document.querySelector('#create')")
  await evaluate(`(()=>{
    const fetcher=window.fetch.bind(window)
    window.calls=[]
    window.fetch=(...args)=>{calls.push('fetch');return fetcher(...args)}
    window.showDirectoryPicker=async options=>{
      calls.push([options.mode,navigator.userActivation.isActive])
      if(!window.accept)throw new DOMException('cancel','AbortError')
      const root=await navigator.storage.getDirectory()
      return root.getDirectoryHandle('my-maverick-game',{create:true})
    }
  })()`)
  async function create(){
    await evaluate("document.querySelector('#create').focus()")
    for(const type of ['keyDown','keyUp']){
      await send('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:type==='keyDown'?'\r':''})
    }
    await until("!document.querySelector('#create').disabled")
  }
  await evaluate("document.querySelector('#project-id').value='!'")
  await create()
  assert.deepEqual(await evaluate('calls'),[])
  assert.ok(await evaluate("document.querySelector('#status').classList.contains('error')"))
  await evaluate("document.querySelector('#project-id').value='my-maverick-game'")
  await create()
  assert.deepEqual(await evaluate('calls'),[['readwrite',true]])
  await evaluate('window.accept=true')
  await create()
  assert.deepEqual(await evaluate('calls'),[['readwrite',true],['readwrite',true],'fetch'])
  await until("!document.querySelector('#next').hidden")
  assert.match(await evaluate("document.querySelector('#status').textContent"),/Created and reopened/)
  console.log('Wizard validation, activated folder request, cancellation, retry and reopening passed.')
}
