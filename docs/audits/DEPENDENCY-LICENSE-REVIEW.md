# Dependency license review

30 December 2026 update. Husky 9.1.7 is a pinned MIT development dependency for local hooks. The root lockfile audit reported zero vulnerabilities and the six-project inventory reported no missing license metadata. The runtime dependency remains Three.js 0.180.0. See [SDLC-029](SDLC.md#2026-12-30--local-gates-and-hosted-runners) for the installation and verification record.

Review date: 2026-12-20. Scope: the root, renderer, Circus, Kung Fu and 3D benchmark npm lockfiles and the root package contents. Reproduce the metadata inventory with `node tools/qa/dependency-licenses.mjs` and inspect the shipped files with `npm pack --dry-run --json`.

The former root development dependency `rollup-plugin-dts` declared LGPL-3.0. It was used only to bundle declarations during the build and was not included as a bundled dependency in the published package. It has been replaced by `dts-bundle-generator` 9.5.1 (MIT). The new declaration bundle builds and validates, and the TypeScript compiler reports the same 195 exported names as the previous bundle. Packed runtime and TypeScript consumers must continue to pass CI when this tool or the public API changes.

The current lockfile inventory reports MIT, ISC, Apache-2.0, MPL-2.0, BSD-3-Clause and 0BSD; it reports no missing license metadata and no LGPL package. License metadata is a starting point, not proof of licensing compliance or compatibility. In particular, MPL-2.0 packages remain in development dependencies; anyone redistributing their files or modifications must inspect the actual licenses and notices applicable to that distribution. Keep required copyright notices and license texts with distributed third-party material. The npm package currently declares no bundled dependencies; reassess the packed files and obligations if that changes. This technical review is not a legal opinion or approval of any particular distribution.

CI runs the inventory and advisory checks for all five lockfiles. It does not itself approve licenses, inspect every bundled file, or guarantee future license compatibility. Review changes to dependency licenses and published contents as part of dependency updates.
