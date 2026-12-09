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
