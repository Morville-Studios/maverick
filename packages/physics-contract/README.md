# Maverick physics contract v1

Since 0.10.0 the engine has exposed this validator and the three schemas through @morvillestudios/maverick/physics. This directory holds their canonical source and synthetic test data. See ADR-0040.

## Read an asset

```js
import { openPhysics } from '@morvillestudios/maverick/physics'

const candidate = await openPhysics(manifest, binding, path => packageFiles.get(path), 'combat')
```

Supply trusted package metadata with optional `physics` matching [reference.schema.json](reference.schema.json). The resolver supplies a Uint8Array from the same package, using the validated relative path as an exact key. The caller enforces package isolation, file size and load cancellation. Keep the SHA-256 digest over the exact shipped UTF-8 bytes, including line endings. Use Web Crypto in a secure browser context or Node 20.19+ or 22.12+. Absent physics resolves to null without reading files. A present invalid reference fails. Resolver errors propagate.

Build [binding](binding.schema.json) from the host's pinned asset revision, clip metadata, world filters and available features. Change bindingId when the topology, rig, equipment, sprite or clip bindings change. ID uniqueness is local to each collection. Group bits are distinct indices from 0 through 31. The result includes unsigned group and accepted masks by shape. Applications still need to test both directions.

Use `validatePhysics(parsed, binding, profileId)` for already authenticated, JSON-parsed [descriptors](physics.schema.json). All three schemas use JSON Schema 2020-12. The ESM reader checks their closed structural rules and semantic constraints. Pass plain JSON data. No evaluation, I/O or asset mutation occurs during validation. Every profile must have valid references. Capability and tier checks apply to the selected profile. Omit the profile to use defaultProfile. A fallback ID declares a possible alternative and null prohibits fallback. The host must explicitly select and validate any permitted alternative. For an explicit check of the declared alternatives, call `resolvePhysicsProfile(parsed, binding, profileId)`. It returns the requested ID, a list of rejected profiles and reasons in `fallbacks`, and the validated `snapshot`. Only missing tier or capability checks can follow a declared link. The host still chooses whether to activate the result. Keep the previous snapshot if validation fails. PhysicsError reports assetId, profile, shapeId and field, using a dash when context is unavailable. Successful snapshots and nested data are frozen. Commit only after all host checks pass at a tick boundary.

## Authoring conventions

- [Sprite](fixtures/sprite.physics.json) uses right/down logical pixels, radians, rectangle corner offsets and circle centre offsets. A physical body, mass or joint requires positive pixelsPerMetre.
- [Rig](fixtures/rig.physics.json) uses right-handed metres, Y up, Z forward and unit xyzw rotations. Boxes use half-extents and capsules use unit axes and total height including caps. Unit vector tolerance is 0.00001. Bake nonuniform scale into a refit before validation.
- Body mass is positive in kg. Friction is nonnegative and restitution is in [0,1]. Hinge pivots use local coordinates. The 2D axis is perpendicular to the plane. Lower and upper limits are ordered radians. Angular stiffness and damping are nonnegative in N m/rad and N m s/rad respectively.
- Timebase is positive rational samples per second. Compare the exact numerator and denominator with the bound clip. Frame numbers are zero-based. Enable intervals include start and exclude end. Keys are strictly increasing and carry a complete local pose. Markers suggest contacts. Game rules own activation and damage.
- Profiles list active shapes, constraints and one authority per channel. A shape has at most one active channel owner. Budgets are positive iteration and substep counts. The host must enforce its own work limits before activation. Unknown properties and unsupported versions fail closed.

## Verify and migrate

Install the repository development dependencies with `npm ci` at the root for the TypeScript consumer check. Run `npm test` and `npm run test:consumer` here. The second command packs the private package, installs the archive offline into an isolated project and validates both fixtures through normal exports. Run npm run verify:npm at the repository root to verify the public package with both runtime adapters. Leave legacy assets unchanged. Incompatible evolution requires a new descriptor version, explicit migration and fixtures verified by both consumers.
