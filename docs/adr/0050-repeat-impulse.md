# ADR 0050 · Impulses during a fall

MAV-146 A6 requires repeated moving impacts. The existing impact method releases control, takes initial velocities and rejects a second release. Keep that contract. Add CharacterPhysics3D.applyImpulse to add world impulses to current body motion during a live fall only. Reuse the same distribution and torque calculation. It must preserve the root, clock, other velocities and existing animation ownership. Invalid input must fail before mutating any body. Baked channels remain read-only.
