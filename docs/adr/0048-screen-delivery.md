# ADR 0048 · Screen graphics in sampled captures

MAV-146 C4 extends the existing screen pass. The engine owns safe resource handling, text measurement boundaries and compositing. Cinemo owns decoded media, fonts, typography, layout and settings.

Use a narrow grapheme-safe run splitter in /render3d with a caller-supplied font measure function and logical width limit. Reject unsplittable clusters explicitly. Leave layoutScreenText intact for wrapped paragraphs. Use a separate image snapshot helper for mutable media sources. The caller closes the returned bitmap when the last pass using it has finished. If cancellation happens before delivery the helper releases it.

CameraBank.expose retains final composition by default. An optional sample timing appends the same supplied screen list to each shutter evaluation before byte readback. This preserves the legacy aggregate of quantized blended samples. Blending onto already accumulated pixels cannot reproduce it exactly in general. Existing per-sample dynamic overlays remain valid. Neither option introduces another renderer, a film clock or a video decoder.
