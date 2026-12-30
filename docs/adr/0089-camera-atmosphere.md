# 0089 · Local atmosphere and auxiliary views

Accepted by the owner on 2026-12-28 for 1.3.0. The existing camera bank owns WebGL2 depth and the actor pose. Keep both in that bank. An optional volumetric pass samples up to four world-space fields and two active spotlights, with at most 32 samples per ray. Reuse one scratch target sequentially, offer half dimensions and preserve foreground depth during reconstruction. No history across cuts. Keep the existing smoke and single-light controls available without allocating the additional target.

Bound auxiliary camera buffers and prevent screen feedback. Preserve the existing API for ordinary panels. Keep the one-pixel projection limit and existing image and timing gates. Report effective build identity and unknown timings explicitly. No external renderer, new dependency, film masks or character-specific logic. Additional GPU work and retained memory must be measured before adoption. Omit the new options to roll back.

## Offline export · accepted 29 December 2026

After the [matched trials](../benchmarks/repeat13.md) the owner approved an opt-in dedicated WebGL2 canvas and packed verification. Use the existing camera bank and linear exposure integration with four fixed spatial samples per instant, single-sample targets and bounded exact transfer caches. Keep the game, ordinary capture, WebGPU and XR paths unchanged. Dispose the dedicated view to roll back. Preserve ordinary replay failures separately. Require matched image, cost, seek and recovery evidence before recommending adoption.
