# Address and table map

All CPU addresses use the canonical `$C000–$FFFF` copy of the mirrored 16 KiB PRG. Canonical file offset = CPU address − `$C000` + `0x4010`. The same contents appear at CPU `$8000–$BFFF` and file `0x0010–0x400F`. This map is a navigation index for the exact ROM SHA-256 in [README.md](README.md), not a claim that all unique PRG bytes have been classified.

## Key executable/data locations

| CPU | Canonical file | Observation |
| --- | --- | --- |
| `$C010` | `0x4020` | RESET |
| `$C070` | `0x4080` | NMI frame path |
| `$C105` | `0x4115` | Major state update dispatch |
| `$C19B` | `0x41AB` | State setup/visual dispatch |
| `$C1BC` | `0x41CC` | Nine-entry state setup pointer table |
| `$C350` | `0x4360` | Round/opponent advancement |
| `$C4E7` | `0x44F7` | Initial 32-byte palette table |
| `$C546` | `0x4556` | Controller polling |
| `$C7DD` | `0x47ED` | Active fight frame path |
| `$CB40` | `0x4B50` | 24-entry audio pointer table; entry 0 is stop sentinel path |
| `$CB70` | `0x4B80` | First adjacent encoded audio sequence |
| `$CE45` | `0x4E55` | Audio event start/stop |
| `$D132` | `0x5142` | Player action dispatch |
| `$D137` | `0x5147` | 48-entry player action pointer table |
| `$D3C1` | `0x53D1` | Builds action code from controller bits |
| `$D7C7` | `0x57D7` | 11-entry player pose pointer table |
| `$DA93` | `0x5AA3` | Two health bars |
| `$DD86` | `0x5D96` | Player damage/KO branch |
| `$DE16` | `0x5E26` | Opponent damage/KO branch |
| `$E15A` | `0x617A` | Axis overlap helper |
| `$FBD3` | `0x7BE3` | OAM template copy loop |
| `$FD2F` | `0x7D3F` | OAM template data |
| `$FD47` | `0x7D57` | OAM update table start |
| `$FF80` | `0x7F90` | 48-entry text/script pointer table, not fighter sprites |

## Player action pointer table

The 48 little-endian targets at `$D137–$D196` are binary verified. Table indices are action codes, but the visible move name and hitbox for each target still need trace/visual confirmation. `$D397` appears repeatedly as neutral/no-op target.

| Code | Target | Code | Target | Code | Target |
| --- | --- | --- | --- | --- | --- |
| `00` | `$D397` | `10` | `$D34C` | `20` | `$D373` |
| `01` | `$D307` | `11` | `$D36F` | `21` | `$D37C` |
| `02` | `$D303` | `12` | `$D366` | `22` | `$D380` |
| `03` | `$D397` | `13` | `$D397` | `23` | `$D397` |
| `04` | `$D337` | `14` | `$D355` | `24` | `$D384` |
| `05` | `$D344` | `15` | `$D362` | `25` | `$D387` |
| `06` | `$D348` | `16` | `$D35E` | `26` | `$D38A` |
| `07` | `$D397` | `17` | `$D397` | `27` | `$D397` |
| `08` | `$D1C1` | `18` | `$D1C1` | `28` | `$D1C1` |
| `09` | `$D2E2` | `19` | `$D2E2` | `29` | `$D2E2` |
| `0A` | `$D2C1` | `1A` | `$D2C1` | `2A` | `$D348` |
| `0B–0F` | `$D397` | `1B–1F` | `$D397` | `2B–2F` | `$D397` |

## Audio pointer table

These are the low-six-bit sequence indices addressed through `$CE45`. The event byte's upper two bits select pulse 1, pulse 2, triangle, or noise. Index 0 is stopped before dereference on the observed driver path.

| Index | Pointer | Index | Pointer | Index | Pointer |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | `$B9B7` | 8 | `$CBD8` | 16 | `$CDD4` |
| 1 | `$CB70` | 9 | `$CBE7` | 17 | `$CDE9` |
| 2 | `$CBA1` | 10 | `$CBEC` | 18 | `$CE03` |
| 3 | `$CBAC` | 11 | `$CBF9` | 19 | `$CE1F` |
| 4 | `$CBB6` | 12 | `$CC04` | 20 | `$CC0F` |
| 5 | `$CBB7` | 13 | `$CCA0` | 21 | `$CC34` |
| 6 | `$CBC2` | 14 | `$CD38` | 22 | `$CC59` |
| 7 | `$CBCD` | 15 | `$CDC1` | 23 | `$CE34` |

The pointer order is not physical stream order: indices 20–22 point between 12 and 13. Therefore use sorted pointer addresses to make provisional raw slices and trace the driver's control commands before declaring sequence boundaries or cue names.
