# World effects

[Using Maverick](USAGE.md) · [AI integration guide](AI-GUIDE.md) · [All package imports](USAGE.md#choose-an-import)

Open **Town Square**. Choose **Rain**, **Snow**, **Wind** or **Cherry blossoms** in Weather. Choose **Lantern parade** on desktop to watch 80 lantern characters follow the steps and ramps. Use **Break crate** and **Restore crate** to see the same debris twice. In **Particle editor**, select Fire, Smoke, Magic, Sparks, Explosion or Fireworks. **Replay** restarts a burst. **Save effect** downloads its settings as JSON. **Reset fountain** returns the water jets.

## Use an effect in another game

Install @morvillestudios/maverick 0.12.0. The following uses its production entry. It takes an existing Maverick viewport. No game or demonstration files are required.

```ts
import {ParticleEmitter3D, WaterSurface3D, Breakable3D}
  from '@morvillestudios/maverick/production'
import type {Viewport3D} from '@morvillestudios/maverick/render3d'

export function courtyard(view: Viewport3D) {
  const spray = new ParticleEmitter3D({
    preset: 'fountain', position: [0, .58, 0], count: 128, jets: 8
  }).attach(view)
  const pool = new WaterSurface3D({
    radius: 1, position: [0, .58, 0], amplitude: .015, reflection: 256
  }).attach(view)
  const crate = new Breakable3D({
    position: [2, 0, 0], size: [1, 1, 1], pieces: [4, 4, 4]
  }).attach(view)
  return {
    beforeDraw(seconds: number) {
      spray.update(seconds)
      pool.update(seconds)
      crate.update(seconds)
    },
    hit(seconds: number) { crate.breakAt(seconds) },
    restore() { crate.reset() },
    dispose() { spray.dispose(); pool.dispose(); crate.dispose() }
  }
}
```

Call beforeDraw with the game time in seconds before drawing the frame. A stationary clock pauses motion. Sampling an earlier time reproduces the previous pose for the latest start or break time. A game with multiple hits should keep the event times for replay. Use restart(seconds) to replay an emitter, detach() to reuse it elsewhere and dispose() to release it permanently. A viewport releases attached effects on disposal.

## Author particles

Use [Maverick IDE](https://github.com/Morville-Studios/maverick-ide) for optional visual authoring. Open Room Studio, choose **Camera & light** and **Add particle effect**, then preview with Play or Step. Games can load effects independently. Saved effect JSON can be passed directly to ParticleEmitter3D or added to the room's particles list. Existing rooms need no changes.

To build a custom inspector, use mountParticleEditor3D(host, options, commit). The callback receives a fresh, validated configuration. Replace the emitter on commit and dispose the previous instance. Call the editor's dispose method on close. particlePresets3D lists available names. particleSettings3D validates and expands defaults.

| Effect | Controls |
| --- | --- |
| Fountain and ripple | Use the same origin, jets and spread. Height sets the vertical difference from water to nozzle. |
| Rain, snow, wind and petals | Position sets the top of the volume. Height and lifetime set fall speed. Wind is a drift vector in metres per second. |
| Smoke, fire and magic | Set the base position, size, speed and palette. |
| Sparks, explosion and fireworks | One burst by default. Use restart for a new burst or enable continuous emission. |

One emitter draws up to 8,192 instances in a batch. Rooms allow up to 16 emitters and 32,768 particles total. Use smaller counts on slower hardware. Colors are numeric RGB. One world unit represents one metre. The same seed reproduces the motion.

## Limits

Water uses two overlapping waves. heightAt(x, z, seconds) samples the surface. A square reflection target costs an additional scene render, so Town disables it during headset sessions. This is a visual surface without fluid forces. Breakable objects split into rectangular pieces that settle on their base plane. The game owns damage, collision and navigation changes. Effects do not drive gameplay automatically.
