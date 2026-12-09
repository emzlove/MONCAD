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
- Added geometry-recognition checks to the Playwright browser smoke test; **10/10 recognition tests passed**.
- Extended the Playwright smoke test to exercise the current Smart Builder generation path and verify a 10 m × 10 m envelope, 100 m² area, 2.80 m wall height, 0.15 m wall thickness, four connected 10 m wall segments, and 16 associative wall-chain/overall dimension objects. All assertions passed.
- Latest browser run passed **96/96 geometry regression checks**, **10/10 geometry-recognition checks**, and real-canvas Playwright interactions for OFFSET, FILLET and CHAMFER, including undo/redo and dimension behavior; welcome/account/editor navigation also passed with no uncaught browser JavaScript errors.
- Fixed duplicate Ctrl/Cmd+Z and Ctrl/Cmd+Y listeners that previously executed history actions twice. Ctrl/Cmd+D remains supported in the single centralized shortcut handler.
- Added real mouse-click acceptance tests for OFFSET (25-unit parallel copy), FILLET (radius 20 on a crossing-line corner) and CHAMFER (20-by-20 bevel). Undo restores source geometry and dimension associations; redo reapplies the operations. Full-span dimensions whose source geometry is shortened are explicitly marked `REVIEW` rather than silently retaining an invalid measurement.
- Added `docs/GEOMETRY_DEPENDENCY_MAP.md` to document geometry script locations, dependencies, load-order risks and the next validation sequence.
- Added a browser check using the four actual Smart Builder wall objects: TRIM and EXTEND helper entry points reject each hosted wall, preserve all wall endpoints, and the four endpoint joints remain connected. The test attaches the owning-room reference expected from child-wall selection; real pointer hit-testing during an active modify command is still not validated. An exploratory midpoint hit-test returned overlapping partition/dimension objects in some cases and needs a dedicated interaction test.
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
| Room / building envelope generation | Current Smart Builder path exercised in Playwright: 10 m × 10 m envelope, 100 m² area, 2.80 m height, 0.15 m wall thickness, and four internal rooms | Basic generation acceptance test passed; room editing, resize, rotate and more complex layouts remain |
| Linked room dimensions | 16 associative wall-chain / overall dimension objects generated for the envelope; separate browser helper check confirms four base room perimeter dimensions update endpoints and labels after width/height changes and 90° rotation | Generation and base perimeter refresh helper checks passed; visual placement, full editor interaction, generated wall-chain dimension refresh, undo/redo and save/reopen remain |
| Associative line dimensions | Browser checks verify endpoint/label refresh after line length and angle edits; JOIN preserves measured sub-ranges; BREAK reattaches dimensions to retained segments and flags dimensions spanning removed geometry | Helper-level/browser smoke checks passed; real editor interaction, visual placement, room resize/rotate and save/reopen persistence remain |
| TRIM | Helper suite (96/96 overall) plus real canvas-handler test for connected-wall rejection and a successful crossing-line edit; undo/redo and an associative dimension are checked | Basic free-line real-canvas mouse path, connected-wall protection, undo/redo and retained-segment dimension association validated; helper-level parallel/collinear/endpoint-touch/no-hit and nearest multi-boundary checks added; canvas-level edge cases and arc cases remain |
| EXTEND | Helper suite (96/96 overall) plus direct invocation of the canvas pointer handler for a successful endpoint extension | Basic free-line real-canvas mouse path, connected-wall protection, undo/redo and measured-segment dimension association validated; helper-level no-hit and nearest multi-boundary checks added; canvas-level edge cases and arc cases remain |
| OFFSET | Playwright real-canvas two-click test creates a 25-unit parallel copy; source remains and its linked dimension stays associated; Ctrl+Z/Ctrl+Y restore/remove the copy correctly | Basic free-line interaction, source preservation, dimension association and history validated; wall offsets, near-wall behavior, edge cases and visual inspection remain |
| FILLET | Playwright real-canvas selection of two crossing lines creates a radius-20 tangent arc; retained line portions are checked; full-span dimensions are marked `REVIEW`; undo/redo restore/reapply geometry and dimension state | Basic 90-degree free-line interaction and history validated; acute/obtuse corners, short segments, wall junctions, dimension sub-ranges and edge cases remain |
| CHAMFER | Playwright real-canvas selection of two crossing lines creates a 20-by-20 bevel; retained line portions and bevel length are checked; full-span dimensions are marked `REVIEW`; undo/redo restore/reapply geometry and dimension state | Basic 90-degree free-line interaction and history validated; unequal distances, short segments, wall junctions, dimension sub-ranges and edge cases remain |
| JOIN | Included in the 96-case geometry regression suite; dimension sub-ranges are checked at helper/browser level | Helper and dimension-association checks passed; real canvas selection and undo/redo remain unvalidated |
| Snapping / wall topology | Smart Builder generated four connected wall segments; geometry recognition suite passed 10/10 | Basic topology generation tested; endpoint/intersection snapping and live wall-edit cases remain |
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
- [x] Generate a 10 m × 10 m building envelope in Smart Builder; verify stored 10 m × 10 m dimensions and 100 m² area.
- [x] Verify generated external wall height 2.80 m and thickness 0.15 m.
- [x] Verify four connected 10 m wall segments and 16 associative wall-chain / overall dimension objects.
- [x] Verify real TRIM and EXTEND pointer clicks identify all four generated room walls and safely reject independent edits without changing wall endpoints or connected joints.
- [x] Verify basic free-line TRIM and EXTEND through real Playwright canvas mouse clicks, including undo/redo and associative dimensions on retained/measured segments.
- [x] Verify basic free-line OFFSET, FILLET and CHAMFER through real Playwright canvas mouse clicks, including geometric results, undo/redo, and dimension preservation or explicit `REVIEW` status when a dimension spans removed geometry.
- [x] Verify line-linked dimension endpoints and labels refresh after source-line length and angle changes; verify JOIN preserves measured sub-ranges and BREAK reattaches retained-segment dimensions while flagging dimensions crossing removed geometry.
- [x] Verify the room-dimension refresh helper updates four base perimeter dimension endpoints and labels after width/height changes and 90° rotation.
- [ ] Visually inspect room and generated wall-chain dimension placement; validate full editor resize/rotate interaction, undo/redo and save/reopen persistence.
- [x] Add helper-level TRIM / EXTEND edge checks for parallel, collinear, endpoint-touch and no-hit geometry, plus nearest valid boundary selection for multi-boundary operations. These are deterministic geometry-helper checks, not yet real-canvas interaction tests.
- [ ] Validate the same edge cases through real canvas pointer interactions, including overlapping and connected-wall scenarios.
- [ ] Verify snapping and dimensions after move, resize, rotate, undo, and redo.
- [ ] Test save/reopen and import/export using known sample files.
- [ ] Verify mobile/tablet touch workflows.
- [ ] Review generated technical drawings with qualified engineering professionals before treating them as construction documents.

## Acceptance rule

A button, menu item, prototype, isolated calculation, or passing static check is not by itself proof of a working engineering feature. Record test case, expected result, actual result, and evidence before changing a feature to "validated".
