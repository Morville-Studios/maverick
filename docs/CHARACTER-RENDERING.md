# Character rendering in Maverick 1.1.0

See [Avatarium rendering and recovery](benchmarks/avatarium11.md) for small shadow receivers, transparent covers in authored cel, WebGPU close-ups and repeatable clip inspection.

For a close-up, choose the authored GLB first. Look up its material names in the result of `view.loadGLB`. Add a portrait table only where the character benefits from extra lighting detail. For ordinary background walkers keep the original materials and eligible shared skin batches. Use [model tiers](HANDOFF-110.md), [character budgets](CHARACTER-QUALITY.md) and [shader preparation](CHARACTER-PREPARATION.md) independently.

In [Town Square](https://maverick.morvillestudios.com/town/) open VR controls & fit. On desktop enable **Follow Celia close up**. Click Celia to make her wave, then toggle **Preview Celia’s skin and eyes** while keeping the same viewpoint. Watch the eyes, cheeks and neck as she turns. Other walkers remain in the scene. Clear the follow option for a wide view. Hovering over a walker highlights the ground under their feet and keeps the original clothing color.

Use normal play with optimized models. The original model comparison and fixed trials exclude the material preview. Headset tracking always controls the XR view. Compare the [gameplay observations](benchmarks/gameplay11.md) with the [controlled portrait matrix](benchmarks/portrait11.md).

## Use one scene

The synchronous Three.js viewport supports this extension. When using `createGraphicsSession3D`, declare `requires: ['portrait']` before selection so Auto and an incompatible WebGPU request take the existing WebGL2 fallback. Preserve other required features, including cinematic or XR. The current enhanced shaders require WebGL2. Ordinary supported scenes can still run on WebGPU. A session opened without declaring its requirements rejects incompatible frames.

```ts
import { resolvePortrait3D, validatePortrait3D } from '@morvillestudios/maverick/production'

// info is the result of loading the chosen GLB. These names belong to Celia v21.
const portrait = resolvePortrait3D({
  version: 1, quality: 'quality',
  materials: {
    bodySkin: { role: 'skin', scattering: 0.67, thickness: 0.44, gloss: 0.21 },
    eyeBallMat: { role: 'eye', irisDepth: 0.68, moisture: 0.75 },
    lidWaterMat: { role: 'tear', moisture: 0.9 }
  }
}, {}, info.materials)
const warnings = validatePortrait3D(portrait, info.materials)
view.render({ ...frame, actors: [{ ...hero, portrait }] })
```

Use fresh frame objects for camera bank samples. To animate a layered surface, keep the same texture bindings and change numeric values at the desired clip time. For shared assets pass a separate descriptor to each actor. A portrait actor uses the original skinned draw path with private surface variants. Other eligible actors retain batching. Reuse stable bindings across shots. Drop the portrait field to restore the original appearance. Dispose the viewport or unload the unused asset, then release host-owned textures once the last actor and prepared variant have stopped using them.

## Avatarium export contract

Provide a version 1 JSON sidecar keyed by exact material names. Each texture reference is an asset ID for a preloaded Three.js 2D texture supplied in the second argument. Resolve IDs in the host's trusted asset inventory. The runtime neither fetches arbitrary URLs nor edits the GLB. A programmatic `Portrait3D` can hold those texture objects directly. Keep game saves free of live objects.

```js
const look = resolvePortrait3D({
  version: 1, quality: 'balanced',
  materials: {
    braid: {
      role: 'hair', coverage: 'braidCards', flow: 'braidDirection',
      rootColor: 0x483329, tipColor: 0xdfbd87, transition: 0.6,
      highlight: 0xffd7aa, secondaryHighlight: 0xf4c8ad, gloss: 0.55
    },
    face: {
      role: 'skin', detail: 'skinRegions', poreNormal: 'pores',
      wrinkleNormal: 'creases', expression: 0.6,
      layers: [{ mask: 'cheeks', color: 0xb96358, strength: 0.22, roughness: 0.53 }]
    }
  }
}, texturesById, info.materials)
```

Match the mesh's UV0 coordinates, GLB orientation and identity UV transform. Supply non-color data with no sRGB decoding. All scalar controls use 0–1. Numeric colors are sRGB 0xRRGGBB. Up to four layers and eight additional map references per surface are accepted. Account for existing material and light textures against the device texture limit. Verify UVs, channel packing and mipmaps offline.

| Input | Channels and behavior |
| --- | --- |
| coverage | Red depth, green coverage, blue root-to-tip distance, alpha strand variation. Green follows Three.js alpha map conventions. Keep the scalp surface underneath. |
| flow | Red and green encode tangent direction from −1 to +1 remapped to 0–1. Blue and alpha independently mask highlight colors. |
| detail | Red thickness multiplier, green regional roughness, blue contact visibility (white is open), alpha wrinkle weight. Use consistent values across head and neck seams. |
| poreNormal and wrinkleNormal | Tangent-space relief with signed XY encoded in RG. Wrinkle relief uses the supplied expression and detail alpha. |
| layers | Apply bottom to top. Red mask times strength controls linear color, roughness and tangent detail. Omitted mask covers the surface. Omit color for relief only. |

Roles are `standard`, `hair`, `skin`, `eye`, `lash`, `tear`, `lip` and `oral`. Use Standard or Physical GLB surfaces. Keep the existing scalp and lash geometry. Let shadow-casting cutouts receive normal scene shadows. Use the existing camera bank contact shading for additional screen-space contact shadows. The detail map provides local authored occlusion. For eye depth supply an iris color texture and UVs. Transparent corneal and tear geometry comes from the asset.

The skin model approximates subsurface transport with a precomputed RGB diffusion profile. Quality adds thickness-dependent transmission and a second highlight. Eye refraction offsets the iris texture using the view angle. These approximations do not trace light through a volume. Celia's supplied hair has no matching pair of direction and coverage maps. Her original hair remains visible. Controlled material fixtures verify the new map path separately.

Missing hair inputs return warnings from `validatePortrait3D`. Unknown material names, missing referenced texture IDs, incompatible data maps, unsupported versions, invalid controls and excessive layers throw before activation. Resolve a streamed replacement before swapping it in and retain the last good actor on failure. Keep animation, grooming, coverage authoring and fit in Avatarium. Cinemo owns shot timing and editorial decisions.

[Implementation record](engineering/tasks/MAV-155.md) · [Guide for developers and agents](AI-GUIDE.md) · [Cinematic integration](CINEMO-11.md)

## Picking after a camera cut or reload

Resolve object IDs using the object table returned with that capture. Persist your actor identifier for selection across reloads. Reordering the scene can change ID colors. The [material checks](benchmarks/portrait11.md#acceptance-review) compare raw pass bytes only with the same scene order and test actor selection separately.
