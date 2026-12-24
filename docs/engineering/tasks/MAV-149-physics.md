# MAV-149 · AC13 continuous collision and moving platforms

Scope per [SPEC-017](../../SPEC-017.md#expanded-0170-requirements). Existing CharacterPhysics3D and PhysicsWorld3D share contact projection, inertia, impulse and joint constraints. Keep their common implementation. Extend the opt-in continuous path in the latter for rotating convex shapes, fast boxes and repeated impacts. Preserve former discrete semantics and the 2D pixel API. No runtime dependencies. Maintain metres, seconds, kilograms, Y-up and xyzw quaternions. Exact touching counts for a sweep, impulses require closing contact.

## Bounds declared before trials

Use 120 Hz, 12 iterations and the locked development Rapier reference from [the previous run](../../benchmarks/physics-017.md). Compare each solver against the target and each other using these absolute bounds.

- A sliding box with equal ground and box friction 0.5 should lose a horizontal speed of 2 m/s over 0.408 m to within 0.06 m. Require final speed below 0.025 m/s.
- A slowly translating floor should carry a box at 0.5 m/s within 0.04 m/s after 1 s, within 0.05 m of the corresponding no-slip position, then stop without residual speed above 0.025 m/s.
- A six-box tower after 10 s should remain within 0.03 m of nominal heights, with residual speed below 0.025 m/s.
- Check three rope-connected masses under repeated loads with no link more than 0.03 m above its limit. A hinged door must stay within 0.015 m of nominal radius. Test angular stops separately to 0.02 rad.
- Fast box versus fixed wall within 0.01 m at rest after crossing several box widths per tick. Compare spinning box first contact against the geometric target within 0.00001 rad. Analytically check multiple elastic rebounds in the same tick to 0.00001 m and m/s. Require exact same-machine fixed-step replay across main thread and a worker.
- Any miss is recorded and fixed before sign-off. Report the device, fixture, aggregation, precision and unsupported modes. No blanket parity claims.

Implementation and tests are isolated under .artifacts/ac13. Merge requires the full engine checks and packed public consumer verification by the integrating role.

## Verification and handover

The renderer workspace build and all 280 tests passed in isolation, including 20 physics reference cases and 12 continuous world cases. See [numeric results, fixture changes, reference divergence and limits](../../benchmarks/continuous-017.md). Integration owns the full package build and clean consumer check. No new dependency or downstream edit.
