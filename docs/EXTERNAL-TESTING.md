# Maverick 0.12.0 external acceptance

Editor, accessibility, physical device and production workload checks are now [required for 0.12.0](RELEASE-012-QA.md).

The following checks require another product, hardware or an operator. Record the exact build, environment, fixture, expected and actual behavior, timings and failures when each is run. Local tests do not establish these results.

| Owner or environment | Outstanding evidence |
| --- | --- |
| Avatarium | Open a clean host with the same package, compare live and reimported GLB poses and materials, exercise prefitted wardrobe changes and editor mode switches, verify rollback. |
| Cinemo | Load the same take in the real editor, compare synchronized views, overrides, skip, resumed capture and audio alignment. |
| Platform owners | Steam installation and launch, real Unity and Unreal import round trips, and any separate Ekonomiya adoption. |

Use [local task evidence](engineering/tasks/MAV-137.md) to distinguish tested engine behavior from external acceptance.
