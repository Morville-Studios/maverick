---
name: public-tutorial-docs
description: >-
  Rules for maintaining Game Reactor's public HTML/CSS tutorial guides in /docs/tutorial/.
  Activates whenever adding, changing, or deprecating public engine features so tutorials
  stay complete, accurate, and beginner-to-advanced progressive.
---

# Public Tutorial Documentation Protocol

Whenever a public API, engine feature, or workflow is added, modified, or removed in `game-reactor`:

1. **Update `/docs/tutorial/` in the same change**:
   - Every public feature in `src/index.ts` and `docs/FEATURES.md` must have a clear explanation and runnable TypeScript snippet in `/docs/tutorial/`.
   - Place new capabilities into the matching difficulty tier (`Beginner` → `Intermediate` → `Advanced`) or add a new numbered chapter if the scope warrants it.
2. **Keep examples accurate and type-safe**:
   - Only document implemented, verified APIs (never roadmap proposals).
   - Match exact exported symbol names, parameter signatures, units (seconds vs. pixels), and import paths (`'game-reactor'`).
3. **Keep navigation and design consistent**:
   - Use `/docs/tutorial/styles.css` and the standard sidebar/topbar/prev-next layout.
   - Update the sidebar navigation across all tutorial pages if a new chapter file is added.
4. **Cross-link**:
   - Ensure `docs/tutorial/index.html` lists all chapters and `README.md` links to `docs/tutorial/index.html`.
