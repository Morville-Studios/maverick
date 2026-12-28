// QA playback of the same 48 measurements. No image files or persisted data.
import {check} from './resolution12.js'

document.title='Maverick · Resolution review'
document.body.innerHTML=`
<style>
body{font:16px system-ui;background:#0d1721;color:#f1f6ff;margin:24px}
section{display:flex;gap:16px;flex-wrap:wrap}
figure{margin:0;position:relative}canvas{display:block;margin-top:8px}
span{position:absolute;bottom:8px;left:8px;background:#122333;color:white;padding:4px 8px}
button,input{font:inherit;margin:8px 4px;accent-color:#74ead5}
</style>
<h1>Resolution review</h1>
<p>Check hair and glass edges during motion. Inspect the cut at frame 24 and the return to native at frame 40.</p>
<output>Loading Celia…</output>
<section></section>
<fieldset disabled><legend>Review the three views together</legend>
<button>Play</button><input aria-label="Frame" type="range" min="0" max="47" value="0">
<button data-frame="23">Before cut</button><button data-frame="24">Cut</button>
<button data-frame="39">Before reset</button><button data-frame="40">Native</button>
</fieldset>`
const status=document.querySelector('output')
const panels=['Native','Spatial','Temporal'].map(label=>{
  const figure=document.createElement('figure')
  figure.innerHTML='<figcaption></figcaption><canvas width="480" height="270"></canvas><span>HP 100 / 100</span>'
  figure.firstChild.textContent=label
  document.querySelector('section').append(figure)
  return figure.querySelector('canvas').getContext('2d')
})
const frames=[]
const slider=document.querySelector('input')
const play=document.querySelector('button')
let timer
function display(i){
  slider.value=String(i)
  const {original,plain,smooth,w,h}=frames[i]
  status.textContent=`Frame ${i} of 47 · native 480 × 270 · reconstruction input ${w} × ${h}`
  for(const [index,pixels] of [original,plain,smooth].entries()){
    const ctx=panels[index],image=ctx.createImageData(480,270)
    // GL readback starts at the bottom. Keep the overlay at display resolution.
    for(let y=0;y<270;y++)image.data.set(pixels.subarray(y*1920,(y+1)*1920),(269-y)*1920)
    ctx.putImageData(image,0,0)
  }
}
function pause(){clearInterval(timer);timer=undefined;play.textContent='Play'}
play.onclick=()=>{
  if(timer)return pause()
  play.textContent='Pause'
  timer=setInterval(()=>display((slider.valueAsNumber+1)%48),1000/60)
}
slider.oninput=()=>{pause();display(slider.valueAsNumber)}
for(const button of document.querySelectorAll('[data-frame]'))
  button.onclick=()=>{pause();display(Number(button.dataset.frame))}
window.addEventListener('pagehide',pause)
try{
  await check(frame=>{frames.push(frame);status.textContent=`Preparing ${frames.length} of 48`})
  display(0)
  document.querySelector('fieldset').disabled=false
}catch(error){
  status.textContent=String(error)
  throw error
}
