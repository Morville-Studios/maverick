# ADR 0067 · Device Score

Accepted for 1.1.0 by the owner. A game can declare minimum and recommended CPU, graphics and memory grades. The player can start an optional test under Graphics. Launch remains available. Older games and settings need no migration.

Keep the format versioned and the benchmark in Maverick. Compare only like mode, backend, render dimensions, refresh target and test version. An immersive session uses both native eyes. Never translate desktop performance into a headset rating. Keep CPU, graphics and working memory independent. A single weighted average would mask one slow resource.

Report observed working sets and frame times. Never allocate until failure, guess available RAM from device names or treat missing timing data as a low grade. Scoring is local. No hardware identity, uploads or permanent device record. Publish a new scoring version if workload or threshold semantics change. Hosts can remove the menu option or game tags without changing the game.
