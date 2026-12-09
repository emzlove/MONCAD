# MONCAD Geometry Dependency Map

**Branch:** `moncad-v5-development`  
**Purpose:** Record the current geometry-related script boundaries and dependencies before changing CAD operations.  
**Status:** Inspection map; not a claim of engineering certification.

## Current script locations

| Editor script index | Current location / identity | Responsibility |
|---|---|---|
| 0 | First large inline script | Canvas state, world/view transforms, snapping, drawing primitives, rendering and viewport behavior. |
| 1 | Second large inline script | Pointer/selection behavior, hit testing, room creation, room-wall topology, wall selection and constrained wall dragging. |
| 3 | Dimension module (inline) | Room perimeter dimensions, dimension association and refresh after geometry changes. |
| 8 | Advanced tools module (inline) | TRIM, EXTEND, OFFSET, FILLET, CHAMFER, JOIN, BREAK, STRETCH, LENGTHEN and the geometry regression suite. |
| 31 | `moncad-straight-segment-transform-v1` | Overrides MOVE/ROTATE/SCALE/MIRROR for straight segments and refreshes linked dimensions. |
| 32 | `moncad-polygon-vertex-transform-v1` | Vertex-based polygon transforms and dimension refresh. |
| 36 | `moncad-geometry-recognition-v1` | Non-destructive analysis of imported linework; now extracted to `js/geometry/recognition.js`. |
| 44 | `moncad-transformed-dimension-association-v1` | Re-associates dimensions when STRETCH replaces a source segment. |
| 53 | `moncad-parametric-edit-v1` | Room parametric editing; refreshes wall topology and room dimensions after edits. |

Script indices are the current order in `editor.html`, not permanent identifiers. The original inline script positions are important because several blocks wrap or override functions declared earlier.

## Geometry operation flow

1. The canvas and selection layer convert pointer input into drawing/world coordinates and identify the selected target and boundary objects.
2. The advanced-tools layer dispatches the selected operation and obtains geometric results from its helper functions.
3. On a successful operation, the editor replaces or updates drawing objects, records project history, refreshes dimensions/room state as applicable, then redraws and updates the inspector/status.
4. The regression suite in the advanced-tools block tests helper calculations using isolated sample objects. The Playwright smoke test opens the actual editor and invokes that suite.

## Important helpers and behavior observed

- `moncadGetEditableSegment` accepts straight `line` or `wall` objects. It reads `x/y` and either `x2/y2` or `width/height`; it rejects invalid and zero-length geometry.
- `moncadFiniteSegmentIntersection` requires a finite intersection between both segments. Parallel and collinear cases are rejected.
- `moncadInfiniteLineFiniteSegmentIntersection` extends the target's infinite path but still requires the boundary hit to lie on the finite boundary segment.
- `moncadApplyLineBoundaryOperation` implements single-boundary TRIM and EXTEND. TRIM keeps the clicked-away side. EXTEND changes the nearer endpoint only when the boundary is beyond that endpoint.
- `moncadApplyLineBoundaryOperations` chooses the nearest eligible boundary from a set and includes arc intersection handling.
- `moncadCreateParallelOffset`, `moncadCreateLineFillet`, and `moncadCreateLineChamfer` are in the same advanced-tools block.
- Room-owned walls are protected from direct TRIM/EXTEND when the selected wall carries its `parentRoom` reference. The canvas hit-test path attaches that reference to a room wall before it is returned as the selected hit.
- `ensureRoomWallTopology` creates four child wall segments with stable IDs, `roomId`, side and joint IDs, local endpoints (`x1/y1/x2/y2`), wall height and thickness. It also refreshes hosted openings.
- The original `createRoomFromInputs` path converts wall thickness entered in centimetres to metres, creates a room, generates wall topology and adds four room dimensions. However, the later workflow-modal and Smart Builder scripts move the creation section into a modal and replace its contents with the Smart Builder interface. The current user-facing generation path is `#sbGenerate` / `generate()`, not the original simple form. Automated integration tests must exercise that current path.
- The Smart Builder creates a building-envelope room (`moncadGeneratedShell`), generates its topology and four dimensions, then creates configured internal room objects and their dimensions/openings.
- The active room-dimension implementation is overridden by the later four-side wall convention module. It creates 16 linked dimensions per room: on each of four sides, wall-thickness / clear-span / wall-thickness chain dimensions plus one overall outside dimension. For a 10 m clear room with 0.15 m walls, the outside dimension should be 10.30 m. `refreshRoomDimensionsForSource` and related dimension helpers must preserve these associations during room edits.

## Cross-block dependencies

The advanced-tools block is not currently a self-contained geometry library. It relies on editor globals and earlier/later editor functions, including:

- Drawing state: `elements`, `selectedElement`, `selectedElements`, `currentTool`.
- Coordinate and drawing environment: `SCALE`, canvas/world coordinate transforms, and geometry objects in the editor's existing data model.
- UI and lifecycle functions: `recordProjectHistory`, `renderCanvas`, `updateInspector`, `updateEstimate`, and status reporting.
- Room and dimension integration: `moncadIsRoomHostedWall`, `ensureRoomWallTopology`, `refreshDimensionsForSource`, `refreshRoomDimensionsForSource`, and dimension reassociation helpers.

Because these dependencies are spread across script blocks and some functions are overridden later, extracting script 8 as a single file before mapping load order would be risky.

## Current automated evidence

Latest confirmed browser run:

- Geometry regression suite: **96/96 passed**.
- Playwright real-canvas interaction checks: OFFSET, FILLET and CHAMFER basic free-line cases passed, including geometry, undo/redo and dimension behavior.
- Geometry recognition suite: **10/10 passed**.
- Browser checks passed for line-linked dimension refresh after source-line length and angle changes; JOIN preserves both measured sub-ranges; BREAK reattaches dimensions to retained segments and flags dimensions spanning removed geometry.
- A separate browser helper check passed for four base room perimeter dimensions after width/height changes and a 90° room rotation. This does not yet validate the Smart Builder's 16 wall-chain dimensions or full interactive room-edit workflow.
- Welcome/account/editor launch checks passed.
- No uncaught browser JavaScript errors were reported.
- Smart Builder generated a 10 m × 10 m envelope with 2.80 m wall height, 0.15 m wall thickness, four connected wall segments and 16 associative dimensions.

### Generated-wall protection and pointer selection (2026-12-09)

- The browser smoke test generates the actual Smart Builder 10 m × 10 m envelope and checks all four child wall objects and their shared corner joints.
- A new moncadFindRoomWallAtPoint(point) helper resolves room-owned wall segments before overlapping top-level dimensions, openings, or partitions. The TRIM / EXTEND pointer handler uses this explicit room-wall hit-test path.
- Playwright samples five points along each of the four generated walls while TRIM is active. All four walls resolve to their correct child-wall object and carry the owning-room reference.
- Playwright performs canvas pointer clicks for both TRIM and EXTEND. Both commands correctly reject connected room walls with the parent-room protection message.
- Expected and asserted: four connected joints remain intact; all four generated walls are protected from independent TRIM and EXTEND; no wall endpoints change.

### Associative dimension maintenance (2026-12-09)

- Source-line dimension endpoints and displayed measurements refresh after line length and angle changes.
- JOIN retains the measured parameter ranges from both source segments on the combined segment.
- BREAK reattaches dimensions that fit a retained segment and marks a dimension spanning the removed gap as `REVIEW` / `detached-after-break-review`.
- Base room perimeter dimensions refresh after width/height changes and a 90° rotation in a helper-level browser check. The 16 Smart Builder wall-chain dimensions, visual offsets, live inspector interaction, undo/redo and persistence remain unverified.

### Free-line TRIM / EXTEND, history and dimensions (2026-12-09)

- The browser test creates independent boundary and target line objects, then uses Playwright mouse clicks at deterministic canvas coordinates to select the boundary and target for a crossing-line TRIM and an endpoint EXTEND.
- TRIM removes the clicked-away side and retains the intended segment. EXTEND lengthens the selected endpoint to the finite boundary.
- Undo restores the original geometry after each operation; redo reapplies the corresponding result.
- Associative dimensions on the retained/measured portions remain attached to their source lines and keep the expected measured value after TRIM and EXTEND.
- This confirms one basic successful free-line path for each command through the real canvas pointer-event listener. Parallel, collinear, endpoint-touch, multiple-boundary, arc-boundary, ambiguous-selection and more complex geometry cases still require separate validation.
- The runtime-only parent-room link is now non-enumerable. This prevents circular JSON snapshots while retaining room ownership checks; the successful free-line operation after generated-wall selection also exercises history serialization with those links present.

### OFFSET / FILLET / CHAMFER, real-canvas history and dimensions (2026-12-09)

- Playwright uses real canvas mouse clicks to select a free line and choose the side for a 25-unit OFFSET. The original line and its associative dimension remain unchanged; undo removes the offset copy and redo restores it.
- Playwright selects two crossing free lines for a 90-degree FILLET with radius 20. It verifies the tangent arc and 120-unit retained source portions from the original 200-unit crossing segments.
- Playwright selects two crossing free lines for a 20-by-20 CHAMFER. It verifies both 120-unit retained source portions and the bevel length of `sqrt(20² + 20²)`.
- For FILLET and CHAMFER, test dimensions initially span the complete source segments. Since part of each measured segment is removed, the editor marks those dimensions `REVIEW` rather than leaving a stale full-length value attached. Undo restores original source associations; redo reapplies the `REVIEW` state.
- A duplicate keyboard shortcut listener was found to execute each Ctrl/Cmd+Z twice. The listeners are now centralized; the browser test confirms a single undo and redo round trip.
- These checks validate basic 90-degree free-line cases only. Acute/obtuse corners, unequal chamfer distances, wall junctions, near-room boundaries, short-segment rejection, partial dimension sub-ranges and broader edge cases remain.

## Recommended engineering sequence

1. Extend real-canvas interaction tests for TRIM / EXTEND edge cases: nearest boundary, endpoint choice, no-hit, parallel, collinear, endpoint-touch and arc boundaries.
2. Extend OFFSET, FILLET and CHAMFER tests to acute/obtuse geometry, unequal chamfer distances, short segments, wall junctions, near-room boundaries and dimensions fully contained within retained sub-segments.
3. Validate room editing through the actual editor controls: resize, rotate, move, undo/redo and the 16 Smart Builder wall-chain dimensions; inspect visual dimension offsets and save/reopen persistence.
4. Exercise JOIN and BREAK through real canvas clicks, not only helper-level calls, and test their undo/redo behavior.
5. After the above behavior is stable, separate pure geometry calculations from editor UI/state management into a dedicated geometry engine module. Keep editor adapters for history, selection, rendering, room topology and dimensions.
6. Re-run all browser, geometry, recognition, history and data-integrity checks after each extraction.

**Do not mark a tool engineering-complete based only on its helper tests.** Interactive behavior, data integrity, topology, dimensions, history and edge cases need evidence.
