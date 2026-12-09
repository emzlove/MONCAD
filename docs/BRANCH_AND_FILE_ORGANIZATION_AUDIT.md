# MONCAD Branch and File Organization Audit

**Audit date:** 2026-12-09  
**Repository:** `emzlove/MONCAD`  
**Integration branch inspected:** `moncad-v5-development` at `e8b59e8a5f51e6e03e6854dc8354ead31a6d1dca`

## Findings

### Protected production
- `main` remains the production branch.
- No production files or deployment settings were changed during this audit.
- Do not promote development to the live root until the user explicitly approves.

### Current integration source
- `moncad-v5-development` contains the current welcome page, integrated editor, four external JavaScript modules, test scripts, and project documentation.
- The development `index.html` links to `editor.html?devTesting=1`. Keep both filenames stable until all references and deployment paths are deliberately migrated.
- The current `editor.html` is approximately 1.68 MB and contains 53 inline script blocks plus four external script references. It is not safe to split or rename it mechanically.

### Existing feature branches
The following branches already exist:
- `feature/welcome-auth`
- `feature/workspace-ui`
- `feature/smart-builder`
- `feature/geometry-engine`
- `feature/fashion-studio`
- `feature/shared-core`

At the inspected heads, these branches do not yet contain independent editor implementations. Their file trees are close to the integration baseline; the differences are mainly the Pages workflow, a shared development-structure document revision, and the absence of `docs/CODEBASE_INVENTORY.md` on the feature branches. Treat them as work areas, not completed modules. Avoid creating additional feature branches.

### Legacy branches retained as references
- `MONCAD_V4_FULL_WEBSITE_TEST`
- `moncad-editor-v2`
- `moncad-v4-compact-ribbon`

Each contains only a small six-entry repository tree with an older `editor.html`, the older `index.html`, README, and Pages workflow. Their editor snapshots are smaller than the current development editor. They may contain individual fixes worth reviewing, but none should replace the current editor wholesale. Keep them intact as historical references.

Other legacy-named refs such as `MONCAD_MASTER_TOOLBAR_FOUNDATION_V1.js`, `MONCAD_V4_DRAWING_FIX_TEST.txt`, and `MONCAD_V4_INTEGRATED_FIX_TEST.html` are branch names, not a reason to create more active work branches. Inspect their contents individually before reusing any code.

## Existing JavaScript module boundaries

The current editor references these external files:
1. `moncad-drawing-generator.js`
2. `moncad-engineering-library.js`
3. `moncad-foundation-basement.js`
4. `moncad-basement-layout.js`

Each inspected module uses an IIFE and exposes a named `window.Moncad…` API. The editor also contains many inline scripts. Preserve the current script loading order and global API names while organizing. Before extracting any inline code, trace every caller, shared global, DOM dependency, and initialization timing.

## Safe next organization sequence

1. Keep `main`, `index.html`, and `editor.html` unchanged during the audit.
2. Use the six existing feature branches for focused work; do not create more branches.
3. Compare legacy snapshots only for targeted fixes, never as wholesale replacements.
4. Inventory inline script responsibilities and dependencies before moving code.
5. Extract one cohesive module at a time, preserving public APIs and load order.
6. Run source validation, focused unit/regression tests, and browser tests after each change.
7. Merge reviewed work into `moncad-v5-development` only after validation.
8. Publish to production only after explicit user approval.

## Validation boundary

This audit confirms repository structure, branch heads, file presence, script references, and module wrappers. It does **not** certify full browser behavior, engineering correctness, or completion of TRIM/EXTEND, Smart Builder, coordinated drawing sheets, or Fashion Studio.
