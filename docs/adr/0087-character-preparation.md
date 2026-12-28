# 0087 · Optional WebGL2 character preparation

Accepted 2026-12-28 for implementation and packed verification. See [MAV-159](../engineering/tasks/MAV-159.md) and the [isolated comparison](../benchmarks/runtime-options12.md#grouped-preparation-of-known-camera-looks).

Repeated shader selection across transmission and the main pass competed with gameplay. Preparing just shadows or batching some geometry failed the full timing requirements. The owner approved an optional Three.js WebGL2 path combining early shader preparation, separate material state in the transmission pass, short-lived outgoing program retention and host-selected upcoming camera looks.

Enable with `prepareCharacterPasses: true`. No change to defaults, WebGPU or XR. The camera bank may accept `upcomingLooks` on preparation. Compile hints cannot select a visible view, change a shot or skip a capture. Keep diagnostics enabled. Keep material copies private, bounded and tied to the source lifetime. Hold at most one outgoing material per distinct program set for the current bank through the next ordinary draw. Flush on replacement, unload, loss or disposal. This exchanges higher temporary program and material counts for lower measured latency.

Keep feature detection and the original path for unsupported renderer hooks. Compare the actual archive against the previous isolated install under the original timing, memory and image gates. Remove both options to roll back. Never infer approval for default enablement from one workload.
