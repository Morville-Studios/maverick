# 0088 · Managed immersive VR

The owner requested shared session management and recovery for Signal Run and Town Square. Keep the existing low-level WebGL2 headset and input APIs. Add an optional manager in the same XR entry. It owns one request per canvas, reference space, frame scheduling, focus, deadlines and return to the host. The host supplies the headset, scene, controls, settings and desktop suspend and resume behavior. No renderer or dependency change.

Count a complete stereo draw as progress. Continue drawing behind overlays with controls disabled. Allow a previously drawing session to be hidden without timing out. Bound initial setup and missing stereo frames separately. Invalidate stale async callbacks before cleanup. Keep browser permission prompts under user control. Successful draws cannot prove compositor visibility.

Use existing low-level functions directly for specialized measurement sessions. Roll back games individually by restoring their previous adapters. No asset conversion.
