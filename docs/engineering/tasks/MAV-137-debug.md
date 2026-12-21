# Code Studio and Play source debugging

Acceptance for 0.12.0. Set a breakpoint on a saved authored statement, capture locals at execution, pause after the current frame, step or resume without instrumenting production builds. Enforce IDE project identity, source allowlist and stale buffer checks. Keep update and draw breakpoints usable. Add line navigation and source-linked Play inspection. No runtime dependency or project schema changes.

Handoff for integration. The generated and Management development servers instrument a single saved authored statement using TypeScript. All four editor copies provide navigation, Play inspection, an optional DevTools stop and a link back to the source. See [the workflow](../IDE-DELIVERY.md#debug-a-line-in-play-0120).

Verification. Three tests in tools/editor/test/play-debug.test.mjs passed. A generated project using the local TypeScript and Vite dependencies served a temporary TypeScript fixture. A headless Edge page exercised the real Play breakpoint wrapper and reported the correct line with n = 3 and hp = 5. Clearing removed the transform. An in-memory Vite production build of that fixture contained no probe while armed. This checks the browser module path. Full editor navigation and repository gates are separate integration checks.
