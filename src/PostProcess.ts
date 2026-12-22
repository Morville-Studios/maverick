/** Post-processing effect settings for `WebGL2Renderer` and `GameViewport.setPostProcess`. */
export interface PostProcessConfig {
  /** Vignette edge darkening intensity in `0..1` (default `0`). */
  vignette?: number;
  /** Additive bloom/glow boost in `0..1` (default `0`). */
  glow?: number;
  /** Optional screen-space CSS hex color tint (e.g. `'#ffeedd'`). */
  tint?: string;
}

export function resolvePostProcess(config: PostProcessConfig = {}): Required<PostProcessConfig> {
  return {
    vignette: Math.min(1, Math.max(0, config.vignette ?? 0)),
    glow: Math.min(1, Math.max(0, config.glow ?? 0)),
    tint: config.tint ?? '#ffffff',
  };
}
