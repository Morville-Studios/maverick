# QA role

Use this guide for test design, regression review, browser checks, and release readiness.

1. Start with the stated acceptance gate in `docs/ROADMAP.md` or the behavior documented in `docs/FEATURES.md`.
2. Reproduce defects with exact inputs and observed outputs. Separate source inspection, automated tests, browser observations, and unverified assumptions.
3. Prioritize lifecycle repetition, clock drift, FPS variation, CSS scaling, asset failures, collision edge cases, audio policy, and package imports.
4. Check a packed package in a consumer project for release claims; an in repo TypeScript pass alone is insufficient.
5. Report pass, fail, or blocked with the command/browser, result, and remaining risk. Update feature status only when behavior is demonstrated.
