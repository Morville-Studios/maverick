import { createHeadset, attachXRInput } from '@morvillestudios/maverick/xr'
import { Group, CanvasTexture, SpriteMaterial, Sprite, SRGBColorSpace } from 'three'

export function mountRoomVR({host, session, signal, suspend, resume, resetClock, draw, message, canEnter, camera, settings}) {
  const button = document.createElement('button')
  button.id = 'room-vr'
  button.style.cssText = 'position:absolute;bottom:2rem;right:1rem;padding:.75rem 1rem;z-index:3'
  button.hidden = true
  button.textContent = 'Enter VR'
  host.append(button)
  let active
  async function detect() {
    if (!isSecureContext || !navigator.xr) return
    try { button.hidden = !(await navigator.xr.isSessionSupported('immersive-vr')) }
    catch { button.hidden = true }
  }
  void detect()
  function finish(run, reason) {
    if (active !== run) return
    active = undefined
    clearTimeout(run.timer)
    run.events.abort()
    run.input?.dispose()
    run.headset?.dispose()
    run.rig.removeFromParent()
    run.label?.material.map.dispose()
    run.label?.material.dispose()
    button.textContent = 'Enter VR'
    button.disabled = false
    if (!signal.aborted && run.suspended) resume()
    if (reason) message.textContent = 'VR unavailable · ' + reason
  }
  function exit(run, error) {
    if (active !== run) return
    finish(run, error?.message)
    if (run.xr) void run.xr.end().catch(() => {})
  }
  signal.addEventListener('abort', () => {
    button.remove()
    if (active) exit(active)
  }, {once:true})
  button.onclick = async () => {
    if (active) { exit(active); return }
    if (!canEnter()) { message.textContent = 'Close the game menu and wait for graphics to recover.'; return }
    const run = active = {events:new AbortController(), rig:new Group()}
    const rig = run.rig
    button.disabled = true
    button.blur()
    try {
      const xr = await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']})
      if (active !== run) { await xr.end(); return }
      run.xr = xr
      const options = {signal:run.events.signal}
      xr.addEventListener('end', () => finish(run), {...options,once:true})
      if (!canEnter()) throw Error('Graphics changed during entry. Retry.')
      run.suspended = true
      suspend()
      function watchdog() {
        clearTimeout(run.timer)
        if (xr.visibilityState === 'visible')
          run.timer = setTimeout(() => exit(run,Error('Tracking timed out. Retry entry.')),10000)
      }
      const held = new Set()
      xr.addEventListener('visibilitychange', () => {
        held.clear()
        resetClock()
        watchdog()
      }, options)
      watchdog()
      const gl = session.canvas.getContext('webgl2')
      if (!gl.getContextAttributes()?.xrCompatible) await gl.makeXRCompatible()
      if (active !== run) return
      const space = await xr.requestReferenceSpace('local-floor')
      if (active !== run) return
      const target = camera.target || [0,0,0]
      rig.position.set(target[0],0,target[2]+6)
      rig.updateMatrixWorld()
      const headset = run.headset = createHeadset(session.view,rig,scene => {
        scene.add(rig)
        return () => rig.removeFromParent()
      })
      const label = document.createElement('canvas')
      label.width = 1024
      label.height = 112
      const ctx = label.getContext('2d')
      const texture = new CanvasTexture(label)
      texture.colorSpace = SRGBColorSpace
      run.label = new Sprite(new SpriteMaterial({map:texture,depthTest:false,depthWrite:false,toneMapped:false}))
      run.label.scale.set(2.2,.24,1)
      run.label.position.set(0,2,-3)
      run.label.renderOrder = 1000
      rig.add(run.label)
      let lastText
      function updateLabel() {
        const cue = document.querySelector('[data-room-vr-cue]')
        const text = cue?.dataset.roomVrCue || cue?.textContent || 'Move with stick · Trigger to jump · Menu to exit'
        if (lastText === text) return
        lastText = text
        ctx.fillStyle = '#12202f'
        ctx.fillRect(0,0,1024,112)
        ctx.textAlign = 'center'
        ctx.font = 'bold 36px system-ui'
        ctx.fillStyle = '#f3f8fe'
        ctx.fillText(text,512,69,990)
        texture.needsUpdate = true
      }
      let x, z, leave = false
      const input = run.input = attachXRInput(headset,{
        press:pointer => { if (xr.visibilityState === 'visible') held.add(pointer) },
        up:pointer => held.delete(pointer),
        cancel:pointer => held.delete(pointer),
        menu:() => { leave = true },
        tracked(_pointer,_hand,source) {
          const axes = source.gamepad?.axes
          if (!axes || x || z) return
          const u = axes[2] ?? axes[0] ?? 0, v = axes[3] ?? axes[1] ?? 0
          if (Math.max(Math.abs(u),Math.abs(v)) < .55) return
          if (Math.abs(u) > Math.abs(v)) x = Math.sign(u)
          else z = Math.sign(v)
        }
      })
      const look = settings()
      headset.setLook(look.shading)
      headset.start(xr,look.scale,space,false)
      watchdog()
      button.disabled = false
      button.textContent = 'Exit VR'
      function tick(time, frame) {
        if (active !== run) return
        try {
          if (session.view.status === 'lost') throw Error('Graphics lost. Press R to recover.')
          if (xr.visibilityState === 'visible' && headset.prepare(frame,space)) {
            x = z = 0
            input.update()
            if (leave) { exit(run); return }
            updateLabel()
            draw(time,{x,z,jump:held.size>0,run:false})
            watchdog()
          } else resetClock()
          xr.requestAnimationFrame(tick)
        } catch (error) { exit(run,error) }
      }
      xr.requestAnimationFrame(tick)
    } catch (error) { exit(run,error) }
  }
}
