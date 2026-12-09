# MONCAD Repository Organization (V5)

## Source of truth

- Active development baseline: `moncad-v5-development`
- Production branch: `main` (do not update until a production promotion is explicitly approved)
- Older V4 branches are historical references only. They are not merge targets because they diverge substantially from V5.

## Current repository layout (verified)

```text
/
├── index.html
├── editor.html
├── moncad-drawing-generator.js
├── moncad-engineering-library.js
├── moncad-foundation-basement.js
├── moncad-basement-layout.js
├── assets/
├── docs/
├── scripts/
└── tests/
```

The editor is still a large HTML application with many inline script blocks. Four JavaScript modules are already loaded at the end of the editor document. Do not move or rename these files until their import paths and global dependencies are mapped.

## Target organization

This is the intended destination, not a statement that all folders/modules already exist:

```text
/
├── index.html
├── editor.html
├── assets/
│   ├── css/
│   ├── images/
│   └── icons/
├── js/
│   ├── core/          # app startup, state, units, persistence contracts
│   ├── geometry/      # vectors, intersections, trim/extend, snapping
│   ├── architecture/  # rooms, walls, building objects, drawing sheets
│   ├── fashion/       # garments, measurement models, patterns, grading
│   └── shared/        # reusable UI and utilities
├── tests/
└── docs/
```

## Safe migration rules

1. Keep `moncad-v5-development` as the working baseline.
2. Keep `main` unchanged until an explicit release decision.
3. Do not delete or overwrite historical branches during organization.
4. Move one coherent module at a time; preserve behavior and public function names while extracting.
5. Before moving a script, record its globals, DOM dependencies, load order, and files it imports.
6. Keep script loading order explicit. Do not add `async` to dependent scripts.
7. After each extraction, run source validation and the relevant browser/geometry tests.
8. A passing static test is not proof of engineering correctness; validate tools in the actual editor workflow.
9. Do not claim a feature complete until its acceptance tests pass and the result is recorded here.

## Existing external scripts (verified in editor.html)

- `moncad-drawing-generator.js`
- `moncad-engineering-library.js`
- `moncad-foundation-basement.js`
- `moncad-basement-layout.js`

These should be migrated into the target folders only after dependency and path checks. Update every reference atomically when a move is made.
