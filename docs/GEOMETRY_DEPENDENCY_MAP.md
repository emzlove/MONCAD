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
- Geometry recognition suite: **10/10 passed**.
- Welcome/account/editor launch checks passed.
- No uncaught browser JavaScript errors were reported.
- Smart Builder generated a 10 m × 10 m envelope with 2.80 m wall height, 0.15 m wall thickness, four connected wall segments and 16 associative dimensions.

### Generated-wall protection and pointer selection (2026-12-09)

- The browser smoke test generates the actual Smart Builder 10 m × 10 m envelope and checks all four child wall objects and their shared corner joints.
- A new moncadFindRoomWallAtPoint(point) helper resolves room-owned wall segments before overlapping top-level dimensions, openings, or partitions. The TRIM / EXTEND pointer handler uses this explicit room-wall hit-test path.
- Playwright samples five points along each of the four generated walls while TRIM is active. All four walls resolve to their correct child-wall object and carry the owning-room reference.
- Playwright performs canvas pointer clicks for both TRIM and EXTEND. Both commands correctly reject connected room walls with the parent-room protection message.
- Expected and asserted: four connected joints remain intact; all four generated walls are protected from independent TRIM and EXTEND; no wall endpoints change.

### Free-line TRIM / EXTEND, history and dimensions (2026-12-09)

- The browser test creates independent boundary and target line objects, then invokes the editor's actual handleCanvasPointerDown handler with deterministic pointer coordinates for a crossing-line TRIM and an endpoint EXTEND.
- TRIM removes the clicked-away side and retains the intended segment. EXTEND lengthens the selected endpoint to the finite boundary.
- Undo restores the original geometry after each operation; redo reapplies the corresponding result.
- Associative dimensions on the retained/measured portions remain attached to their source lines and keep the expected measured value after TRIM and EXTEND.
- This confirms one basic successful free-line path for each command through the editor handler. The free-line test invokes the handler directly rather than delivering a real browser mouse event through the canvas listener; that event-listener delivery still needs validation. Parallel, collinear, endpoint-touch, multiple-boundary, arc-boundary, ambiguous-selection and more complex geometry cases also require separate validation.
- The runtime-only parent-room link is now non-enumerable. This prevents circular JSON snapshots while retaining room ownership checks; the successful free-line operation after generated-wall selection also exercises history serialization with those links present.

## Recommended engineering sequence

1. Complete the live room-creation check and retain its result.
2. Add tests using actual `ensureRoomWallTopology` output to verify that selected room-owned walls remain protected from direct geometry edits.
3. Expand real free-line TRIM / EXTEND interaction coverage for nearest-boundary selection, endpoint choice, no-hit, parallel, collinear, endpoint-touch, multiple-boundary and arc-boundary cases.
4. Extend undo/redo and associative-dimension checks to the remaining geometry cases and confirm dimension detachment/review behavior when a measured segment is removed.
5. Test OFFSET/FILLET/CHAMFER against free geometry and near room boundaries.
6. Only then consider separating pure geometry calculations from editor UI/state management into a dedicated geometry engine module.

**Do not mark a tool engineering-complete based only on its helper tests.** Interactive behavior, data integrity, topology, dimensions, history and edge cases need evidence too.
