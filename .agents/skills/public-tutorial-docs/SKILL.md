---
name: public-tutorial-docs
description: >-
  Rules for maintaining Maverick Game Engine's public HTML/CSS tutorial guides in /docs/tutorial/.
  Activates whenever adding, changing, or deprecating public engine features so tutorials
  stay complete, accurate, and beginner-to-advanced progressive.
---

# Public Tutorial Documentation Protocol

Whenever a public API, engine feature, or workflow is added, modified, or removed in `maverick`:

1. **Update `/docs/tutorial/` in the same change**:
   - Every public feature in `src/index.ts` and `docs/FEATURES.md` must have a clear explanation and runnable TypeScript snippet in `/docs/tutorial/`.
   - Place new capabilities into the matching difficulty tier (`Beginner` → `Intermediate` → `Advanced`) or add a new numbered chapter if the scope warrants it.
2. **Keep examples accurate and type-safe**:
   - Only document implemented, verified APIs (never roadmap proposals).
   - Match exact exported symbol names, parameter signatures, units (seconds vs. pixels), and import paths (`'maverick'`).
3. **Keep navigation, shared header/footer, and design consistent**:
   - `docs/tutorial/index.html` is the primary Welcome & Features landing page (hosted on Cloudflare Pages); `01-quick-start.html` through `06-...` form the wiki guide.
   - All pages must share the same `<header class="site-header">`, `<footer class="site-footer">`, and `/docs/tutorial/styles.css`.
   - Update the wiki sidebar and landing page curriculum strip across all tutorial pages if a new chapter file is added.
4. **Cross-link**:
   - Ensure `docs/tutorial/index.html` lists all chapters and `README.md` links to `docs/tutorial/index.html`.
