import { createHeadset, attachXRInput, supportsVR3D, startXRSession3D } from '@morvillestudios/maverick/xr'
import { Group, CanvasTexture, SpriteMaterial, Sprite, SRGBColorSpace } from 'three'

export function mountRoomVR({host, session, signal, suspend, resume, resetClock, draw, message, canEnter, camera, settings}) {
  const button = document.createElement('button')
  button.id = 'room-vr'
  button.style.cssText = 'position:absolute;bottom:2rem;right:1rem;padding:.75rem 1rem;z-index:3'
  button.hidden = true
  button.textContent = 'Enter VR'
  host.append(button)
  let active
  void supportsVR3D().then(available => { button.hidden = !available })
  signal.addEventListener('abort', () => {
    button.remove()
    active?.end()
  }, {once:true})
  button.onclick = () => {
    if (active) { active.end(); return }
    if (!canEnter()) { message.textContent = 'Close the game menu and wait for graphics to recover.'; return }
    button.disabled = true
    button.blur()
    const rig = new Group(), held = new Set()
    let suspended = false, leave = false
    let x, z, headset, input, labelSprite, updateLabel
    active = startXRSession3D(session.canvas, {
      setup() {
        if (!canEnter()) throw Error('Graphics changed during entry. Retry.')
        suspended = true
        suspend()
        const target = camera.target || [0,0,0]
        rig.position.set(target[0],0,target[2]+6)
        rig.updateMatrixWorld()
        headset = createHeadset(session.view,rig,scene => {
          scene.add(rig)
          return () => rig.removeFromParent()
        })
        const label = document.createElement('canvas')
        label.width = 1024
        label.height = 112
        const ctx = label.getContext('2d')
        const texture = new CanvasTexture(label)
        texture.colorSpace = SRGBColorSpace
        labelSprite = new Sprite(new SpriteMaterial({map:texture,depthTest:false,depthWrite:false,toneMapped:false}))
        labelSprite.scale.set(2.2,.24,1)
        labelSprite.position.set(0,2,-3)
        labelSprite.renderOrder = 1000
        rig.add(labelSprite)
        let lastText
        updateLabel = () => {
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
        input = attachXRInput(headset,{
          press:pointer => { held.add(pointer) },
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
        return {headset, input, scale:look.scale}
      },
      onReady() {
        button.disabled = false
        button.textContent = 'Exit VR'
      },
      onVisibility() {
        held.clear()
        resetClock()
      },
      onFrame(time, focused) {
        x = z = 0
        if (focused) input.update()
        else resetClock()
        if (leave) { active.end(); return }
        updateLabel()
        draw(time,{x,z,jump:focused && held.size>0,run:false})
      },
      onEnd(error) {
        active = undefined
        input?.dispose()
        headset?.dispose()
        rig.removeFromParent()
        labelSprite?.material.map.dispose()
        labelSprite?.material.dispose()
        button.textContent = 'Enter VR'
        button.disabled = false
        if (!signal.aborted && suspended) resume()
        if (error) message.textContent = 'VR unavailable · ' + error.message
      }
    })
  }
}
