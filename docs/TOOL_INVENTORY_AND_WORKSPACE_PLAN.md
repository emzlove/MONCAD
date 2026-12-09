# MONCAD Tool Inventory and Workspace Organization Plan

**Inspected:** 2026-12-09  
**Repository:** emzlove/MONCAD  
**Branch:** moncad-v5-development  
**Editor blob inspected:** aac23b18e144c8274aa64aeebc421b4a5c1a2590

## Safety

This is a source-level inventory, not a browser certification. No editor UI or production files were changed during this audit. Keep `main` protected; all future work stays on `moncad-v5-development` unless the user explicitly approves a release. Keep `index.html` and `editor.html` filenames stable because the welcome page launches `editor.html?devTesting=1`.

## Source inventory

The inspected `editor.html` contains:
- 1,669,491 characters.
- 55 script tags: 46 inline blocks and 9 external references.
- 772 HTML ID declarations, 771 unique IDs (duplicate ID: `moncad-toolbar-tool-dock-v1`).
- 15 ribbon groups and 206 command entries.
- 162 command IDs with the `planned-` prefix.

External scripts in current load order:
1. `js/shared/official-emblem-loader.js`
2. `js/shared/welcome-fallback.js`
3. `js/geometry/recognition.js`
4. `js/architecture/price-library.js`
5. `moncad-drawing-generator.js`
6. `moncad-engineering-library.js`
7. `moncad-foundation-basement.js`
8. `moncad-basement-layout.js`
9. `js/shared/tool-dock-host.js`

Inline responsibilities cover application foundation/ribbon/canvas, studio switching, drawing and selection, history and project management, dimensions, layers, architecture objects, visualization, materials, annotations, advanced modify commands, sheets/export, measurement settings, multi-floor/building model, doors/windows/furniture, and Fashion Studio modules (design, patterns, grading, preview, production, portfolio, custom orders, showroom, branding/packaging). Later blocks include compatibility patches and overrides. Preserve load order; do not mechanically split or reorder blocks.

The older inline-script inventory document says 51 inline blocks/four external scripts. This current source scan counts 46 inline blocks/nine external references. Refresh the older inventory after any later source changes.

## Current ribbon groups

| Ribbon group | Entries |
|---|---:|
| File & Drawing | 14 |
| Draw | 21 |
| Modify | 19 |
| Selection & Layers | 23 |
| Annotation & Dimensions | 17 |
| Blocks & Components | 11 |
| Architecture Objects | 12 |
| Spaces & Structure | 11 |
| Sections, Elevations & Details | 9 |
| 3D Modelling & Visualisation | 20 |
| Parametric & Constraints | 11 |
| References & Project | 10 |
| Measurement & Engineering | 10 |
| Layout, Print & Publish | 9 |
| Collaboration & Utilities | 9 |
| **Total** | **206** |

The ribbon is dynamically built by `buildRibbon()` from `toolGroups`. These 206 entries are command-menu entries, not 206 completed tools. In particular, 162 have a `planned-` ID, but that prefix is not a reliable implementation status by itself.

### Current command groups and source-backed labels

- **File & Drawing:** New Drawing, Open / Import, Save Drawing, Save As, Recover Work, Import DWG / DXF, Export DWG / DXF, Audit Drawing, Purge Unused, Drawing Units, Drawing Properties, Version History, Export PNG, Print Drawing.
- **Draw:** Line, Rectangle, Circle, Arc, Curve, Polygon, Double Line, Polyline, 3D Polyline, Ellipse, Spline, Construction Line, Ray, Point, Donut, Helix, Boundary, Region, Hatch, Gradient, Revision Cloud.
- **Modify:** Move, Copy, Rotate, Scale / Resize, Mirror, Delete / Erase, Stretch, Offset, Trim, Extend, Fillet, Chamfer, Array, Break, Join, Explode, Align, Lengthen, Reverse.
- **Selection & Layers:** Select, Selection / Groups, Layer Manager, Grid Snap, Element Properties, Clipboard, Window / Crossing, Lasso / Fence, Quick Select / Filters, Group / Ungroup, Isolate / Hide, End Isolation, Endpoint Snap, Midpoint Snap, Center Snap, Intersection Snap, Perpendicular Snap, Tangent Snap, Parallel / Tracking, Ortho / Polar, Dynamic Input, Match Properties, Layer States.
- **Annotation & Dimensions:** Horizontal Dimension, Vertical Dimension, Aligned Dimension, Auto 4 Sides, Text / Notes, Multiline Text, Leader / Multileader, Tables, Angular Dimension, Radius Dimension, Diameter Dimension, Arc Length Dimension, Ordinate Dimension, Baseline / Continue, Dimension Styles, Text Styles / Fields, Spell Check.
- **Blocks & Components:** Blocks / Components, Furniture Library, Bedroom, Dining, Kitchen, Create Block, Write / Export Block, Block Editor, Attributes, Dynamic Blocks, Symbol Catalog.
- **Architecture Objects:** Wall, Door, Window, Door / Window Assembly, Opening, Curtain Wall, Slab, Roof, Ceiling Grid, Object Styles, Style Manager, Coordinate System / UCS.
- **Spaces & Structure:** Room, Stairs, Column, Space Object, Space Boundaries, Space Evaluation, Railings, Structural Members, Column / Structural Grid, Mass Elements, Area / Room Data.
- **Sections, Elevations & Details:** Section, Elevation, Callouts, Detail Components, Keynotes, Legends, Tags / Title Marks, AEC Dimensions, Hatch / Masking.
- **3D Modelling & Visualisation:** 3D Preview, Modeling Tools, Box / Cylinder, Sphere / Cone, Extrude / Presspull, Revolve, Sweep / Loft, Union, Subtract, Intersect, Slice / Section, Shell / Thicken, Visual Styles, Materials / Textures, Lights / Cameras / Render, Orbit View, Pan View, Zoom In, Zoom Out, Fit Drawing.
- **Parametric & Constraints:** Constraints, Coincident, Parallel, Perpendicular, Tangent, Horizontal / Vertical, Equal / Fix, Dimensional Constraints, Parameters Manager, Layout Curves / Grids, Anchors.
- **References & Project:** Reference Manager, Attach DWG / Xref, Attach Image / PDF, Reload / Detach, Clip Reference, Project Manager, Project Navigator, Constructs / Levels, Divisions, Project Standards.
- **Measurement & Engineering:** Measure / Inquiry, Distance, Area, Angle / Radius, Point ID / Coordinates, Entity Information, Mass Properties, Quick Measure, Space / Area Evaluation, Engineering Diagnostics.
- **Layout, Print & Publish:** Layout / Sheets, Publish / Export, Print Preview, Batch Publish, Paper Space / Viewports, Page Setup, Plot Styles / Preview, Export PDF, Sheet Sets / Packages.
- **Collaboration & Utilities:** Collaboration, Drawing Compare, Markup / Review, Revision Notes, Shared Views, Data Links, Cleanup / Audit, Express Tools, Command Search.

### Status-routing mismatch to correct

The current `commandStatus()` marks any `planned-*` command as planned except a short partial list: `planned-layers`, `planned-snap`, `planned-properties`, `planned-zoom-in`, `planned-zoom-out`, and `planned-fit`.

Source inspection shows explicit routes also exist for:
- `planned-polyline`: starts a polyline drawing workflow.
- `planned-styles`: opens the style manager.
- Zoom/fit commands: have view handlers.
- Layer manager, grid snap and properties: have partial handlers.

Therefore, button status metadata is not synchronized with actual dispatch logic. A central command registry must become the single source of truth for command ID, label, studio, category, handler, settings panel, dependencies and implementation state. Do not infer working behavior from a label, prefix or CSS class.

Eight Smart Builder entries are added dynamically: Smart Wall Builder, Smart Room Builder, Smart Openings, Foundation Builder, Structural Grid, Quantity Takeoff, Material Estimator and Building Wizard. All eight currently use planned IDs and fall through to the generic planned-command message; they are not implemented workflows.

## Architecture Studio inventory

### Existing source paths / command routes
- New/open/save/save-as/recover/version history.
- Line, rectangle, circle, arc, curve, polygon and double-line.
- Select, move, copy, rotate, scale/resize, mirror and erase/delete.
- OFFSET, TRIM, EXTEND, FILLET and CHAMFER.
- Horizontal, vertical, aligned and automatic four-side dimensions.
- Pan and 3D-style preview.
- Furniture library and room/furniture categories.
- Wall, room, door, window, stairs and column.
- PNG export, SVG sheet export, print/save as PDF, project JSON import/export and BOM workbook export paths.

The advanced modify panel separately exposes Polygon, Arc, Move, Rotate, Scale, Mirror, Trim, Extend, Offset, Fillet, Chamfer, Stretch, Break, Join and Lengthen. It currently lives in the right-side panel, separate from the ribbon Modify group. Bring settings and command entry into one contextual Modify workspace rather than maintaining competing selectors.

### Existing architecture modules
- `moncad-drawing-generator.js`: validates the available project model and generates vector SVG sheets from supplied dimensions/room geometry; structural and MEP sheets remain pending without approved inputs.
- `moncad-engineering-library.js`: guarded reference templates and preliminary screening aids, not certified structural design.
- `moncad-foundation-basement.js`: project-data capture and foundation/basement coordination checklist; does not size or approve foundations.
- `moncad-basement-layout.js`: concept basement zone geometry, validation and overlap checking; not structural design.

### Gaps to keep visible
- Native DWG/DXF import/export, full editability, audit and purge are not completed ribbon workflows.
- Coordinated floor/foundation/roof/elevation/section/site/electrical/plumbing sheet generation is incomplete.
- Smart Builder's eight automation buttons are planned placeholders.
- Structural/foundation outputs need site-specific inputs and qualified engineer review.
- Current 3D preview is a visualization workflow, not a complete parametric solid modeler. Extrude, revolve, sweep/loft, boolean operations, shell and true 3D editing are planned.
- QS controls exist in parts of the UI, but geometry-linked takeoff and adjustable waste allowance are incomplete.

## Fashion Studio inventory

Nine substantial inline feature sections exist:
1. Fashion Studio and garment design.
2. Pattern development and cutting.
3. Pattern grading and size charts.
4. Fashion 3D-style visualization and fabric/color workflows.
5. Production and cost estimation.
6. Portfolio and collection management.
7. Customer measurements and custom orders.
8. Showroom and digital lookbook.
9. Fashion branding and packaging.

Visible control families include sketch guides, garment template generation, sketch undo/clear/export, draft save/restore/delete, pattern piece/basic-set generation, pattern export, cutting layout, measurement profile load/save/reset, graded-copy generation, front/back/side preview, rotate/zoom/reset, colorway save/delete, production costing, materials, cutting lists, manufacturing orders, collection/product management, portfolio export/print, customer measurements and branding/showroom actions.

This breadth does not prove production-grade pattern CAD. Seam/stitch/cut correctness, allowances, grading mathematics, measurement-driven fit, 2D-to-3D simulation, authorship/security and export reliability remain to be implemented or validated.

## Shared interface observations

Current UI elements include:
- Architecture, Fashion and Learning Academy studio switcher.
- Nine ribbon tabs: Home, Insert, Annotate, Render, Parametric, View, Manage, Output and Add-ins.
- Smart Builder area with Architectural/Fashion/Tutorial navigation and zones: 2D Drawings, Interior Design, Exterior & Landscape, PDF & Printing, Analysis & Engineering Reports.
- Right-side properties panel hosting many feature-specific panels.
- Left toolbar, quick-access buttons, command search, grid/snap controls and tool-dock host.
- Project save/import/export and history functions.

The same feature families are spread across ribbon, left toolbar, right panel, Smart Builder strip, modals and dynamic tool dock. The interface is therefore not yet a clean, unified, discoverable workspace. Retain the current “planned tools” warning on Smart Builder until those commands are actually implemented.

## Proposed destination workspace

### Shared top bar
Project (New/Open/Save/Save As/Recover/Version History), Undo/Redo, supported Import/Export, View (Zoom/Pan/Fit), studio switcher, command search and status/help.

### Architecture Studio
1. **Home / Drafting:** Select, Line, Polyline, Wall, Rectangle, Circle, Arc, Curve, Polygon; grid, Ortho, snaps and units.
2. **Modify:** Move, Copy, Rotate, Mirror, Scale, Erase, Offset, Trim, Extend, Fillet, Chamfer, Join, Break, Stretch, Lengthen; one contextual settings panel.
3. **Architecture:** Rooms, walls, doors, windows, openings, slabs, stairs, columns, roof, ceiling, component library, materials and properties.
4. **Annotate & Measure:** Linear/horizontal/vertical/aligned/four-side/manual dimensions, text, notes, leaders, symbols, units, precision and scale.
5. **Building & Engineering:** Smart Builder, floors, envelope, site/basement layout, guarded foundation/structural references, future coordinated MEP, QS and visible waste allowance.
6. **3D Model & Visualize:** Existing 3D-style preview; true solid modeling clearly marked planned until implemented; later materials, textures, lighting and rendering.
7. **Sheets & Output:** Supported plans/elevations/sections/site sheets and verified SVG/PDF/PNG workflows; DWG/DXF only when reliable.

### Fashion Studio
1. Design & Sketch.
2. Technical Flats.
3. Measurements & Fit.
4. Pattern Development (pieces, seam/stitch/cut lines, allowances, grainlines, notches, cutting layout).
5. Grading & Production (size charts, XS–XXL, production records, materials and costing).
6. 3D Garment Preview (mannequin, garment fit, material simulation, colorways, camera).
7. Collection & Portfolio (collections, products, customer orders, showroom/lookbook, exports).
8. Creator & File Protection (draft history, metadata, watermark, verification and download controls after secure backend support).

### Shared contextual properties
One consistent panel should expose selected-tool options, selected-object properties, layers, measurement settings and relevant library controls. Avoid duplicating feature panels across unrelated areas.

## Command states

Use explicit registry states:
- **Available:** connected to a real user workflow; may still need engineering validation.
- **Partial:** a usable subset exists, but the full expected workflow is incomplete.
- **Planned:** no active implementation is connected.
- **Needs integration:** supporting code/panel exists but is not correctly connected to the workspace.
- **Needs validation:** implementation exists but lacks required browser/data-integrity evidence.

A button or function existing in source is not enough to label a tool Available. Registry fields: stable ID, label, studio/category, handler/module API, contextual settings, state, dependencies and test reference.

## Safe implementation order

1. Build a central command registry from existing `toolGroups` and feature-panel controls; reconcile status metadata first.
2. Organize ribbon and contextual settings around the destination workspace; preserve current command IDs and handlers.
3. Consolidate duplicate/hidden entry points only after confirming each handler and replacement path.
4. Install missing tools in dependency order; do not add decorative buttons. A tool is available only when handler, settings, state, undo/redo and save/export implications are connected.
5. Extract cohesive code modules gradually, preserving APIs and initialization order. Do not mechanically split the large canvas core or reorder override patches.
6. After organization and installation, begin systematic feature validation. Until then, run only minimum regression checks needed to ensure organization changes do not break existing behavior.

## Immediate next milestone

**Create the central command registry and reconcile ribbon status metadata.** This is the safest first implementation step: it makes the tool surface measurable without rewriting the editor or moving geometry code. Then reorganize the workspace using the registry while preserving existing IDs and handlers.

## Evidence boundary

This audit is source-based. It does not establish which panels are visible at every viewport, whether every click succeeds in a complete workflow, whether 3D/fashion/import-export/QS/authentication/persistence meet production requirements, or whether generated drawings are construction-ready. Record browser evidence before upgrading any tool's status.


## 12. Central registry implementation progress (2026-12-09)

The first central registry milestone has now been added on the development branch:

- New module: `js/shared/tool-registry.js`.
- The module registers the existing ribbon command groups and the eight Smart Builder commands without replacing their existing command handlers.
- `editor.html` loads the registry before the main ribbon script and uses registry statuses when rendering command buttons.
- Ribbon buttons now carry registry metadata attributes for studio, category and declared implementation state.
- Fashion Studio buttons are discovered by ID pattern. A MutationObserver also discovers controls inserted later by Fashion Studio initialization blocks, without changing their event listeners.
- Discovered Fashion controls remain `needs-validation` until their individual event bindings and complete workflows are traced. The registry does not assume that a visible button is a working feature.
- Registry API: `registerRibbon`, `registerDomControls`, `get`, `getStatus`, `list` and `summary`.

### Verification evidence

- Source validation workflow passed for the registry module and editor source.
- Browser smoke workflow passed with an added assertion that the registry loads, contains Architecture and Fashion entries, and attaches metadata to ribbon buttons.
- This is a registry-loading and inventory-discovery check only. It does not certify each registered command's engineering behavior.
- The initial registry browser assertion exposed that Fashion Studio creates many controls dynamically after the ribbon initializes. The registry was updated to observe those later DOM insertions; the subsequent browser run passed.
- No production branch changes were made. Continue to keep `main` unchanged and do not promote this work without explicit approval.

### Next registry milestone

Expand the registry from button discovery to a reviewed manifest of every feature panel and command handler, including the Fashion modules. Trace each command to its actual event listener/function and contextual settings panel, then correct the status from `needs-validation` only when the evidence supports it. After that, the registry can drive the unified Architecture/Fashion workspace navigation and contextual settings layout.
