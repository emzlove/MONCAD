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
├── js/
│   └── shared/
│       ├── welcome-fallback.js
│       └── official-emblem-loader.js
├── docs/
├── scripts/
└── tests/
```

The editor is still a large HTML application with many inline script blocks. Four legacy JavaScript modules are loaded at the end of the editor document. Two small self-contained inline scripts have now been extracted to `js/shared/` and remain loaded at their original positions in the document.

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

Shared modules extracted without changing their original execution positions:

- `js/shared/welcome-fallback.js`
- `js/shared/official-emblem-loader.js`
- `js/shared/tool-dock-host.js`

Architecture module extracted at its original script position:

- `js/architecture/price-library.js`
- `js/geometry/recognition.js`

The geometry recognition module is non-destructive and depends on the editor's global `elements` array plus the previously initialized floor-plan import panel. Its script tag remains at the original position after the DXF import logic. Recognition hints are not confirmed architectural objects.

The price library currently stores user-entered country/currency-specific overrides in browser local storage. Its “standard reference price” column is not populated with verified market data; do not present it as a live supplier-price feed.

Four legacy scripts remain at the repository root and are loaded in this order:

- `moncad-drawing-generator.js`
- `moncad-engineering-library.js`
- `moncad-foundation-basement.js`
- `moncad-basement-layout.js`

Do not relocate the legacy modules until their globals, DOM dependencies, and load-order requirements are mapped. Update every reference atomically when a move is made.
