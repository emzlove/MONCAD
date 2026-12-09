# MONCAD Development Structure

## Protected release branch
- `main` is the production branch and must not receive changes until the user explicitly approves a release.
- The live GitHub Pages site remains tied to its existing deployment configuration.

## Integration branch
- `moncad-v5-development` is the integration workspace.
- Feature work is merged into this branch only after review and basic validation.
- Do not treat a feature branch as a separate website or as a complete product.

## Active feature branches
These six feature branches have been created from the `moncad-v5-development` baseline. They are starting snapshots for focused work, not separate finished products:
1. `feature/welcome-auth` — welcome animation, login, registration and session flow.
2. `feature/workspace-ui` — MONCAD branding, ribbon, toolbars, palettes and responsive workspace.
3. `feature/smart-builder` — project inputs and coordinated drawing-package generation.
4. `feature/geometry-engine` — shared 2D geometry, snapping, dimensions, TRIM, EXTEND and regression tests.
5. `feature/fashion-studio` — fashion design, technical flats and pattern-making workflows.
6. `feature/shared-core` — shared project model, units, persistence interfaces and common utilities.

Feature branches should be short-lived and merged one at a time. If two features need the same shared code, make the shared change in the integration branch first, then update the feature branch from it. Avoid parallel rewrites of `editor.html`.

## Current code observations
- `index.html` contains the current welcome/login entry experience.
- `editor.html` is currently a large, approximately 1.68 MB monolithic editor containing many interface and drawing functions. It must be refactored incrementally, not split mechanically.
- `editor.html` already loads these separate JavaScript modules:
  - `moncad-drawing-generator.js`
  - `moncad-engineering-library.js`
  - `moncad-foundation-basement.js`
  - `moncad-basement-layout.js`
- These existing modules must be reviewed for responsibilities and dependencies before moving or duplicating code.

## Welcome animation design requirement
The development baseline already contains the newer MONCAD welcome direction and must not be replaced with the older plain welcome page. Preserve and refine the existing villa-and-blueprint visual treatment:
- A modern glass-and-steel villa with pool as the cinematic background.
- Blueprint/X-ray linework that traces over the building.
- MONCAD logo reveal in the navy-and-gold identity (gold: #D6B56D).
- A clear “Welcome to MONCAD” moment, with Skip animation and reduced-motion support.
- Then transition into sign-in/registration.
- Validate on desktop and touch-sized screens; avoid blocking account access if animation assets fail.

The animation is part of the welcome/auth feature acceptance criteria. Do not publish the older welcome design as the new development preview.

## Intended modular layout
The following is a target structure, not a claim that all files already exist:

```text
/
  index.html
  editor.html
  assets/
    css/
      moncad-theme.css
      workspace.css
    js/
      app/
        bootstrap.js
        navigation.js
      auth/
        authentication.js
      workspace/
        ribbon.js
        toolbars.js
        panels.js
      architecture/
        smart-builder.js
        drawing-generator.js
        engineering-library.js
        foundation-basement.js
        basement-layout.js
      geometry/
        geometry-core.js
        dimensions.js
        snapping.js
        trim-extend.js
        geometry-tests.js
      fashion/
        fashion-studio.js
      shared/
        project-model.js
        units.js
        storage-adapter.js
```

## Integration and release rules
1. Inspect existing behavior and dependencies before extracting code.
2. Give each module one clear responsibility and a documented public interface.
3. Keep one shared project model and one shared geometry core; do not create competing copies.
4. Load modules in a deliberate order and verify that required globals/APIs exist before use.
5. Run syntax checks and focused regression tests after each extraction.
6. Test the actual editor in a browser before describing a feature as UI-verified.
7. Merge reviewed feature branches into `moncad-v5-development`.
8. Publish from development to `main` only after explicit user approval.

## Preview deployment
GitHub Pages keeps the production root sourced from `main`. Each `feature/*` branch publishes to `/previews/<branch-name-with-slashes-replaced-by-hyphens>/`. The same Pages workflow must exist on each feature branch so a push to that branch triggers a deployment that packages the production root plus all current feature previews. Preview deployment success does not certify browser behavior.

## Validation status
This document records the planned architecture and the initial source inspection. It does not certify that the editor has been browser-tested or that every listed module has been implemented.
