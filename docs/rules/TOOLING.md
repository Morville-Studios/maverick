# Tooling and release role

Use this guide for dependencies, package metadata, build, CI, examples, and publication preparation.

1. Establish a clean install, typecheck, engine build, browser bundle check, and packed consumer import before upgrading dependencies or changing export paths.
2. Ensure ESM, CommonJS if retained, type declarations, and documented import paths agree. Run the [packed consumer checks](../engineering/npm-release.md) against all public paths and test rendering in a browser.
3. Pin or declare supported Node and browser ranges, run the same quality gates locally and in CI, and follow the [bundle rules](COMMON_RULES.md) for tracked browser assets.
4. For releases, provide a changelog, semver rationale, migration notes, and package contents check. Publishing requires the owner's explicit direction.
