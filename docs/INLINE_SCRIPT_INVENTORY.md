# MONCAD Inline Script Inventory

**Source:** `moncad-v5-development/editor.html`  
**Inspection date:** 2026-12-09  
**Editor size at inspection:** 1,683,809 characters

## Findings

- The editor contains **51 inline script blocks** and four external JavaScript files.
- The inline blocks total approximately 1,125,855 characters of JavaScript (approximate count; whitespace and comments included).
- Several blocks are large and contain multiple responsibilities. The largest are the core studio/canvas script, Fashion Branding and Packaging, Advanced Drawing/Modify Tools, and the application foundation.
- Many later blocks are targeted patches or overrides. Their order may be significant because they wrap or replace functions defined earlier.
- This is a source inventory only. It does not establish that each function works correctly.

## Existing external scripts

The editor currently loads these external scripts in this order:
1. `moncad-drawing-generator.js`
2. `moncad-engineering-library.js`
3. `moncad-foundation-basement.js`
4. `moncad-basement-layout.js`

Each inspected file uses an IIFE and exposes a named `window.Moncad…` API. Preserve their load order and public APIs unless dependency analysis proves a safe change.

## Inline block inventory

| HTML script block | Characters | Opening section | First named functions |
|---:|---:|---|---|
| 1 | 75,010 | "use strict"; /* ========================================= MONCAD VERSION 4 | togglePropertiesPanel, buildMenus, appendMenu |
| 2 | 155,197 | /* ========================================================= MONCAD VERSION 4 — PART 4 Studio controls, canvas drawing and ro | setStatus, updateCoordinates, switchStudio |
| 3 | 20,752 | /* ========================================================= MONCAD VERSION 4 — PART 5 Furniture library, project files, loca | cloneProjectState, recordProjectHistory, restoreProjectState |
| 4 | 27,564 | /* ========================================================= MONCAD VERSION 4 — PART 6 Architectural dimensions, room labels, | formatMeasurement, drawArrowHead, drawDimensionLine |
| 5 | 14,174 | /* ========================================================= MONCAD VERSION 4 — PART 7 Layer manager and architectural compon | getLayer, getElementLayer, assignActiveLayer |
| 6 | 31,338 | /* ========================================================= MONCAD VERSION 4 — PART 8 Architectural visualization and isomet | buildMoncadVisualization, openMoncadVisualization, closeMoncadVisualization |
| 7 | 14,972 | /* ========================================================= MONCAD VERSION 4 — PART 9 Materials, colours, textures and inter | moncadGetMaterialCategory, moncadBuildMaterialPanel, moncadPopulateMaterials |
| 8 | 16,033 | /* ========================================================= MONCAD VERSION 4 — PART 10 Annotation, Text, Notes, Symbols, Nor | moncadBuildAnnotationPanel, moncadAddAnnotation, moncadDrawAnnotation |
| 9 | 82,581 | /* ========================================================= MONCAD VERSION 4 — PART 11 Advanced Drawing and Modify Tools | moncadBuildAdvancedToolsPanel, moncadActivateAdvancedTool, moncadSetAdvancedStatus |
| 10 | 14,490 | /* ========================================================= MONCAD VERSION 4 — PART 12 Project Management, Version History a | moncadReadStorage, moncadWriteStorage, moncadCreateProjectSnapshot |
| 11 | 23,761 | /* ========================================================= MONCAD VERSION 4 — PART 13 Drawing Sheets, SVG Export, Print Lay | moncadEscapeXML, moncadBuildDrawingSVG, dimensionArrowPath |
| 12 | 7,592 | (function(){ "use strict"; var host=document.getElementById("rightpanel"); | updateShelfState, selectDockTab, moncadDockCategory |
| 13 | 458 | (function(){ var logo=document.getElementById("moncadOfficialEmblem"); if(!logo)return; | — |
| 14 | 19,959 | /* ---------- PDF TO EDITABLE DXF ROUND-TRIP ---------- */ (function(){ "use strict"; | p, txt, build |
| 15 | 11,706 | /* ========================================================= MONCAD VERSION 4 — PART 14 Smart Dimensions, Units and Drawing S | moncadBuildMeasurementPanel, moncadApplyMeasurementSettings, moncadPixelsToMeasurement |
| 16 | 20,740 | /* ========================================================= MONCAD VERSION 4 — PART 15 Multi-Floor Architecture and Building | moncadGetActiveFloor, moncadGetFloor, moncadGetElementFloor |
| 17 | 18,032 | /* ========================================================= MONCAD VERSION 4 — PART 16 Doors, Windows and Architectural Comp | moncadBuildOpeningPanel, moncadOpeningTypeChanged, moncadReadOpeningInputs |
| 18 | 20,824 | /* ========================================================= MONCAD VERSION 4 — PART 17 Advanced Furniture Studio | moncadBuildAdvancedFurniturePanel, moncadRefreshFurnitureItems, moncadFindFurnitureDefinition |
| 19 | 23,179 | /* ========================================================= MONCAD VERSION 4 — PART 18 Fashion Studio and Garment Design | moncadBuildFashionWorkspace, moncadGetFashionCanvas, moncadPrepareFashionCanvas |
| 20 | 21,812 | /* ========================================================= MONCAD VERSION 4 — PART 19 Fashion Pattern Development and Cutti | moncadBuildPatternWorkspace, moncadGetFashionMeasurement, moncadGetPatternMeasurements |
| 21 | 21,116 | /* ========================================================= MONCAD VERSION 4 — PART 20 Pattern Grading, Size Charts and Prod | moncadPart20InitializeProfiles, moncadPart20BuildWorkspace, moncadPart20Status |
| 22 | 19,216 | /* ========================================================= MONCAD VERSION 4 — PART 21 Fashion 3D-Style Visualization and Fa | moncad21BuildWorkspace, moncad21Status, moncad21SetView |
| 23 | 24,233 | /* ========================================================= MONCAD VERSION 4 — PART 22 Fashion Production and Cost Estimatio | moncad22BuildWorkspace, moncad22Number, moncad22ReadInputs |
| 24 | 23,209 | /* ========================================================= MONCAD VERSION 4 — PART 23 Fashion Portfolio and Collection Mana | moncad23BuildWorkspace, moncad23Status, moncad23CreateCollection |
| 25 | 28,306 | /* ========================================================= MONCAD VERSION 4 — PART 24 Customer Measurements and Custom Orde | moncad24BuildWorkspace, moncad24Status, moncad24Save |
| 26 | 24,052 | /* ========================================================= MONCAD VERSION 4 — PART 25 Fashion Showroom and Digital Lookbook | moncad25BuildWorkspace, moncad25Status, moncad25Save |
| 27 | 142,488 | /* ========================================================= MONCAD VERSION 4 — PART 26 Fashion Branding and Packaging Studio | moncad26BuildWorkspace, moncad26Status, moncad26Save |
| 28 | 3,847 | /* MONCAD V4 — CAD-CORRECT FOUR-SIDE DIMENSIONS Dimension entities use the renderer's supported `offset` and `text` fields. T | addPerimeterDimensions |
| 29 | 207 | (function () { function dismissWelcome() { var screen = document.getElementById("welcomeScreen"); | dismissWelcome |
| 30 | 5,791 | /* MONCAD wall convention: - clear internal room dimensions remain 10.00 m × 10.00 m; - wall thickness is 0.15 m independentl | add |
| 31 | 7,800 | (function(){ const svg=(body)=>'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColo | iconFor, installMoncadCadRibbon |
| 32 | 3,879 | (function () { /* Transform the actual endpoints used by LINE/WALL geometry. */ function moncadTransformStraightSegment(item, | moncadTransformStraightSegment, transform, refreshStraightSegment |
| 33 | 4,464 | (function () { function getVertexArray(item) { if (!item) return null; | getVertexArray, updateVertexBounds, transformVertexObject |
| 34 | 4,724 | (function () { /* Room labels are editable on double-click and independently draggable. */ var labelDrag = null; | roomLabelAnchor, findRoomLabelAt, worldPointFromPointer |
| 35 | 1,755 | (function () { /* Explicit room-label editor in Properties; avoids relying on double-click. */ var previousUpdateInspector =  | — |
| 36 | 15,702 | (function () { "use strict"; var panel = document.getElementById("rightpanel"); | unitFactor, readDxfPairs, getDxfInsUnits |
| 37 | 9,034 | (function(){ "use strict"; var importPanel=document.getElementById("moncadFloorPlanImport"); | pointOf, dist, lineOf |
| 38 | 12,583 | (function(){ "use strict"; var panel=document.getElementById("moncadFloorPlanImport"); | getRectangularBoundary, updateConvertButton, candidates |
| 39 | 34,414 | (function(){ "use strict"; var panel=document.getElementById("moncadFloorPlanImport"); | loadPdfJs, updatePlacement, extractEditablePdfGeometry |
| 40 | 7,167 | (function(){ "use strict"; var panel=document.getElementById("rightpanel"); | makeModal, hide, closeWorkflowMenu |
| 41 | 4,674 | (function(){ "use strict"; var section=document.getElementById("moncadCreateNewDrawing"); | updateUnitLabels, toMetres, fromMetres |
| 42 | 35,809 | (function(){ "use strict"; var section=document.getElementById("moncadCreateNewDrawing"),modal=document.getElementById("monca | applyBuilderWallColor, refreshPlacementUnits, addRoom |
| 43 | 7,286 | /* MONCAD independent multi-sheet geometry snapshots */ (function(){ "use strict"; | copy, id, say |
| 44 | 21,174 | (function(){ "use strict"; if(window.moncadStairComponent)return; | byId, finite, rectOf |
| 45 | 2,178 | /* Preserve associative dimensions when STRETCH replaces a source segment. The old source is passed before it is removed from | moncadReassociateTransformedDimensions, project |
| 46 | 5,671 | /* Give library furniture the same reversible Edit / Save / Cancel / Back workflow as ordinary drawing objects. Geometry is u | — |
| 47 | 9,024 | /* MONCAD ARCHITECTURE DESIGN ZONES — connected workspace layer */ var moncadArchitectureZone = "floorplan"; var moncadDrawin | initArchitectureDesignZones, setZone |
| 48 | 6,546 | (function(){ "use strict"; var modal=document.getElementById("moncadPriceLibraryModal"); | loadPrices, esc, render |
| 49 | 2,204 | /* MONCAD ROBUST VIEWPORT PAN PATCH Capture pan gestures before drawing/selection handlers so navigation never changes model  | installMoncadRobustViewportPan, isPanGesture, beginPan |
| 54 | 16,897 | (function(){ "use strict"; var createModal=document.getElementById("moncadCreateDrawingModal"); | toMetres, fromMetres, getSelectedRoom |
| 55 | 231 | (function(){ "use strict"; var dock=document.getElementById("moncadToolDock"); | — |

## Safe extraction strategy

1. **Do not rename or replace `editor.html` yet.** The welcome page currently opens `editor.html?devTesting=1`.
2. Do not move every block with the same broad label at once. First trace function callers, global variables, DOM IDs, event listeners, and initialization order.
3. Start with one isolated feature with a clear public interface and minimal dependencies; do not begin with the 155 KB core canvas block.
4. Keep later override/patch blocks in their original order until tests prove a different order is safe.
5. Extract to a new file only on the relevant feature branch, then update the script reference and run syntax/source checks plus targeted tests.
6. Compare behavior before and after extraction. If a test fails, revert that one extraction rather than changing unrelated features.
7. Merge reviewed work into `moncad-v5-development` only after validation.

## Important validation boundary

A successful source scan or Pages deployment is not a browser functionality test. TRIM/EXTEND, dimensions, snapping, room editing, import/export, Smart Builder, and Fashion Studio require their own repeatable tests in the actual editor.
