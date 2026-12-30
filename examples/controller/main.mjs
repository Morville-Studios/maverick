import {GamepadCheck} from '@morvillestudios/maverick'
import {Playground} from './game.mjs'

const el = id=>document.getElementById(id)
const xbox = 'A B X Y LB RB LT RT View Menu LS RS ↑ ↓ ← → Guide'.split(' ')
const ps = 'Cross Circle Square Triangle L1 R1 L2 R2 Create Options L3 R3 ↑ ↓ ← → PS Touchpad'.split(' ')
const actions = 'Jump Dash Pulse Shield Dash← Dash→ Slow Sprint Restart Pause Sprint Pulse Jump Crouch Left Right'.split(' ')
const game = new Playground({name:'Sky Runner',autoResumeOnFocus:true,viewport:{showFocusIndicator:false,width:768,height:384,fps:60,bgColor:'#112840'}})
el('record').onclick=()=>{ game.recordRun(); el('game').querySelector('canvas').focus() }
el('replay').onclick=()=>{ game.replayRun(); el('game').querySelector('canvas').focus() }
let check = new GamepadCheck(), current, devices, signature, lastDraw = -Infinity
const history = new Map()
function reset(){
  check = new GamepadCheck()
  if(current) history.set(current,check)
  signature = null
}
el('reset').onclick=reset
el('save').onclick=()=>{
  const report={controller:current,buttons:check.buttons,axes:check.axes,maxSimultaneous:check.maxSimultaneous}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  a.download='maverick-controller.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const percent = value=>Math.round(value*100)+'%'
function display(pad){
  if(game.recording){
    const ticks=game.recording.length
    const playing=game.cursor<game.playing?.length
    el('replay').disabled=!ticks||playing
    const label=playing?'Replaying':game.playing?'Replay complete':ticks===600?'Recorded':'Recording'
    el('capture').textContent=label+' · '+(playing?game.cursor:ticks)+' ticks'
  }
  const layout=el('layout').value
  const labels=layout==='ps'||(layout==='auto' && /sony|054c|wireless controller|dualsense|dualshock|playstation/i.test(pad?.id))?ps:xbox
  const count=Math.max(16,check.buttons.length), axes=Math.max(4,check.axes.length)
  const next=[labels[0],count,axes].join()
  if(signature!==next){
    signature=next
    el('buttons').innerHTML=Array.from({length:count},()=>'<div class="key"><span></span><small></small><i></i></div>').join('')
    el('sticks').innerHTML=Array.from({length:Math.ceil(axes/2)},()=>'<div class="pair"><div class="pad"><i></i></div><div><span></span><small></small></div></div>').join('')
  }
  let done=0
  Array.from(el('buttons').children).forEach((key,i)=>{
    const b=check.buttons[i]
    const trigger=i===6||i===7
    const complete=b?.releases>0 && (!trigger||b.peak>=.9)
    if(complete&&i<16) done++
    key.className='key '+(b?.down?'down':complete?'done':'')
    key.firstChild.textContent=(complete?'✓ ':'')+(labels[i]??'B'+i)
    key.children[1].textContent=trigger && b?.value ? percent(b.value) :
      b?.down ? (b.heldMs/1000).toFixed(1)+' s' : (actions[i]??'Optional')
    key.lastChild.style.width=percent(b?.value??0)
    key.title=(actions[i]??'Extra')+' · '+(b?.presses??0)+' presses · peak '+percent(b?.peak??0)+' · longest '+Math.round(b?.longestMs??0)+' ms'
  })
  Array.from(el('sticks').children).forEach((pair,i)=>{
    const a=check.axes[i*2], b=check.axes[i*2+1]
    const x=a?.value??0, y=b?.value??0
    const dot=pair.querySelector('i')
    dot.style.transform='translate('+23*x+'px,'+23*y+'px)'
    if(i<2) done+=Number(!!a?.centered)+Number(!!b?.centered)
    pair.classList.toggle('done',!!a?.centered&&!!b?.centered)
    pair.querySelector('span').textContent=['Left','Right'][i]??'Axes '+i*2
    pair.querySelector('small').textContent=(a?.centered?'✓':'')+x.toFixed(2)+' / '+(b?.centered?'✓':'')+y.toFixed(2)
  })
  el('progress').textContent=done+' / 20 checked'
  el('combo').textContent='Best combo · '+check.maxSimultaneous
  const s=game.world, n=s.coins.filter(c=>c.taken).length
  el('score').textContent=n+' / '+s.coins.length+' coins'
  el('action').textContent=s.paused?'Paused · press '+labels[9]+' to resume':n===s.coins.length?'All collected! '+labels[8]+' to replay':'Collect the coins in any order'
}
const welcome=el('status').textContent
window.addEventListener('blur',()=>check.suspend())
game.readController=()=>{
  const pads=game.Input.Gamepads
  const ids=JSON.stringify(pads.map(p=>[p.index,p.id]))
  const select=el('device')
  if(ids!==devices){
    devices=ids
    const before=select.value
    select.replaceChildren(...pads.map(p=>new Option(p.id,p.index)))
    if(pads.some(p=>String(p.index)===before)) select.value=before
    select.hidden=pads.length<2
  }
  const pad=pads.find(p=>String(p.index)===select.value)
  const id=pad && pad.index+' · '+pad.id
  if(id!==current){
    check.suspend()
    current=id
    if(id){
      check=history.get(id)??new GamepadCheck()
      history.set(id,check)
    }
    game.stickUp=false
    el('status').textContent=pad?pad.id+(pad.mapping==='standard'?' · Connected':' · Raw input, labels may differ'):welcome
  }
  const now=performance.now()
  if(pad && document.hasFocus()) check.sample(pad,now)
  if(now-lastDraw>=40){
    display(pad)
    lastDraw=now
  }
  return document.hasFocus()?pad:null
}
display()
game.mount(el('game'),{shell:{onMenuChange:open=>{ if(open) check.suspend() }}}).focus({preventScroll:true})
