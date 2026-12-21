# ADR-0041 – One Three.js renderer and one npm package

Owner directed after 0.10.0. Supersedes separate renderer distribution, prerelease tags and the Canvas default. Use one Three.js viewport for 2D commands, isometric projections and 3D scenes. One game surface owns one WebGL2 context. Canvas is still useful for text measurements, textures, explicit compatibility and editor tools. Never silently change a browser game to another renderer. Keep host-owned views available.

Ship @morvillestudios/maverick with /render3d, /production, /cinematic, /xr and /physics. The renderer source stays in a private build directory. Root build and install require no sibling repository. Keep earlier registry releases intact. The owner triggers publication by pushing master.
