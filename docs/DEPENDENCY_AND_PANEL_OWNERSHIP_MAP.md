# MONCAD Dependency & Panel Ownership Map — First Reviewed Pass

**Inspected:** 2026-12-14  
**Repository:** `emzlove/MONCAD`  
**Branch:** `moncad-v5-development`  
**Baseline commit:** `562baa5c8732189b1b20acb953e6213799bd63b9`  
**Primary source:** `editor.html` (1,670,254 characters; 29,840 lines at inspection)  
**Purpose:** Identify panel owners, source boundaries, shared dependencies and unresolved integration points before further workspace organization.

## Evidence and status rules

This is a source inspection and ownership map. It is not a browser certification. A panel being created and its event listeners being present does not establish that the complete workflow is correct.

- **Routed / needs validation:** a concrete handler is attached, but full workflow behavior remains to be validated.
- **Partial:** a limited workflow is present, with important advertised capabilities missing.
- **Planned / placeholder:** the control is intentionally not implemented or does not create the promised output.
- **Needs integration:** code exists, but the relevant UI or workflow does not invoke it.
- **Needs trace:** source ownership or all event-to-handler paths are not yet fully established.

## 1. Application dependency layers

| Layer | Current owner | Responsibilities | Key dependencies / boundaries |
|---|---|---|---|
| Welcome and entry | `index.html` | Welcome, account-entry prototype, editor launch | Launches `editor.html?devTesting=1`; preserve current V5 welcome |
| Editor shell and shared state | `editor.html`, early inline scripts | Canvas, project state, drawing objects, selection, transforms, render loop, viewport and input | Global shared state such as `elements`, `selectedElement(s)`, `currentTool`, canvas transforms, `renderCanvas()`, `updateInspector()`, `recordProjectHistory()` |
| Command/navigation layer | `editor.html`, inline ribbon/menu/dispatcher blocks | Ribbon, menu actions, studio switching, Smart Builder navigation, command input | Calls existing global functions; generic tool-mode assignment is not a completed feature |
| Panel host / workspace organization | `editor.html` inline Tool Settings dock + `js/shared/tool-dock-host.js` | Creates shelves, moves right-panel children into cards, places dock inside `#rightpanel` | Existing controls are moved, not reimplemented; IDs and listeners must remain stable |
| Geometry and dimensions | `editor.html` inline geometry blocks; `js/geometry/recognition.js` | Drawing primitives, selection/hit testing, room topology, modify operations, dimensions, imported-linework analysis | Strong coupling to editor globals and load order; geometry core is not yet a standalone service |
| Architecture / building workflow | `editor.html` inline panels and zones; external architecture modules | Floors, openings, building views, zones, price library, drawing package, engineering intake and basement layout | Shared `window.moncadProjectModel` plus editor globals and `#moncadZoneTools` |
| Fashion workflow | `editor.html` inline Fashion Studio, pattern workspace and later feature blocks | Sketch/drafts, measurement inputs, pattern geometry, cutting layout, collection/production-related sections | Dynamic DOM insertion; local browser storage in prototype; no server identity or cloud collaboration layer |
| Shared utilities | `js/shared/*` | Registry, dock host, emblem loader, welcome fallback | Utility modules should not own application geometry or studio business rules |

## 2. Panel ownership register

| Panel / host ID | Owner module | Primary controls / workflow | Dependencies | Current status |
|---|---|---|---|---|
| `rightpanel` | Editor shell | Root host for drawing properties and dynamically built panels | Editor DOM, shared state, dock organizer | Available as a host; ownership is distributed among inline modules |
| `moncadToolDock` | Inline Tool Settings dock block in `editor.html`; host placement in `js/shared/tool-dock-host.js` | HOME, INSERT, ANNOTATE, RENDER, PARAMETRIC, VIEW, MANAGE, OUTPUT, ADDINS shelves | `#rightpanel`, existing right-panel children, ribbon tab metadata | Available as a panel organizer; contextual command-to-panel resolver is not implemented |
| `moncadAdvancedToolsPanel` | Inline advanced geometry module | Polygon, arc, move, rotate, scale, mirror, TRIM, EXTEND, OFFSET, FILLET, CHAMFER, STRETCH, BREAK, JOIN, LENGTHEN | Geometry objects, selection, coordinate transforms, history, render, dimensions and room-wall protection | Partial / needs validation |
| `moncadMeasurementPanel` | Inline measurement/dimension module | Units, precision, drawing scale, dimension style, smart and manual dimensions | Dimension model, selected geometry, render and dimension association helpers | Routed / needs validation |
| `moncadFloorPanel` | Inline building/floor module | Building name, floor selector, add/update/delete floors, floor elevations/heights | `moncadBuilding`, `elements`, active floor and floor assignment | Routed / needs validation |
| `moncadBuildingViewsPanel` | Inline building-view module | Plan, front/side elevation and section preview selection | Building model, renderer and section position | Partial; source labels previews conceptual |
| `moncadOpeningPanel` | Inline doors/windows module | Opening type, dimensions, sill, swing/direction, insert/update/delete | Selected wall/host, opening data, geometry and inspector | Routed / needs validation |
| `moncadZoneTools` | Inline Architecture Design Zones module | Drawing-type selector, furniture library entry, exterior/site features, room finish, print shortcut, reserved analysis area | Editor globals, `elements`, `selectedElements`, furniture library, `handleMenuAction()` | Mixed: several controls routed; drawing type is metadata/selection only; analysis remains placeholder |
| `moncadFashionWorkspace` | Inline Fashion Studio module | Garment type, fabric/color, measurements, sketch, draft history | Fashion canvas, fashion state, localStorage and canvas rendering | Partial / needs validation |
| `moncadPatternWorkspace` | Inline Fashion Pattern Development module | Pattern piece generation, basic set, delete, save, PNG export, cutting layout | Fashion measurements, pattern geometry helpers, pattern canvas, localStorage | Partial; production-grade pattern CAD and fit validation are not established |
| `moncadPriceLibraryModal` | `js/architecture/price-library.js` | Country/currency reference catalogue, project price overrides, CSV export | Static material catalogue, modal markup in editor, localStorage | Routed; user-entered prices are local; verified supplier feed/cloud sharing not connected |
| `moncadFloorPlanImport` | `js/geometry/recognition.js` | Analyze imported linework and run recognition tests | Imported drawing objects and recognition algorithms | Partial / non-destructive analysis only; not a DWG/DXF importer |
| `moncadDrawingPackageModal` | `moncad-drawing-generator.js` | Generate preliminary vector drawing package from project model | `window.moncadProjectModel`, `#moncadZoneTools`, room/floor geometry, optional basement intake/layout | Partial; generated sheets are preliminary and missing coordinated structural/MEP detail |
| Engineering Library modal | `moncad-engineering-library.js` | Reference catalogue and input-based preliminary calculations | `#moncadZoneTools`, user inputs, project model for exported record | Partial / reference-only; no certified engineering design |
| `moncadFoundationBasementModal` | `moncad-foundation-basement.js` | Site/project intake and engineering coordination checklist | `#moncadZoneTools`; optional attachment to drawing-package generation | Available as intake/checklist workflow; not a foundation design calculator |
| Basement layout modal (IDs prefixed `mbl_`) | `moncad-basement-layout.js` | Basement zones, access connections, ramp geometry/profile, concept plan and export | `window.moncadProjectModel`, user-entered dimensions and optional drawing-package attachment | Partial / conceptual; no code-compliance or structural assessment |

## 3. Architecture zone dependency correction

The previous workspace-control map marked `moncadSetArchitectureZoneUI` as not located. This inspection found its definition in the late inline **MONCAD Architecture Design Zones** block (around editor lines 29,200–29,300):

- `window.moncadSetArchitectureZoneUI = (z) => setZone(z || moncadArchitectureZone)`
- The zone navigation buttons call `setZone()`.
- Furniture Library delegates to `openFurnitureLibrary()` when available.
- The print preview shortcut delegates to `handleMenuAction("Print Drawing")`.
- Floor finish applies a selected finish color/name to selected room objects and triggers history, render and inspector refresh.
- Exterior feature buttons create simple pool, patio, driveway or tree objects in the shared `elements` collection, with `designZone: "exterior"`.
- The drawing-type selector updates `moncadDrawingType` and project status, but explicitly does not generate a separate specialized sheet.
- PDF and analysis areas contain explanatory placeholders; complete sheet setup and mapped geology/analysis are not connected.

**Correction:** Architecture zone switching is source-connected. It should no longer be labelled as an unresolved missing function. The drawing-type generation and analysis features remain incomplete.

## 4. External module contracts and dependencies

| File | Public API / entry point found | UI attachment | Important dependencies / limitations |
|---|---|---|---|
| `js/shared/tool-registry.js` | `window.MONCAD_TOOL_REGISTRY` with registration, lookup, list and summary methods | Loaded early before ribbon registration | Metadata/index only; does not implement command handlers |
| `js/shared/tool-dock-host.js` | Immediate DOM placement logic | Loaded near end of editor after dock creation | Moves `#moncadToolDock` into `#rightpanel`; no feature logic |
| `js/shared/official-emblem-loader.js` | Emblem loader | Loaded after the dock block | Branding asset concern only |
| `js/shared/welcome-fallback.js` | Welcome timeout fallback | Loaded from editor document | Startup fallback only |
| `js/geometry/recognition.js` | `window.moncadAnalyzeGeometry`, `window.moncadRunGeometryRecognitionTests` | Finds `#moncadFloorPlanImport` and attaches analysis/test controls | Non-destructive linework analysis; depends on imported/editor geometry context |
| `js/architecture/price-library.js` | Event-driven modal module | Uses `#moncadPriceLibraryModal` and `#openPriceLibrary` markup in editor | LocalStorage project overrides; reference prices intentionally remain unset without verified data |
| `moncad-drawing-generator.js` | `window.MoncadDrawingGenerator.generate()`, `runSelfTests()` | Adds generate-package button inside `#moncadZoneTools` | Requires `window.moncadProjectModel` with dimensions/floors/room geometry; outputs preliminary SVG sheets |
| `moncad-engineering-library.js` | `window.MoncadEngineeringLibrary` with catalogue, calculate, tests and open | Installs its entry button into `#moncadZoneTools` | Reference-only calculations and warnings; not a structural design/approval engine |
| `moncad-foundation-basement.js` | `window.MoncadFoundationBasement` with checklist, record, tests and open | Installs Foundation & Basement Pathway button into `#moncadZoneTools` | Creates intake/checklist; can attach record for later drawing-package generation |
| `moncad-basement-layout.js` | Module exposes its own modal workflow; public API should be confirmed from complete file tail before registry integration | Separate dynamically installed control; exact owner-button attachment requires final trace | Requires project model dimensions; concept zones/ramp/plan; attachment is optional and separate from generating package |

The four architecture/engineering modules are loaded late in this order:
1. `moncad-drawing-generator.js`
2. `moncad-engineering-library.js`
3. `moncad-foundation-basement.js`
4. `moncad-basement-layout.js`

Keep this load order unchanged until the complete cross-module references and startup timing are verified. In particular, the drawing generator consumes optional foundation intake and basement layout state, so the related modules must be available before users generate a package.

## 5. Fashion Studio ownership and trace status

- The base Fashion workspace is created by `moncadBuildFashionWorkspace()` and appended to the Fashion Studio host.
- Its source attaches input/change/click listeners for garment name/type, fabric, color, notes, sketch generation/clear/undo/export, and draft save/restore/delete.
- The Pattern Development workspace is created by `moncadBuildPatternWorkspace()` inside the base Fashion workspace.
- Its source attaches handlers for pattern generation, basic set generation, delete, save, export, cutting-layout preview/export and piece selection.
- Pattern geometry reads the six base measurement fields (bust, waist, hips, shoulder, sleeve and length) and creates editable pattern geometry in the current prototype.
- Fashion Studio controls are inserted progressively; the central registry MutationObserver detects dynamically added IDs. Registry discovery is not itself a full handler trace.
- Additional Fashion modules/sections (including grading, customer/fitting, showroom/collection and brand/package functionality) still require a control-by-control event-to-handler-to-data trace before their registry statuses can be upgraded.
- Browser localStorage is not cloud sync, immutable authorship proof, verified creator identity, secure access control or production-grade version history.

## 6. Cross-cutting services and ownership gaps

| Shared concern | Current source of truth | Risk / required decision |
|---|---|---|
| Project/building model | `window.moncadProjectModel` plus editor state | Define one documented schema and lifecycle; avoid modules creating incompatible parallel models |
| Drawing geometry | Editor inline globals and object shapes | Extract only after dependency/load-order mapping; do not move a coupled block wholesale |
| Selection and inspector | Editor globals and `updateInspector()` | A future contextual settings resolver must use the selected command/object and preserve current inspector behavior |
| Undo/history | Editor history functions and `recordProjectHistory()` | External modules that modify project geometry must use the same history contract or clearly remain separate project records |
| Rendering | `renderCanvas()`, building/fashion preview renderers, SVG sheet renderers | Distinguish interactive canvas, conceptual preview and export output |
| Persistence | Project save/import plus several feature-specific localStorage keys | Not a single transactional persistence service; cross-device sync and collaboration are not established |
| Units/measurement | Editor measurement settings, geometry scale and feature-specific numeric inputs | Establish one unit conversion contract before extracting geometry or engineering modules |
| Panel assignment | Dock shelf keyword/ID heuristics | Replace with explicit panel manifest after owners and control groups are reviewed |
| Command-to-panel routing | Generic `contextual-tool-settings` registry value | No reliable selected-command-to-specific-panel resolver; metadata must be added per command only after handler trace |
| Smart Builder zones | Architecture zone block + `moncadProjectModel` consumers | Zone switching works; specialized plan generation and shared coordinated model behavior remain incomplete |

## 7. Safe organization sequence

1. Keep current source files and script order stable.
2. Finish a complete external-module contract trace, including the basement-layout public API and exact UI install hook.
3. Trace the remaining Fashion modules and dynamic controls to their exact handlers and storage keys.
4. Build an explicit panel manifest containing panel ID, owner module, studio, command IDs, controls, dependencies and status.
5. Map each command to a panel only where a real settings workflow exists; do not assign all commands to a generic settings panel.
6. Resolve duplicate IDs and hidden/unreachable controls only after checking every selector, listener and script reference.
7. Plan extraction boundaries around shared contracts (project model, geometry, units, history, rendering and persistence).
8. After organization is complete, perform the planned systematic engineering validation. Until then, run only the minimal checks needed to ensure documentation/organization changes do not break the existing app.

## 8. What this pass changed

- Source code was not modified.
- No runtime or browser test was performed in this pass.
- This document adds a reviewed panel ownership and dependency map.
- The previous missing-function note for `moncadSetArchitectureZoneUI` is corrected based on its late inline definition.
- Production branch `main` was not changed and no deployment was requested.


## 9. Follow-up trace: basement API and Fashion Part 20

### Basement layout module contract confirmed

The full module tail confirms the public API:
- `window.MoncadBasementLayout` exposes `generatePlan`, `generateRampProfile`, `validate`, `validateConnections`, `findZoneOverlaps`, `calculateRampGeometry`, `selfTest` and `open`.
- It installs `#moncadBasementLayoutButton` into `#moncadZoneTools` and binds that button to `open()`.
- The generated layout is held in `window.moncadBasementLayout`; the user must explicitly attach it before the drawing generator consumes it.
- Its self-test covers footprint/zone validation, overlap detection, zone links and ramp geometry. The source logs these tests at startup, but this inspection did not execute them in a browser.
- The module is therefore a distinct, callable concept-geometry service with a UI entry point. It is not a building-code or structural compliance service.

### Fashion Part 20 control ownership traced

The Part 20 size/production section is still embedded in `editor.html`. Its controls include:
- Size profile selection and load/save/reset actions.
- Six measurement inputs: bust, waist, hips, shoulder, sleeve and garment length.
- From/to size selectors and a graded-copy action.
- Production metadata: style number, garment name, collection, designer, main fabric, lining, trims, notes and target production size.
- Production checklist, record save and JSON export.

Concrete event bindings found:
- `moncad20LoadSize` → `moncadPart20LoadSelectedSize()`
- `moncad20SaveProfile` → `moncadPart20SaveCurrentProfile()`
- `moncad20ResetProfile` → `moncadPart20ResetCurrentProfile()`
- `moncad20GradeButton` → `moncadPart20GradePatterns()`
- `moncad20SaveProduction` → `moncadPart20SaveProduction()`
- `moncad20ExportProduction` → `moncadPart20ExportProduction()`
- Size selector change updates the selected size/profile workflow.

**Assessment:** Part 20 is more than markup: its primary buttons have named handlers. Keep it at **routed / needs validation**, not production-ready. Grading mathematics, size-chart validity, pattern-piece transformation, persistence integrity and production pack completeness still need engineering review and test fixtures. The registry's MutationObserver only discovers these controls; it does not infer the above handler map.

### Remaining Fashion trace boundary

Part 21 begins a separate fabric/garment workspace with its own state and library inside the same large editor file. Continue tracing each later Fashion part by:
1. identifying its workspace root and control IDs;
2. listing each event listener and exact handler;
3. identifying the state object and storage key;
4. following any calls into the base Fashion measurements or pattern geometry;
5. recording export and data-integrity boundaries;
6. leaving registry status at `needs-validation` until the workflow is tested.

No source code was changed during this follow-up inspection.


## 10. Canonical Architecture Studio structure — user-confirmed

This is the intended information architecture for MONCAD. It supersedes the earlier ambiguous presentation of a standalone upper "2D" area beside a separate Architecture workspace. **This is an organization correction, not a restart or a request to discard existing features.**

### Main Architecture navigation

The Architecture Studio contains six primary sections, in this order:

1. **2D Drawing**
2. **Interior Design**
3. **Exterior Design**
4. **PDF & Printing**
5. **3D Viewer**
6. **Tutorials**

Fashion Studio and Learning Academy remain separate top-level destinations. The six sections above belong inside Architecture Studio.

### 2D Drawing section

The 2D Drawing section owns drawing creation, opening, importing, editing and technical drafting commands. The **Create New Drawing** control must retain a dropdown arrow on its right. Its menu must contain these drawing types, in this order:

| Drawing type | Intended status / behavior |
|---|---|
| Floor Plan | Existing selectable entry; route and actual creation workflow still require validation |
| Foundation Plan | Planned until its own coordinated drawing workflow is implemented |
| Side Elevation | Planned |
| Front Elevation | Planned |
| Section Drawing | Planned |
| Site Plan | Planned |
| Electrical Plan | Planned |
| Plumbing Plan | Planned |

The seven non-floor-plan entries must not be presented as implemented merely because their menu labels exist. Keep their **Planned** indication until each type has a real generation/editing workflow and validation evidence. Preserve existing control IDs and handlers while moving or grouping the controls.

### Responsibilities of the other five sections

| Section | Owns |
|---|---|
| Interior Design | Interior space planning and room use; furniture and fixtures; kitchens, bedrooms, bathrooms and living spaces; interior doors/partitions; flooring, ceilings, lighting, materials and finishes |
| Exterior Design | Building façades; exterior doors/windows; roof design; landscape/garden; driveways, paths and site surroundings; exterior materials and finishes |
| PDF & Printing | Sheet setup, paper size, orientation, scale, print/export, title blocks, owner and engineer fields, drawing identifiers/revisions/dates, multi-sheet packages, site maps and navigation plans |
| 3D Viewer | 3D building visualization, camera/navigation, rotate/pan/zoom, interior/exterior inspection, materials/textures, lighting and model views |
| Tutorials | Guided learning for MONCAD, 2D drafting, interior/exterior design, PDF/printing and 3D workflows |

These are ownership boundaries for organizing existing and future controls. A listed responsibility is not a claim that its complete implementation currently exists.

### Shared coordinated building model — core product requirement

All architectural drawing types and design views must ultimately read from and update a **single shared building/project model**, rather than maintaining unrelated copies of the same building.

Target dependency flow:

1. Project/site inputs and the initial floor plan establish the building geometry, dimensions, levels, rooms, walls and openings.
2. Foundation plans derive their building footprint and relevant geometry from the shared model, while requiring separately supplied geotechnical, loading, code and engineering inputs for design calculations.
3. Side/front elevations and section drawings derive from the same geometry, levels, openings and view/section definitions.
4. Site plans relate the building model to explicit site boundaries, orientation, access and site features.
5. Electrical and plumbing layouts reference the same rooms, walls, floors, openings and service locations, with their own discipline-specific objects and rules.
6. Interior and exterior design features attach to the relevant rooms, surfaces, building elements and site context.
7. The 3D Viewer visualizes the shared model; PDF & Printing publishes coordinated sheets and title-block metadata from it.
8. A change to a source object should mark dependent views, sheets and calculations for regeneration or update. The system must expose unresolved/stale dependencies rather than silently showing outdated output.

**Engineering boundary:** Automatic coordination and quantity recalculation are target requirements, not currently certified capabilities. Quantities must be derived from actual geometry/specifications and visibly disclose assumptions and waste allowances. Structural/foundation outputs must not imply code compliance or safety approval without the required site-specific data, applicable design checks and qualified engineer review. Site maps/navigation require real site/georeferencing inputs; do not invent coordinates or survey data.

### Existing source findings that must be preserved

The earlier workspace-control inspection found that the upper 2D workflow controls include Create New Drawing, existing-drawing actions and PDF actions, but did not find event wiring for `moncad2DWorkflowToggle`, `moncad2DCreateMenu`, `data-drawing-type` or `data-pdf-action`. It also found that only Floor Plan was enabled and the other drawing types were marked Planned. This is a source-level finding from the inspected version, not proof about a later browser/runtime state.

The earlier source inspection also found:
- File Open / Import and Edit Existing Drawing route to `#importProject`, which is JSON project import, not native DWG/DXF import.
- The Architecture zone selector updates drawing-type metadata but does not itself generate specialized drawing sheets.
- The 3D preview and building-view previews must not be described as full parametric solid/BIM modeling.
- The drawing generator currently produces preliminary vector sheets; it is not yet a complete coordinated structural/MEP drawing package.
- The Tool Settings dock is a panel host/organizer. It is not a complete command-specific settings resolver.

### Safe implementation order — no restart

1. Keep the existing editor, geometry, project data, external modules, command IDs and working handlers. Do not replace the application or rebuild features from zero.
2. Trace the current upper 2D controls and their actual source handlers against the latest branch before moving anything.
3. Create an explicit navigation/panel manifest for the six Architecture sections and assign each existing control to exactly one primary owner; shared controls may be referenced without duplicating their implementation.
4. Wire the Create New Drawing arrow/menu to explicit drawing-type actions. Preserve Planned states for incomplete drawing generators.
5. Map each drawing type to the shared project/building model and identify which source geometry, discipline objects, calculations and output sheets it depends on.
6. Reuse existing interior, exterior, PDF, 3D and tutorial functionality where it exists; list missing integrations separately.
7. Only after this ownership map is reviewed, reorganize the visible UI while preserving IDs, handlers and script order.
8. Run minimal regression checks for the organization changes. Defer comprehensive engineering validation until the agreed organization and dependency work is complete.

### User-confirmed decision

The user explicitly confirmed this six-section Architecture Studio hierarchy and the Create New Drawing dropdown contents above. Do not ask the user to redesign this structure again. Proceed by mapping and reusing the existing implementation, and ask only when a genuinely unresolved product decision blocks the next step.


## 11. Source-verification correction — 2D workflow wiring

A follow-up inspection of the current editor source on 2026-12-14 corrected the earlier broad statement in section 10 that the 2D workflow controls had no event wiring. The upper 2D workflow is present in `editor.html` and partially connected:
- Workflow toggle opens/closes the menu.
- Create New Drawing opens/closes its submenu.
- Floor Plan closes the menu, switches to Architecture and opens the existing drawing-creation modal.
- Edit New Drawing switches to Architecture and leaves the current geometry intact, displaying a continue-editing status.
- Edit Existing Drawing and Import Existing Drawings both open the existing DXF import/edit modal.
- Import PDF submenu opens a PDF reference modal and dispatches import/edit/extract/convert/page/calibration actions to existing controls. These are partial workflows and must not be represented as full PDF-to-CAD conversion or complete PDF editing.

The seven non-floor-plan drawing type entries remain disabled and marked Planned. The separately injected Architecture zone navigation currently has four buttons (2D Floor Plan, Interior Design, Exterior & Landscape, Materials); its drawing-type selector changes project metadata/status but does not generate specialized sheets.

**Corrected assessment:** The upper workflow is not markup-only. It is an existing partially routed workflow and must be retained and migrated under the user-confirmed **2D Drawing** section. The separate Architecture zone row is the duplicate navigation presentation to reorganize. Preserve the existing IDs, handlers, modal contracts and script order during the move. See section 9 of `WORKSPACE_CONTROL_MAP.md` for the detailed event-to-handler table.

Source inspection only; no application code or browser behavior was changed/tested in this correction.
