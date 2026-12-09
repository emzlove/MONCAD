# MONCAD Command-to-Handler Trace — First Reviewed Pass

**Inspected:** 2026-12-09  
**Repository:** emzlove/MONCAD  
**Branch:** moncad-v5-development  
**Editor blob:** c62faa6293834906fe723005a27532886fd4cd9c  
**Related inventory:** [TOOL_INVENTORY_AND_WORKSPACE_PLAN.md](./TOOL_INVENTORY_AND_WORKSPACE_PLAN.md)

## Scope and evidence rule

This is a source-level trace of command routing and feature-module wiring. It is not a browser certification and does not prove engineering correctness. A button is not considered implemented merely because it is rendered, has an ID, or reaches a generic dispatcher.

Statuses in this document:
- **Routed / needs validation:** a concrete handler or tool mode is reached, but full workflow behavior has not yet been certified.
- **Partial:** a limited workflow exists, but the advertised CAD capability is incomplete.
- **Planned fallback:** dispatch deliberately displays a future-development message.
- **Handler trace pending:** a dynamic DOM control exists, but its complete event-to-workflow trace has not yet been recorded.

## 1. Ribbon dispatch architecture

- `toolGroups` defines 15 ribbon groups and 206 command entries.
- `buildRibbon()` renders the entries.
- `makeCommandButton()` binds ribbon buttons to `activateTool(tool)`.
- Ribbon search results also call `activateTool(tool)`.
- `activateTool()` is the central dispatcher. It has explicit branches for selected command IDs/prefixes, then a generic `planned-*` fallback, then a generic `currentTool = tool` fallback.
- The central registry records command identity and declared metadata; it does not replace or implement the actual handlers.

Important consequence: a command ID beginning with `planned-` is not necessarily unimplemented. Several IDs have explicit branches before the generic planned fallback. Conversely, a non-`planned-` ID reaching the generic tool-mode assignment is not proof of a complete feature.

## 2. Explicit dispatcher routes verified in source

| Command ID / family | Actual route | Current assessment |
|---|---|---|
| `planned-polyline` | Sets `currentTool = "polyline"`, initializes polyline draft state, sets crosshair cursor and status. Canvas pointer handling completes the drawing interaction. | Routed / needs validation |
| `planned-zoom-in`, `planned-zoom-out` | Calls `moncadZoomAtCenter()` with scale factors 1.25 / 0.8. | Routed / needs validation |
| `planned-fit` | Calls `moncadFitDrawing()`; a second inline fit path is also present later in the dispatcher. | Routed / needs validation; duplicate route should be consolidated |
| `quick-new`, `quick-open`, `quick-save`, `quick-save-as`, `quick-recover`, `quick-export-png`, `quick-print`, `quick-version-history` | Maps to `handleMenuAction()` with the corresponding project/file action. | Routed / needs validation |
| `quick-undo`, `quick-redo` | Calls `undo()` / `redo()`. | Routed / needs validation |
| `quick-properties` | Calls `togglePropertiesPanel()`. | Routed / needs validation |
| `geometry-*` | Strips prefix and calls `moncadActivateAdvancedTool()`. Ribbon currently explicitly uses `geometry-fillet` and `geometry-chamfer`. | Partial / needs validation |
| `advanced-*` | Strips prefix and calls `moncadActivateAdvancedTool()`. | Partial / needs validation |
| `planned-styles` | Builds and opens `moncadStyleManager`, optionally opens MANAGE tool dock. | Routed / needs validation |
| `planned-properties` | Opens right inspector, expands first details element and calls `updateInspector()`. | Partial / needs validation |
| `planned-layers` | Calls `buildLayerManager()`. | Partial / needs validation |
| `planned-snap` | Toggles global `snapEnabled` and updates ribbon state. This is grid snap, not proof of all endpoint/midpoint/intersection object snaps. | Partial |
| `rotate`, `copy`, `resize`, `mirror` | Calls `applySelectedModifyCommand()`. | Routed / needs validation |
| `pan` | Sets `currentTool = "pan"` and cursor; canvas pointer handlers perform panning. | Routed / needs validation |
| `double-line` | Toggles `doubleLineEnabled`. | Partial / needs validation |
| Generic non-planned tool IDs | Sets `currentTool = tool`; some IDs have additional follow-up routes such as furniture and automatic dimensions. | Routed to tool mode only; verify each drawing interaction separately |
| Other `planned-*` IDs | Displays “This command is planned for a future MONCAD development stage.” | Planned fallback |

### Dispatcher exceptions that must not be misclassified

The following IDs use the `planned-` prefix but have explicit routing before the generic fallback: `planned-polyline`, `planned-zoom-in`, `planned-zoom-out`, `planned-fit`, `planned-styles`, `planned-properties`, `planned-layers`, and `planned-snap`.

The dispatcher also contains later zoom/fit branches that overlap with earlier branches. They appear unreachable for those same IDs because the earlier branches return. Consolidate duplicate branches only after confirming intended behavior and preserving current zoom semantics.

## 3. Modify / geometry settings and implementation locations

| Workspace / panel | Source functions | What source confirms | What it does not prove |
|---|---|---|---|
| Modify contextual panel | `moncadBuildAdvancedToolsPanel()`, `moncadActivateAdvancedTool()`, `moncadApplyModifyTool()`, `moncadCancelAdvancedTool()` | UI offers Polygon, Arc, Trim, Extend, Offset, Fillet, Chamfer, Join, Lengthen, Break, Stretch and related actions. | That every operation is robust for every entity type, coincident geometry, arcs, hosted walls, selection order and edge cases. |
| Geometry operations | `moncadApplyLineBoundaryOperation()`, `moncadApplyLineBoundaryOperations()`, `moncadCreateTrimSplitSegments()`, line/arc intersection helpers | Finite/infinite line and arc intersection helpers and line-boundary operations exist. | Full geometric CAD-grade TRIM/EXTEND behavior across all supported entity types. |
| Style Manager | `buildMoncadStyleManager()` | Contextual styling controls are created for selected objects. | A complete reusable style system or full style inheritance. |
| Layer Manager | `buildLayerManager()`, `renderLayerList()`, `addMoncadLayer()`, `renameMoncadLayer()`, `deleteMoncadLayer()` | Layer list, visibility/lock and layer management actions are wired. | Full CAD layer-state, filtering, standards and cross-project behavior. |
| Architecture controls | `addArchitectureControlPanel()`, `editDimensionSettings()` | Room labels, automatic dimensions and dimension settings have dedicated controls. | Fully coordinated drawing-sheet annotation output. |
| Measurement panel | `moncadBuildMeasurementPanel()`, `moncadApplyMeasurementSettings()`, `moncadAddSmartDimensions()`, `moncadBeginManualDimension()` | Unit/scale/precision settings and manual/automatic dimension workflows exist. | Survey-grade measurement or complete associative dimension behavior for all entity types. |
| Building / floor panels | `moncadBuildFloorPanel()`, `moncadBuildBuildingViewsPanel()`, `moncadBuildOpeningPanel()` | Floor data, plan/elevation/section view selection and hosted opening controls exist. | A complete coordinated BIM model or certified structural/MEP design. |

## 4. Shared project, import/export and engineering dependencies

Source paths found include:
- Project file handling: `handleMenuAction()`, `saveProject()`, `exportProject()`, `importProjectData()`, `runMONCADCommand()`.
- Project management/history: `moncadNewProject()`, `moncadSaveManagedProject()`, `moncadSaveAsProject()`, `moncadOpenManagedProject()`, `moncadSaveVersionSnapshot()`, `moncadRestoreVersion()`, `moncadRecoverProject()`.
- Drawing output: `moncadExportBomWorkbook()`, SVG sheet generation/print window logic, image export and PDF-to-DXF reference import workflow.
- Architecture objects: wall/room/door/window/opening/stairs/column/floor/roof and furniture modules.
- Engineering library, foundation/basement and drawing generator remain separate external modules, described in the inventory report.

These source paths are not proof of native DWG round-trip compatibility, a full BIM data model, certified structural calculations or geometry-linked quantity takeoff.

## 5. Fashion Studio — event wiring traced so far

Fashion controls are progressively inserted into the DOM. The central registry watches for those additions with a MutationObserver, but the registry's generic DOM label (“handler trace pending”) has not yet been replaced with per-control handler metadata.

Verified feature families in source include:

| Feature family | Source-backed workflow evidence | Current assessment |
|---|---|---|
| Fashion sketch / draft workspace | `moncadBuildFashionWorkspace()` creates name, garment type, fabric, color, notes, sketch clear/undo/export and draft save/restore/delete controls; controls bind to named functions. | Routed / needs validation |
| Pattern drafting | `moncadGetPatternMeasurements()`, `moncadCreatePatternGeometry()`, `moncadGenerateSelectedPattern()`, `moncadGenerateBasicPatternSet()`, `moncadOffsetPatternPolygon()`, pattern render/export functions. | Partial; generated polygon geometry and seam-offset code exist, but pattern accuracy and production suitability are unvalidated |
| Size profiles / grading / production | `moncadPart20*` functions include size profiles, size chart, profile save/reset, piece scaling and grade-pattern generation; production fields/checklist are also present. | Partial; grading logic is present but fit/grading standards require engineering validation |
| Customer records and orders | Module 24 creates customer, measurement, order, fitting-history and export controls; explicit `events` map binds button IDs to named handlers. | Routed / needs validation |
| Showroom / collection looks | Module 25 binds look, approval, image, presentation and export actions through an explicit `events` map. | Routed / needs validation |
| Fashion branding / packaging | Module 26 binds brand identity, label/tag preview, package save/export and branding export controls through an explicit `events` map. | Routed / needs validation |

The source shows browser-local storage for several Fashion modules. This is not cloud synchronization, account-level access control, verified creator identity, immutable authorship proof, or secure PIN-gated download protection.

## 6. Known registry metadata limitations

1. Ribbon entries are registered with a generic `contextual-tool-settings` value. This is not yet a real per-command settings-panel map.
2. The current registry's initial status assignment still depends partly on ID prefixes and a short exception list. It should be replaced by a reviewed manifest that records the evidence-backed route for each command.
3. Fashion controls are dynamically discovered and currently receive a generic handler description. Per-module event maps and panel IDs still need to be attached to the registry.
4. A duplicate ID was previously found in the source inventory: `moncad-toolbar-tool-dock-v1`. Resolve only after confirming both elements' references and preserving stable IDs.
5. The existing right-side panel contains several independent feature panels. Navigation should eventually expose one coherent contextual panel without deleting or silently detaching the existing workflows.

## 7. Next tracing and organization sequence

1. Complete an ID-by-ID ribbon manifest: command ID → actual route → settings panel → dependencies → evidence/status.
2. Trace every dynamically inserted Fashion control to its exact event handler and owning feature module; record non-button controls separately.
3. Trace left toolbar, menus, Smart Builder, tool dock and modal controls, and identify duplicate/unreachable controls.
4. Replace inferred registry metadata with reviewed manifest entries. Keep uncertain entries as `needs-validation`.
5. Organize navigation and contextual settings around the agreed Architecture and Fashion workspace categories.
6. Only after tool organization and missing-tool installation are complete, begin comprehensive engineering validation.

## Safety boundary

All findings are source inspection only. No source behavior was changed in this pass. Keep all future work on `moncad-v5-development`; do not modify or deploy `main` without explicit approval.
