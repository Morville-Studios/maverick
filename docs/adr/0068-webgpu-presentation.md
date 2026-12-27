# 0068 · Align multisample coverage across browser backends

Approved for 1.1.0. A thin diagonal in a 320 × 240 framebuffer exposed 196 different edge pixels between WebGL2 and WebGPU. Mirroring one sample grid reduced the mismatch to zero. The same issue affected moving eyelashes and eyelids.

Use the existing Three.js world presentation hook. Reflect the WebGPU world projection horizontally and restore display order before drawing the HUD. Preserve face winding and the sign of derivative-based tangent frames. Keep authored tangents, shadow maps, offscreen screens, WebGL2 and XR unchanged. The pass costs one full-size color copy and one fullscreen triangle. Measure device cost separately. Keep the integration with the pinned Three.js pipeline isolated and test it on upgrades. An unsupported backend must use normal graphics negotiation.

Verify with the asymmetric edge and eye fixtures, including real backend identification and the original error thresholds. Reverting the presentation change must reopen AV11-03. No model or reference changes are required.
