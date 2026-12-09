# MONCAD Engineering Status Ledger

Last audited: 2026-12-09
Working baseline: `moncad-v5-development`

This ledger separates code presence from verified behavior. "Present" means code or a UI entry was found; it does not mean the feature is production-ready.

## Recent organization work (2026-12-09)

- Extracted the welcome-screen timeout fallback to `js/shared/welcome-fallback.js`.
- Extracted the official emblem loader to `js/shared/official-emblem-loader.js`.
- Extracted tool dock placement to `js/shared/tool-dock-host.js`.
- Extracted the project material price library to `js/architecture/price-library.js`; it stores local user-entered overrides and is not a verified market-price feed.
- Extracted non-destructive imported-linework recognition to `js/geometry/recognition.js`; it detects candidate connectivity, gaps, closed chains, intersections, and parallel pairs for review.
- Added the geometry-recognition test suite to the Playwright browser smoke test. Source validation passed; the updated browser run was still in progress when this record was written.
- Kept each extracted script reference at their original positions in `editor.html` to preserve execution order.
- GitHub source-validation workflow passed after each extraction, including the price-library extraction.
- Playwright browser smoke test passed for welcome screen, account tabs, and editor launch after the price-library extraction. This smoke test does not exercise the price-library form or its save/export behavior. This does not validate drawing commands or engineering geometry.
- Removed a duplicate validation workflow; the existing repository validator already checks HTML script references and JavaScript syntax.

## Application foundation

| Area | Current evidence | Status |
|---|---|---|
| Welcome experience | V5 `index.html` contains the newer welcome experience and animation | Present; browser review still required |
| Login / registration flow | Welcome-auth branch has an automated smoke test covering account tabs and editor launch | Smoke-tested on that branch; real authentication/security not established |
| Main editor | V5 `editor.html` exists; two shared scripts extracted and four legacy JS modules remain external | Present; broad end-to-end validation required |
| Responsive / touch support | Workspace work exists | Needs device and touch testing |
| Save / open / persistence | Requirements and code paths exist | Needs data-integrity and reload testing |
| AutoCAD/DXF/PDF workflows | Import/export-related code and UI paths exist | Each format needs fixture-based validation |

## Architecture and geometry

| Feature | Current evidence | Status |
|---|---|---|
| Room generation from dimensions | `createRoomFromInputs` exists | Needs exact-dimension acceptance tests |
| Linked room dimensions | Dimension creation/refresh logic exists | Needs edit/resize regression tests |
| TRIM | Geometry routines and regression test entry point exist | Not yet accepted; test isolated and live drawing cases |
| EXTEND | Geometry routines and regression test entry point exist | Not yet accepted; test isolated and live drawing cases |
| OFFSET / FILLET / CHAMFER / JOIN | Included in geometry test coverage | Needs results reviewed and live interaction tests |
| Snapping / wall topology | Related logic exists | Needs endpoint, intersection, and connected-wall tests |
| Coordinated floor/foundation/roof/elevation sheets | Roadmap and partial builder logic exist | Not complete |
| Electrical and plumbing plan generation | Product requirements defined | Not complete |
| Quantity survey / waste allowance | Requirements defined | Not complete; calculation rules and validation required |
| Structural design outputs | Some library/foundation work exists | Not engineer-validated; never imply code compliance |

## Fashion Studio

| Feature | Status |
|---|---|
| Design/collection illustration and technical flats | Requirements defined; implementation needs audit |
| Measurement-driven patterns and seam/cut allowances | Not validated |
| XS–XXL grading | Not validated |
| Connected 2D-to-3D garment workflow | Not validated |
| Version history, authorship evidence, watermark and download controls | Requirements defined; not validated |

## Required validation before release

- [ ] Confirm welcome page and editor navigation in supported browsers.
- [ ] Test registration, login, logout, session expiry, and protected routes against a real secure backend.
- [ ] Create a 10 m × 10 m room; verify displayed and stored dimensions.
- [ ] Verify wall height 2.80 m and thickness 0.15 m in project units.
- [ ] Test TRIM and EXTEND on crossing, endpoint-touching, parallel, overlapping, and connected-wall cases.
- [ ] Verify snapping and dimensions after move, resize, rotate, undo, and redo.
- [ ] Test save/reopen and import/export using known sample files.
- [ ] Verify mobile/tablet touch workflows.
- [ ] Review generated technical drawings with qualified engineering professionals before treating them as construction documents.

## Acceptance rule

A button, menu item, prototype, isolated calculation, or passing static check is not by itself proof of a working engineering feature. Record test case, expected result, actual result, and evidence before changing a feature to "validated".
