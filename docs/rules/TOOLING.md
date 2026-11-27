# Tooling and release role

Use this guide for dependencies, package metadata, build, CI, examples, and publication preparation.

1. Establish a clean install, typecheck, Rollup build, Storybook build, and packed consumer import before upgrading dependencies or changing export paths.
2. Ensure ESM, CommonJS if retained, type declarations, and documented import paths agree. Verify both browser bundling and the chosen server rendering contract.
3. Pin or declare supported Node and browser ranges, run the same quality gates locally and in CI, and keep generated outputs ignored.
4. For releases, provide a changelog, semver rationale, migration notes, and package contents check. Publishing requires the owner's explicit direction.
