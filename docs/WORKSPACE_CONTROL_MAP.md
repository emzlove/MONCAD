# MONCAD Workspace Control Map — First Pass

**Inspected:** 2026-12-09  
**Repository:** emzlove/MONCAD  
**Branch:** moncad-v5-development  
**Editor source blob:** `c62faa6293834906fe723005a27532886fd4cd9c`  
**Related documents:** [Command Handler Map](./COMMAND_HANDLER_MAP.md) · [Ribbon Command Manifest](./RIBBON_COMMAND_MANIFEST.md)

## Scope and evidence

This pass traces controls outside the ribbon: top menus, left toolbar, Smart Builder, studio/workflow tabs, bottom command/status strip, right properties panel and Tool Settings dock. It records source wiring only. It does not certify complete user workflows or engineering-grade behavior.

## 1. Top menus

### Construction and event flow

- `buildMenus()` creates the File menu in `#menus`.
- It creates a lower navigation row, `#moncadLowerMenus`, after the studio tabs.
- The lower row renders only Edit, View and Architecture.
- Every rendered menu item calls `handleMenuAction(item)`.
- Menu open/close state and outside-click dismissal are wired.

### Menu definition mismatch

`menuDefinitions` also declares Tools and Help, but `buildMenus()` does not render either definition. Those entries are therefore not currently visible through this menu builder.

### Action routing observations

| Menu group / item | Route found | Assessment |
|---|---|---|
| File: New Project, Save Project, Save As Project, Rename Project, Duplicate Project, Manage Projects, Version History, Recover Work | Explicit project-management branches in `handleMenuAction()`; calls named project functions or reports unavailable. | Routed / needs validation |
| File: Open / Import, Edit Existing Drawing | Clicks the `#importProject` control. | Routed to JSON project import; not native DWG/DXF import |
| File: Export Project File, Export Drawing PNG, Print Drawing | Clicks export controls or calls `window.print()`. | Routed / needs validation |
| Edit: Undo, Redo, Delete | Named handlers in `handleMenuAction()`. | Routed / needs validation |
| Edit: Copy, Duplicate, Select All | No dedicated matching branch was found in `handleMenuAction()`; falls through to generic status message unless another caller handles it. | Needs integration |
| View: Zoom In, Zoom Out, Fit Drawing | `handleMenuAction()` does not contain matching View branches in the inspected source; falls through to generic status message. | Needs integration |
| View: Show Grid, Show Snap | No matching branch found in `handleMenuAction()`; command-line grid/snap controls exist separately. | Needs integration |
| Architecture: Rooms, Walls, Doors, Windows, Stairs, Furniture Library, Materials | Furniture Library has a matching branch. The other labels do not map to dedicated action branches in `handleMenuAction()`. | Mixed; non-furniture items need integration |
| Tools / Help definitions | Defined in the data object but not rendered by `buildMenus()`. | Not exposed in current menu UI |

## 2. Left toolbar

- The `#leftbar` element is present in the HTML.
- `buildLeftbar()` creates seven controls: Select, Line, Rectangle, Circle, Curve, Furniture and Dimension. Each button calls `activateTool(tool)`.
- `buildLeftbar()` is called during initialization.
- Later workspace CSS contains repeated `#leftbar{display:none!important}` rules, including the professional ribbon/workspace overrides.

**Assessment:** The left toolbar is generated and wired in source but deliberately hidden by final CSS. This is not a missing-handler problem; it is a workspace visibility/layout decision. Do not spend time rebuilding its handlers. Decide whether to remove the redundant hidden toolbar from the future layout or expose it as an optional touch toolbar, while preserving its command IDs.

## 3. Smart Builder

- `buildRibbon()` creates the Smart Builder section and its navigation.
- Studio destinations call `switchStudio("architecture" | "fashion" | "academy")`.
- Architecture zone buttons call `window.moncadSetArchitectureZoneUI(zone)` only if that function exists at runtime.
- The source stores/loads an `architectureDesignZone` value, but this pass did not locate a definition of `moncadSetArchitectureZoneUI` in `editor.html`. The zone UI connection therefore needs a repository-wide dependency check before it can be treated as connected.
- Eight Smart Builder commands are added to the shared registry and command search: Smart Wall Builder, Smart Room Builder, Smart Openings, Foundation Builder, Structural Grid, Quantity Takeoff, Material Estimator and Building Wizard.
- All eight use `planned-*` IDs and reach the generic planned-command fallback in `activateTool()`.

**Assessment:** Studio switching is routed. Architecture zone switching is conditional and not yet verified. The eight named Smart Builder operations are placeholders, not functioning building automation.

## 4. Studio tabs and 2D workflow menu

### Studio tabs

- The 2D/Architecture, Fashion Studio and Learning Academy tabs call `switchStudio()`.
- `switchStudio()` toggles studio panels and hides Architecture ribbon, leftbar, right panel and tool dock when leaving Architecture.
- The leftbar remains hidden by CSS even when Architecture is active.

### 2D workflow dropdown

The HTML contains a workflow toggle, drawing-type submenu, existing-drawing actions and PDF action submenu. In this source pass, no event listeners or handler references were found for:
- `moncad2DWorkflowToggle`
- `moncad2DCreateMenu`
- `data-drawing-type`
- `data-pdf-action`

Only Floor Plan is enabled in the drawing-type submenu; Foundation, elevations, section, site, electrical and plumbing entries are disabled and labelled Planned.

**Assessment:** Studio switching is wired, but the separate 2D workflow dropdown appears to be markup-only in the inspected editor source. The enabled Floor Plan entry also needs an actual creation route. PDF submenu actions are not connected in this trace.

## 5. Bottom command and status strip

| Control | Source route | Assessment |
|---|---|---|
| Command input + Enter button | Calls `runMONCADCommand()`; Enter key submits. | Routed |
| Measured rectangle command | Parses numeric dimensions and units, creates a rectangle in world coordinates, selects it, updates inspector/estimate and redraws. | Concrete limited workflow; needs validation |
| Align / distribute | Calls alignment/distribution functions. | Routed / needs validation |
| Smart dimensions | Calls `moncadAddSmartDimensions()`. | Routed / needs validation |
| Undo / redo / delete / duplicate | Calls existing project/selection functions. | Routed / needs validation |
| Grid | Toggles `showGrid` and redraws. | Routed |
| Snap | Toggles `snapEnabled`. | Routed; distinct from full object snap modes |
| Furniture | Opens furniture library. | Routed |
| Save / export | Calls project save/export functions. | Routed / needs validation |
| Select, line, rectangle, circle, pan, zoom | Routes to tool activation or corresponding drawing/view functions. | Routed / needs validation |
| OSNAP toggle | Opens the object snap mode panel. | Routed |
| Object snap modes | Checkboxes set endpoint, midpoint, center, intersection and perpendicular flags in `moncadObjectSnapModes`. | Partial; tangent and other advanced snap modes are not shown in this control |

## 6. Right properties panel and Tool Settings dock

### Source structure

- The initial right panel contains the automatic room/drawing form, selected-object inspector, insert-object controls, conceptual material estimate, BOM export and project draft/import/export controls.
- The Tool Settings dock is injected by the inline `moncad-toolbar-tool-dock-v1` script.
- The dock creates nine shelves: HOME, INSERT, ANNOTATE, RENDER, PARAMETRIC, VIEW, MANAGE, OUTPUT and ADDINS.
- It moves direct children from `#rightpanel` into cards and splits the legacy secondary details group into individual panel-section cards.
- A MutationObserver watches for new direct children added to `#rightpanel` and moves them into a shelf using ID/heading keyword heuristics.
- `js/shared/tool-dock-host.js` runs later and ensures the dock is placed inside the right panel.
- Ribbon-tab clicks select a matching dock shelf only when the tab's `data-tab-id` equals a shelf ID. The current ribbon group IDs and dock category IDs are not the same naming system, so this is not a universal tab-to-settings mapping.
- The close control hides the dock; `moncadOpenToolDock(category)` opens a named shelf.

### Risks and limitations

1. Shelf assignment is keyword-based, not an explicit per-command settings manifest.
2. Some shelves display explanatory empty-state messages. A shelf existing does not mean its advertised tools exist.
3. Controls appended somewhere other than a direct child of `#rightpanel` are not automatically moved by this observer.
4. The legacy right-panel sections are physically moved into dock cards. Future layout changes must preserve their IDs and existing event handlers.
5. The dock has no explicit selected-command-to-settings resolver yet. It organizes panels, but it does not guarantee that selecting a particular ribbon tool opens its exact settings.

**Assessment:** The dock is a real panel host and organizer, but contextual settings are only partially connected. Replace keyword-only grouping with an explicit reviewed panel manifest after tracing each panel's owner and controls.

## 7. Architecture auxiliary controls and panel families

Source traces identify dedicated event wiring for:
- Furniture library open/close/insert and category selection.
- Grid and snap toggles and OSNAP mode checkboxes.
- BOM workbook export and conceptual estimate recalculation.
- Dimension settings and automatic dimensions.
- Layer add/rename/delete, layer selection, visibility and lock.
- 3D visualization open/close, preview navigation and material controls.
- Annotation add/update/delete.
- Modify tools, polygon finish/cancel and geometry regression action.
- Project file import/export, project history and sheet SVG/print settings.
- Measurement settings, smart dimensions and manual dimension entry.
- Floor management and opening insertion/update/delete.
- Advanced furniture insertion/update/rotate/duplicate/delete.

These are source-level wiring discoveries, not end-to-end certification. Their exact module dependencies and panel ownership should be added to the registry manifest in the next trace pass.

## 8. Immediate organization decisions

1. Keep the existing ribbon as the main Architecture command surface.
2. Do not duplicate the hidden left toolbar's seven commands into another new toolbar until the touch-layout decision is made.
3. Render or deliberately remove the currently unused Tools and Help menu definitions after their intended destinations are mapped.
4. Connect the 2D workflow dropdown and PDF actions to explicit routes, or visibly mark them as unavailable until implemented.
5. Replace Smart Builder placeholder commands with honest planned status until their real building-model services exist.
6. Replace Tool Settings keyword grouping with explicit panel metadata: panel ID, owner module, command IDs, settings controls, dependencies and evidence status.
7. Preserve existing IDs and event listeners while reorganizing. Do not change `main`; continue on `moncad-v5-development`.

## Safety boundary

This document records source inspection only. No application source was changed in this pass, and no browser testing is claimed.


## 9. Follow-up source verification — upper 2D drawing workflow (2026-12-14)

The previous first-pass statement that the upper 2D workflow dropdown was markup-only was too broad. A follow-up inspection of the current `moncad-v5-development` source confirms that the menu **already exists and has a meaningful subset of event wiring**. Preserve it and map/reuse its current handlers; do not rebuild it from zero.

### Existing placement and controls

In `editor.html` around lines 850–880, the upper row inside `.studio-tabs` currently contains:
- A standalone tab labelled `2D` with `data-studio="architecture"`.
- `#moncad2DWorkflowToggle`, which opens `#moncad2DWorkflowMenu`.
- `#moncad2DCreateMenu`, which opens `#moncad2DCreateSubmenu`.
- Drawing type entries: Floor Plan (enabled), Foundation Plan, Side Elevation, Front Elevation, Section Drawing, Site Plan, Electrical Plan and Plumbing Plan (the latter seven disabled and labelled Planned).
- Edit New Drawing, Edit Existing Drawing, Import Existing Drawings.
- Import PDF submenu entries: import, edit, extract, convert, page selection and scale/calibration.

This is the existing upper 2D operations menu that the user wants retained and moved under the **2D Drawing** section of the canonical Architecture Studio navigation.

### Event-to-handler trace

| Existing control | Current source route | Accurate status |
|---|---|---|
| `#moncad2DWorkflowToggle` | Click listener toggles workflow menu and updates `aria-expanded`; outside click closes it | Routed / needs validation |
| `#moncad2DCreateMenu` | Click listener toggles the drawing-type submenu | Routed / needs validation |
| Floor Plan entry | Closes menu, calls `switchStudio("architecture")`, then calls `createModal.open()` | Routed to existing creation modal; complete drawing workflow needs validation |
| Foundation Plan, Side Elevation, Front Elevation, Section Drawing, Site Plan, Electrical Plan, Plumbing Plan | Disabled in markup; no selectable action | Planned / intentionally unavailable |
| Edit New Drawing | Closes menu, switches to Architecture and displays a status message; does not clear existing geometry | Routed as a continue-editing action, not a separate new-drawing workflow |
| Edit Existing Drawing | Closes menu, switches to Architecture and calls `editModal.open()` | Routed to existing DXF import/edit modal; edit capabilities are explicitly limited |
| Import Existing Drawings | Calls the same `editModal.open()` route | Routed to the same existing DXF import/edit workflow, not a distinct native DWG/DXF round-trip importer |
| Import PDF submenu parent | Toggles the PDF submenu | Routed / needs validation |
| Import PDF Drawing | Opens the PDF reference modal | Routed to PDF reference-underlay workflow |
| Edit PDF Drawing | Opens PDF modal and displays guidance for editing page, placement, opacity and scale | Partial; not CAD geometry editing |
| Extract PDF | Opens PDF modal and triggers the PDF Analyze control when available | Routed to analysis control; extraction capability needs validation |
| Convert PDF to editable CAD | Opens PDF modal and triggers its Convert control | Routed to conversion control; output quality and supported content need validation |
| PDF Page Selection | Opens PDF modal and focuses page selector | Routed |
| PDF Scale & Calibration | Opens PDF modal and triggers calibration control | Routed; calibration workflow needs validation |

The workflow code is in the inline script around editor lines 28600–28700. The source's PDF modal text explicitly describes PDF as a non-destructive reference underlay and says automatic conversion of PDF lines into editable CAD walls is not currently provided. The existing drawing import/edit modal also explicitly limits editing of imported room/wall dimensions; a preview-and-apply editing feature is not enabled.

### Relationship to the other Architecture navigation

A separate late inline block around editor lines 29240–29340 dynamically inserts `#moncadArchitectureZones` immediately after `.studio-tabs`. It currently creates four zone buttons:
- 2D Floor Plan
- Interior Design
- Exterior & Landscape
- Materials

Its panel (`#moncadZoneTools`) contains a drawing-type selector, furniture entry, exterior site-feature buttons, floor-finish controls, and hidden PDF/analysis placeholders. The drawing-type selector updates `moncadDrawingType` and status text, but does **not** generate specialized drawing sheets. The PDF placeholder's print button delegates to the existing Print Drawing menu action.

This is the second source of the confusing duplicated 2D presentation: the studio row contains a tab labelled `2D` and a workflow dropdown, while the injected Architecture zones row separately labels `2D Floor Plan` and Interior/Exterior/Materials. The correct fix is an information-architecture consolidation, not deletion of the upper drawing operations or replacement of their handlers.

### User-confirmed destination and preservation rules

The canonical Architecture Studio navigation has six sections:
1. 2D Drawing — owns the existing upper 2D workflow menu and all drawing creation/open/import/edit commands.
2. Interior Design.
3. Exterior Design.
4. PDF & Printing — owns professional sheet/print/PDF publishing, title blocks with owner and engineer, maps/navigation plans. The current PDF reference-import submenu is a separate input workflow and should remain accessible from the appropriate drawing/import context.
5. 3D Viewer.
6. Tutorials.

The Create New Drawing submenu must retain the exact eight drawing types and order recorded in the Dependency & Panel Ownership Map. Only Floor Plan is currently selectable; the other seven stay visibly Planned until implemented.

### Safe next implementation boundary

- Do not delete `#moncad2DWorkflowToggle`, `#moncad2DWorkflowMenu`, `#moncad2DCreateMenu`, `#moncad2DCreateSubmenu`, the drawing type IDs/data attributes, or the existing PDF/edit controls.
- Do not change the existing modal or event code merely to rename the navigation.
- The next UI change should first introduce the six-section Architecture navigation and assign the current controls to 2D Drawing, then retire only the duplicate *labels/navigation affordances* after verifying all actions remain reachable.
- Keep the four current zone controls and their handlers mapped while migrating Interior/Exterior behavior. Materials may remain a contextual capability rather than one of the six top-level sections.
- Add PDF & Printing, 3D Viewer and Tutorials as explicit sections only to the extent their existing controls/content can be mapped; mark missing workflows honestly.
- Preserve script order, IDs, global function contracts and current project state. No UI source was changed during this source-verification pass.

**Source inspected:** `editor.html`, branch `moncad-v5-development`, blob `c62faa6293834906fe723005a27532886fd4cd9c`. This was source inspection only; no browser/manual test is claimed.


## 10. Six-section Architecture Studio ownership map — current source pass (2026-12-14)

This map assigns existing source controls to the user's six canonical Architecture Studio sections. It is a navigation/ownership map, not a claim that all capabilities are complete. The current editor source inspected is `editor.html` blob `c62faa6293834906fe723005a27532886fd4cd9c` on `moncad-v5-development`.

| Canonical section | Existing controls/modules to own | Existing capability and limitation |
|---|---|---|
| **1. 2D Drawing** | Upper 2D workflow controls `#moncad2DWorkflowToggle`, `#moncad2DWorkflowMenu`, `#moncad2DCreateMenu`, `#moncad2DCreateSubmenu`; edit/import controls; existing drawing canvas `#designCanvas`; ribbon Draw/Modify/Annotate tools; grid/snap, dimensions, layers, room/furniture/openings and project JSON actions; tool-dock shelves for relevant drafting commands | Existing measured 2D drawing workflows are present. Floor Plan creation opens the existing modal. Existing Drawing import/edit path is DXF-scoped and explicitly limited; project JSON import is not DWG/DXF. Seven drawing types remain Planned. |
| **2. Interior Design** | Existing Architecture zone `interior`; `#moncadOpenFurniture` and `openFurnitureLibrary()`; furniture insertion/presets; room floor-finish controls `#moncadFloorFinish` and `#moncadApplyFloorFinish`; room/door/window/fixture/partition and material controls already in the editor and dock | Furniture insertion and selected-room floor-finish application have source handlers. This is not yet a complete interior-design suite: ceiling/lighting/material schedules and advanced placement/coordination need separate integration and validation. |
| **3. Exterior Design** | Existing Architecture zone `exterior`; `[data-site-feature]` buttons for pool, patio, driveway and tree; shared `elements` collection and canvas rendering/selection/inspector | Four simple site-feature object insertions are wired into the shared drawing elements. They are conceptual editable objects, not a georeferenced site plan, terrain model or full façade/roof/landscape design system. |
| **4. PDF & Printing** | Existing PDF import menu `#moncad2DImportPdf`, `#moncadPdfSubmenu`, `[data-pdf-action]`; PDF reference modal `#moncadPdfImportModal`; print command in the File/quick-action menu; `#moncadOpenPrintPreview` delegates to `handleMenuAction("Print Drawing")`; existing sheet/print helper around editor line 12490 | PDF reference-underlay import, page selection and calibration controls are present; extract/convert actions route to controls but require validation and do not establish reliable editable CAD conversion. Print Drawing opens the existing drawing sheet/print path. Full professional sheet setup, title blocks, multi-sheet packages and PDF export workflow are not yet established as complete. |
| **5. 3D Viewer** | Existing ribbon command `view3D`; `openMoncadVisualization()`; dynamically created `#moncad3DWindow`; visualization canvas `#moncadPreviewCanvas`; controls `#moncadIsoView`, `#moncadTopView`, rotate/front/side/zoom/reset, wall colour and PNG export | A connected conceptual 3D-style visualization window exists, with camera-like navigation controls and preview export. Its own header calls it “Conceptual 3D-style visualization”; it is not a certified parametric solid-modeling engine or proof of fully coordinated 3D BIM. |
| **6. Tutorials** | Top-level Learning Academy destination `[data-studio="academy"]`; `#academy`, `.academy-layout`, `.academy-main`; current cards for architecture basics, drawing tools, projects/drafts and materials | Academy currently contains short static guidance cards. A dedicated Architecture Tutorials section with sequenced lessons, interactive guided projects, progress and validation is not implemented. Fashion Studio remains a separate top-level destination. |

### Shared controls and shell ownership

- `.studio-tabs` currently mixes the Architecture entry, the 2D workflow dropdown, Fashion Studio and Learning Academy. Keep Fashion Studio and Learning Academy as separate top-level destinations; do not fold them into the six Architecture sections.
- `#ribbon`, `#leftbar`, `#moncadToolDock`, `#designCanvas`, project state, selection, status and command routing are shared Architecture workspace infrastructure. They should not be duplicated separately inside each of the six sections.
- `#rightpanel` is currently hidden by a late CSS rule; `#moncadToolDock` is the visible panel host. The dock groups/moves existing panel content into shelves. It is not itself a complete section-specific command settings engine.
- Smart Builder navigation (around editor lines 1310–1330) currently offers Architectural, Fashion Studio and Tutorial as primary destinations. Its architecture sub-navigation currently includes 2D Drawings, Interior Design, Exterior & Landscape, PDF & Printing and Analysis & Engineering Reports. It has no 3D Viewer destination and its “Tutorial” destination switches to the separate Academy studio. The “Analysis & Engineering Reports” destination is not one of the user's six canonical sections and should be reassigned as a contextual tool group, not retained as a seventh section.
- The injected `#moncadArchitectureZones` row (around editor lines 29240–29340) separately creates 2D Floor Plan, Interior Design, Exterior & Landscape and Materials. This duplicates part of Smart Builder's architecture navigation. Retain and map the useful underlying handlers, but consolidate the visible navigation so users see one canonical six-section structure.
- The 3D Preview command is in the ribbon's “3D Modelling & Visualisation” group and routes to the conceptual visualization. Do not rename it as full 3D modeling without a real model engine.
- The current Academy cards can be reused as initial Tutorials content, but must be labelled as introductory static lessons until a guided lesson system exists.

### Proposed section routing (no source changes in this pass)

- **2D Drawing:** retain existing drawing workflow dropdown and all drafting/project actions; move its navigation ownership under section 1.
- **Interior Design:** route existing interior zone and furniture/material controls here.
- **Exterior Design:** route existing exterior zone and site-feature controls here.
- **PDF & Printing:** route print/sheet publishing actions here; keep PDF underlay import reachable from 2D Drawing's import context as well, since it is a drawing reference input.
- **3D Viewer:** expose the existing visualization window from section 5 while preserving its current command ID and function.
- **Tutorials:** expose Architecture-focused Academy cards/content here; preserve Fashion Studio and Learning Academy as top-level studio destinations as already agreed.

### Not in scope for the first navigation migration

- No implementation of foundation/elevation/section/site/MEP generation.
- No claim of native DWG round-trip, PDF-to-editable-CAD conversion, professional sheet publishing, georeferencing, full BIM, structural approval or code compliance.
- No geometry engine refactor, command-engine rewrite or deletion of old handlers.
- No comprehensive engineering test pass yet. After navigation ownership is implemented, perform only minimal checks that existing route targets and handlers remain intact, then continue the agreed sequence.

**Inspection boundary:** source inspection only; no browser/manual runtime test was performed in this mapping pass.

## 11. CAD workspace shell consolidation — 2026-12-14

**Source change:** `editor.html` commit `d465a6c365e7d45a2ecbd49370134c6b45520629` on `moncad-v5-development`.

This pass establishes one coherent AutoCAD-referenced application shell rather than adding another independent toolbar row:

- Added a Quick Access toolbar beside the MONCAD emblem for New Project, Open/Import, Save, Undo, Redo and Print.
- Moved File, Edit, View, Architecture, Tools and Help into the same top application-menu row. The old dynamically generated lower Edit/View/Architecture menu row is no longer created and any existing instance is removed.
- Added the six agreed Architecture destinations to the Architecture application menu: 2D Drawing, Interior Design, Exterior Design, PDF & Printing, 3D Viewer and Tutorials. These are navigation routes only; they do not certify the underlying feature engines as complete.
- Moved the existing contextual Tool Settings dock from a full-width strip below the ribbon to a right-side docked palette inside the application workspace.
- Added a final consolidated layout layer for the application bar, ribbon search/tabs/panels, drawing/workspace tabs, left tool strip, central canvas, right palette and bottom command/status strip.
- Preserved the existing 2D drawing workflow IDs, studio switcher, 3D visualization function, tool registry, command handlers and project state.

**Verification performed:** fetched the committed `editor.html` again from `moncad-v5-development`; static source assertions confirmed the single menu-row builder, Quick Access mount, six Architecture menu destinations, right-side dock insertion, and preservation of the existing 2D and 3D route identifiers.

**Not performed:** no browser rendering, responsive visual inspection, pointer/touch interaction test, or engineering-function test has been performed. The GitHub Pages deployment uses `main`; this development-branch change has not been deployed. Keep `main` untouched until the user explicitly approves promotion.

