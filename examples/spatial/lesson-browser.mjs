import assert from 'node:assert/strict'
import fs from 'node:fs/promises'

export async function checkLessons({visit, send, run, wait, errors}) {
  await visit('device-score',"typeof document.querySelector('form')?.onsubmit==='function'")
  await run(`(()=>{
    const mode=document.getElementById('mode')
    mode.value='vr'
    mode.dispatchEvent(new Event('change',{bubbles:true}))
    if(!document.getElementById('size').disabled)throw Error('VR screen dimensions')
    mode.value='webgl2'
    mode.dispatchEvent(new Event('change',{bubbles:true}))
    if(document.getElementById('size').disabled)throw Error('Screen dimensions')
    document.getElementById('start').click()
    document.getElementById('cancel').click()
  })()`)
  await wait("document.getElementById('result').textContent==='Test cancelled.'")
  assert.deepEqual(errors,[])
  const games = {
    islands: "!!document.querySelector('#game canvas')",
    beacon: "document.querySelector('#choice')?.disabled===false",
    mission: "!!document.querySelector('[data-avatar=celia]')",
    market: "!!document.querySelector('#game-root canvas')"
  }
  for (const [name, ready] of Object.entries(games)) {
    await visit(name, ready)
    if (name==='market') {
      const point=await run("(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.left+r.width*.5,y:r.top+r.height*.46}})()")
      for (const type of ['mousePressed','mouseReleased'])
        await send('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1})
      await wait("document.getElementById('maverick-accessibility').innerHTML.includes('Walk to store')")
      await new Promise(resolve=>setTimeout(resolve,500))
    }
    if(process.argv.includes('--previews')) {
      const clip=await run("(()=>{const {x,y,width,height}=document.querySelector('canvas').getBoundingClientRect();return {x,y,width,height,scale:1}})()")
      const {data}=await send('Page.captureScreenshot',{clip,captureBeyondViewport:true,format:'webp',quality:90})
      await fs.writeFile('docs/tutorial/examples/'+name+'-preview.webp',Buffer.from(data,'base64'))
    }
    if(name==='beacon'){
      await run("document.dispatchEvent(new KeyboardEvent('keydown',{key:'5',code:'Digit5',bubbles:true}))")
      await wait("!document.querySelector('#next').hidden")
    }
    await run("document.querySelector('#engine-guide summary').click()")
    await wait("document.querySelectorAll('#engine-guide[open] li').length>=3")
    assert.deepEqual(errors,[])
  }
}
