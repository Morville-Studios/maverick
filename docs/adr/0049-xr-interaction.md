# ADR 0049 · XR interaction and throwable objects

For MAV-146 sections 1 and 2, retain one Three.js viewport and one host frame clock. The XR package owns presentation, focus picking, hand and grip tracking and input transitions. Reuse cinematic cel and anime rendering for both eyes. Keep the requested quality distinct from actual scale and AA. Make resource changes between frames, preserve an explicit compatibility path and record failed requests.

Keep legacy input callbacks. Add optional grab, release, cancel and menu callbacks so an application can distinguish grip from selection. Tracking loss cancels motion. Never treat an absent hand pose as a click.

Expose ThrowableSphere3D from /production. Use the existing oriented shape contacts and fixed steps in metres and seconds for pickup, throws, bounce, friction and rest. The demo supplies obstacles and hand targets and owns scoring, hoop dimensions, the board, inhabitants and effects. Picking follows visible scene geometry and identifies posed actors. No external library, new renderer or new asset pack is needed.
