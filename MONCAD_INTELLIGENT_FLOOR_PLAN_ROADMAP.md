# MONCAD Intelligent Floor Plan Editing Roadmap

Branch: `moncad-v5-development`  
Status date: 2026-12-02

## Product requirement

A user can open an existing CAD floor plan, select a room or building element, enter revised dimensions or properties, preview the impact, and have MONCAD update the relevant geometry and associated dimensions.

MONCAD must not silently distort neighboring rooms or silently discard unrecognized source geometry.

## Engineering stages

### Stage 1 — DXF import and first-pass analysis

- [x] Add an **Edit Existing Floor Plan** section to the Automatic Drawing panel.
- [x] Add DXF file selection and a drawing-unit selector.
- [x] Detect DXF `$INSUNITS` values for inches, feet, millimetres, centimetres and metres.
- [x] Import supported entities: LINE, LWPOLYLINE, CIRCLE, ARC, TEXT and MTEXT.
- [x] Preserve source layer, DXF handle and entity type metadata on imported objects.
- [x] Identify closed LWPOLYLINE entities as possible room-boundary candidates, not confirmed rooms.
- [x] Report unsupported entity types instead of silently treating them as recognized geometry.
- [x] Add an in-editor synthetic regression test button.
- [x] Pass 8 parser regression tests (LINE, closed polyline, circle, arc, text/MTEXT, unsupported INSERT reporting, source metadata and declared millimetre units).
- [ ] Browser-test import using representative DXF files from different CAD applications.
- [ ] Verify zoom-to-fit, selection, undo and project save/reopen with imported drawings.

**Current limitations:** This first importer does not yet parse DWG files, block definitions/INSERT geometry, HATCH, SPLINE, ELLIPSE, or legacy POLYLINE/VERTEX sequences. Unsupported entities are reported and are not imported into the editable canvas. The source DXF file itself is not modified. A DWG-to-DXF conversion workflow and broader entity preservation are later stages. DXF drawings without a declared unit default to metres unless the user selects another unit.

### Stage 2 — Geometry inventory and recognition

- [x] Build a first-pass geometry inventory with connected components and source-entity relationships.
- [x] Detect closed chains made from connected line segments.
- [x] Detect possible small endpoint gaps and unconnected line intersections.
- [x] Identify possible parallel wall pairs using parallelism, separation and overlap heuristics.
- [x] Count lines on wall/partition/masonry/block/structure-named layers.
- [x] Expose a Geometry Recognition panel with analysis and synthetic regression-test actions.
- [x] Pass 10 isolated recognition regression tests, including a check that analysis leaves the source array unchanged.
- [ ] Improve endpoint clustering for dense drawings and scale-dependent tolerances.
- [ ] Detect overlaps, duplicate segments, T-junctions and ambiguous intersections robustly.
- [ ] Detect closed room-boundary candidates from arbitrary line networks with branch/intersection handling.
- [ ] Identify door/window symbols and block references when supported.
- [x] Add per-candidate review list and temporary canvas highlight for closed DXF polylines.
- [x] Add explicit user confirmation metadata for valid closed-polyline boundaries; keep source geometry unchanged.
- [x] Add six isolated boundary-validation regression tests.
- [ ] Add confidence scoring and richer candidate classification for ambiguous line-network loops.
- [ ] Browser-test with real DXF files and verify performance on large drawings.

**Current Stage 2 limitations:** This is a first-pass heuristic analyzer, not a complete architectural classifier. A closed chain is only a geometric loop, not proof of a room. Parallel pairs are only wall candidates; layer names are hints, not proof. Gap and intersection tolerances are drawing-unit based and will need calibration against real sample files. Analysis is read-only and does not modify imported elements.

### Stage 3 — Confirmed room model

- [ ] Convert user-confirmed boundaries into editable parametric rooms (confirmation metadata is now available; conversion is not implemented yet).
- [ ] Associate room dimensions, wall thickness, room labels and neighboring relationships.
- [ ] Preserve the original imported geometry as a recoverable source/reference.
- [ ] Keep unrecognized objects visible and report their status.

### Stage 4 — Constraint-aware editing

- [ ] Allow users to enter new room width, depth, wall height and wall thickness.
- [ ] Update connected wall geometry and associative dimensions.
- [ ] Preview the effect on neighboring rooms before applying changes.
- [ ] Offer selected-room-only, intelligent-connected and ask-before-changing-neighbors modes.
- [ ] Prevent invalid geometry, overlaps and unintended room distortion.
- [ ] Support undo/redo and clear change summaries.

### Stage 5 — DWG interoperability and validation

- [ ] Select and integrate a reliable DWG import/conversion strategy.
- [ ] Preserve layers, blocks, text, dimensions and supported CAD metadata.
- [ ] Define round-trip export expectations and compatibility tests.
- [ ] Test with real-world sample drawings and document unsupported features.

## Safety and quality rules

1. Never overwrite the source drawing file during import.
2. Never silently change neighboring rooms.
3. Never claim an unconfirmed boundary is a room.
4. Report unsupported or ambiguous entities.
5. Preview geometry changes before applying them.
6. Keep all development on `moncad-v5-development`; do not merge or deploy to `main` without explicit user approval.
7. Do not mark browser behavior as tested until it has been tested in a real browser with representative drawings.


### Stage 2 review increment — confirmed boundary candidates

- [x] List imported closed DXF polylines as individual review candidates.
- [x] Highlight a selected candidate on the drawing canvas without changing its geometry.
- [x] Validate minimum vertex count, finite coordinates, distinct points and non-zero polygon area before allowing confirmation.
- [x] Record explicit user confirmation as review metadata, with project history captured first.
- [x] Keep candidate geometry as imported polygon data; do not silently convert it into a room.
- [x] Add six isolated boundary validation tests.
- [ ] Browser-test candidate highlighting and review against real DXF files.
- [ ] Implement parametric room conversion only after confirming the target room model and geometry constraints.

**Review increment limitations:** Only closed LWPOLYLINE candidates are presented. Closed chains inferred from separate LINE entities are not yet converted or offered as confirmable rooms. Validation is a basic structural check, not a full polygon self-intersection/topology test. Confirmation means “designer reviewed this boundary”, not “MONCAD has proven this is a room”.
