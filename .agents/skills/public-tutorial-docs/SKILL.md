---
name: public-tutorial-docs
description: >-
  Rules for maintaining Maverick Game Engine's public HTML/CSS tutorial guides in /docs/tutorial/.
  Activates whenever adding, changing, or deprecating public engine features so tutorials
  stay complete, accurate, and beginner-to-advanced progressive.
---

# Public Tutorial Documentation Protocol

Whenever a public API, engine feature, or workflow is added, modified, or removed in `maverick`:

1. **Update `/docs/tutorial/` in the same change (One Topic Per Chapter)**:
   - Every public feature in `src/index.ts` and `docs/FEATURES.md` must have a clear explanation, a runnable TypeScript snippet, and a live interactive `<canvas>` proof-of-concept in `/docs/tutorial/`.
   - **Never compact unrelated topics into one chapter** (e.g., do not bundle Scenes + Prefabs + JSON or Input + Collisions into one crowded page). Keep each chapter focused on one coherent topic, and add a new numbered chapter in the matching tier (`Beginner` → `Intermediate` → `Advanced`) when a new system warrants its own guide.
2. **Write for complete beginners (no assumed jargon & clean game-engine positioning)**:
   - Never assume the reader already knows game-dev terminology (`fixed-step`, `DPR scaling`, `spritesheet`, `prefab`, `serialization`, `isometric 2.5D`, `A*`, `raycast`, `bitmask`, `retained UI`, `audio bus`, `tween`, `signal`). Define every term in plain English on first use.
   - Anchor each concept with a **real-world analogy** (e.g., flipbook movie, sticker sheet, cookie cutter, theater stage set, drone camera, laser pointer, DJ mixing board).
   - Include a **"Without It vs. Why Maverick Built It"** comparison explaining what breaks or turns into spaghetti code without the feature, and why Maverick's API exists to solve that exact pain.
   - **Never boast about not using React or UI frameworks** (e.g., never write `"without needing React"` or `"skip React rerenders"`). React is not a game development framework; frame Maverick as a browser game engine for 2D, isometric 2.5D and 3D using one Three.js renderer.
3. **Include a dedicated, self-contained `<canvas>` Proof of Concept for each feature taught**:
   - Do **not** limit a page to one combined PoC when multiple features are taught. Add a separate `.demo-box` (with unique container/log IDs, `.demo-controls`, `.demo-status`) right below **each** feature section (for example, separate PoCs for Keyboard, Mouse, Gamepad with calibration wizard, and Touch).
   - Keep every PoC strictly focused on the feature being demonstrated—never leave remnant or unrelated mechanics in a demo (e.g., do not shoot lasers on Spacebar in a keyboard-movement demo).
   - Every chapter (`01-...` through `19-...`) that teaches runtime features must run real `Game` instances via `<script type="module">` importing `./maverick.esm.js`.
   - Whenever public engine code in `src/` changes, run `npm run build:circus` and `npm run check:circus-bundle` to refresh and verify the self-contained dist/browser build.
   - Keep demos 100% self-contained (procedural offscreen `<canvas>` spritesheets, synthesized WAV data-URIs)—never depend on external network URLs.
   - Respect exact Maverick runtime contracts in inline demos: use viewport methods or `game.Viewport.Canvas2DContext` for 2D drawing. The visible canvas belongs to Three.js. See docs/USAGE.md. Use `Scene.Elements` / `Scene.Id` (capitalized getters), `cam.screenToWorld({ x, y })`, `Math.floor()` on `isoToWorld()` results for tile indices (and `(pos.x, pos.y + tileHeight / 2)` for isometric tile visual centers), `ctx.save()`/`ctx.restore()` around custom `textAlign`, and register clickable `UIButton` instances directly with `this.UI.add(...)`.
   - Verify tutorial pages in a real browser (0 console/page errors, canvas rendering cleanly, interactive controls working).
4. **Keep examples accurate and type-safe**:
   - Only document implemented, verified APIs (never roadmap proposals).
   - Match exact exported symbol names, parameter signatures, units (seconds vs. pixels), and import paths from `@morvillestudios/maverick` and its documented subpaths.
5. **Keep navigation, UTF-8 encoding, and Cloudflare Pages compatibility intact**:
   - `docs/tutorial/index.html` is the primary Welcome & Features landing page (hosted on Cloudflare Pages with build output `docs/tutorial`); `01-quick-start.html` through `19-...` form the wiki guide.
   - Always save `docs/tutorial/*.html` as clean **UTF-8** (never double-encode Windows-1252 bytes / mojibake) and use relative links (`./styles.css`, `./maverick.esm.js`, `./logo.png`, `./favicon.png`, `./01-quick-start.html`).
   - All pages must promote **Maverick Game Engine™** with proper trademark, use `./favicon.png` in `<link rel="icon">`, `./logo.png` (from `public/images/logo.png`) in `<header class="site-header">`, and link to **Morville Studios** (`https://morvillestudios.com`) and the official site (`https://maverick.morvillestudios.com`) in header/footer.
   - Include full SEO metadata on every page (`<meta name="description">`, `<link rel="canonical">`, Open Graph, Twitter Card, JSON-LD structured data) and keep `docs/tutorial/sitemap.xml` and `docs/tutorial/robots.txt` up to date.
   - All pages must share the same `<header class="site-header">`, `<footer class="site-footer">`, and `./styles.css`.
   - Update the wiki sidebar, landing page curriculum strip, and `sitemap.xml` if a new chapter file is added.
6. **Cross-link**:
   - Ensure `docs/tutorial/index.html` lists all chapters and `README.md` links to `docs/tutorial/index.html`.
