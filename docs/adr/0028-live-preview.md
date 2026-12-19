# ADR-0028 — Live skinned preview input

Accepted for the owner-requested [3D-3 integration](../engineering/tasks/MAV-105.md) under [ADR-0027](0027-optional-render3d.md).

Avatarium already evaluates body fits, face, cloth, secondary motion and pose. Re-encoding every edit as a GLB duplicates texture work and introduces stale asynchronous results. Running a second mixer would lose the live solver state. Accept an optional typed array skin snapshot in the private viewport. The host owns buffers, images and pose. The adapter owns GPU resources, uses supplied world and inverse bind matrices and releases replaced resources. The existing GLB loader remains the interchange test. No 2D changes or migration. Removing the optional input restores ordinary rendering.
