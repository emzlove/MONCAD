# MONCAD Codebase Inventory

**Inspection baseline:** `moncad-v5-development` at `0f8b7e6c697f448b2cbb24263313d54da71c2ca0`

This inventory records the existing implementation before any code extraction. It is intended to prevent loss or duplication during organization.

## Current source of truth

- `index.html` — current MONCAD welcome and account-entry page (about 439 KB).
- `editor.html` — current integrated editor (about 1.68 MB). Keep this filename because the welcome page links to `editor.html?devTesting=1`.
- `moncad-drawing-generator.js`
- `moncad-engineering-library.js`
- `moncad-foundation-basement.js`
- `moncad-basement-layout.js`
- `assets/moncad-emblem.b64`
- `assets/moncad-official-emblem.webp.b64`
- `docs/MONCAD-TOOLBAR-INVENTORY.md`
- `MONCAD_MASTER_ROADMAP.md`
- `MONCAD_INTELLIGENT_FLOOR_PLAN_ROADMAP.md`

## Existing implementation signals in editor.html

Source inspection found existing code for:
- Architecture and Fashion Studio references.
- Smart Builder references and a shared `window.moncadProjectModel`.
- TRIM and EXTEND tool logic.
- `moncadRunGeometryTests()` and a Run Geometry Tests UI entry.
- Ribbon construction and workspace tool dock references.
- Four external JavaScript modules listed above.

These are source-code findings, **not proof that each feature works correctly in the browser**. TRIM/EXTEND, room topology, dimensions, snapping, project generation, and Fashion Studio still need focused functional tests.

## Welcome page preservation checks

The current development `index.html` contains:
- Villa and blueprint/animation-related content.
- Skip-animation behavior.
- Reduced-motion handling.
- An editor launch link targeting `editor.html?devTesting=1`.

Preserve this page and its visual direction. Do not replace it with the older plain landing page.

## Legacy test branches reviewed

The following branches contain older editor snapshots and should be treated as historical references, not automatically merged over the current editor:

- `MONCAD_MASTER_TOOLBAR_FOUNDATION_V1.js` — small standalone toolbar foundation file.
- `MONCAD_V4_DRAWING_FIX_TEST.txt` — older editor snapshot.
- `MONCAD_V4_FULL_WEBSITE_TEST` — older editor snapshot.
- `MONCAD_V4_INTEGRATED_FIX_TEST.html` — older integrated test pages and editor snapshot.
- `moncad-editor-v2` — older editor snapshot.
- `moncad-v4-compact-ribbon` — older editor snapshot.

The current development editor is larger and contains additional Smart Builder, project-model, and geometry-test references that were not detected in the sampled older snapshots. Any useful fixes from legacy branches must be compared function-by-function and ported selectively, never by replacing the current `editor.html` wholesale.

## Feature-branch organization

The six existing `feature/*` branches are currently close to the development baseline. Comparison showed that their only file-level difference from the baseline is the Pages workflow; their editor code has not yet been independently reorganized. Keep them as work areas, but do not assume their code is already modularized.

Recommended responsibility boundaries:

1. `feature/welcome-auth` — `index.html`, account-entry flow and welcome animation.
2. `feature/workspace-ui` — editor workspace layout and navigation; avoid another cosmetic redesign unless a usability defect blocks testing.
3. `feature/smart-builder` — project inputs and coordinated drawing-package generation.
4. `feature/geometry-engine` — geometry core, snapping, dimensions, TRIM/EXTEND and regression tests.
5. `feature/fashion-studio` — fashion design and pattern-making workflows.
6. `feature/shared-core` — shared project model, units, persistence contracts and common utilities.

## Safe organization rules

- Keep `main` protected as production; do not publish without explicit approval.
- Keep `index.html` and `editor.html` names stable while links depend on them.
- Do not copy an older complete editor over the current editor.
- Extract one cohesive function/module at a time after tracing dependencies and global references.
- Keep a single source of truth for shared project data and geometry.
- Validate script paths, syntax, and focused behavior after each extraction.
- Merge completed feature work back into `moncad-v5-development` only after review.
- Browser-level testing is still required before describing the website as fully tested.

## Current status

The existing codebase is present in the integration branch. The immediate task is careful modularization and validation—not rebuilding or transferring an older website into a new shell.
