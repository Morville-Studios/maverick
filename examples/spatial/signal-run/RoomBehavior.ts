// Game-specific fixed-tick input exercise. Room owns all movement and collision.
type Input = {x?:number, z?:number, run?:boolean, jump?:boolean}
import {advance, initialRelay, route} from './relay.mjs'
const relay=initialRelay()
const actions:Record<string,string> = {D:'Move right',W:'Move forward',A:'Move left',S:'Move back',Jump:'Jump'}

export function roomInput(_actor:{readonly id:string},tick:number,input:Input) {
  const cue = input.jump ? 'Jump' : input.x ? input.x > 0 ? 'D' : 'A' : input.z ? input.z > 0 ? 'S' : 'W' : ''
  advance(relay,cue,tick)
  const {progress,checkpoint,attempts}=relay
  let hud = document.getElementById('signal-run')
  if (!hud) {
    hud = document.createElement('output')
    hud.id = 'signal-run'
    hud.style.cssText = 'position:fixed;bottom:1rem;left:50%;transform:translateX(-50%);background:#12202f;color:#f3f8fe;border:1px solid #67e8f9;padding:10px 16px;border-radius:8px;font:600 15px system-ui;z-index:20;pointer-events:none'
    document.body.append(hud)
  }
  const next = route[progress]
  const status = progress === route.length ? 'Relay complete · Jump to retry' :
    'Signal Run · '+progress+'/6 · '+actions[next]+' · Retries '+attempts
  if (hud.textContent !== status) {
    hud.textContent = status
    hud.dataset.roomVrCue = progress === route.length ? 'Relay complete · Trigger to retry' :
      'Signal Run · '+progress+'/6 · '+actions[next]+(next==='Jump'?' (trigger)':' (stick)')+' · Retries '+attempts
  }
  hud.dataset.step = String(progress)
  hud.dataset.checkpoint = String(checkpoint)
  hud.dataset.attempts = String(attempts)
  hud.dataset.held = cue
  return input
}
