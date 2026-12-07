# MONCAD Toolbar Inventory and Layout Audit

**Status:** Working baseline audit — review required  
**Repository:** `emzlove/MONCAD`  
**Branch:** `moncad-v5-development`  
**Scope:** Standard AutoCAD command families + AutoCAD Architecture toolset families  
**Audit rule:** A visible button or non-placeholder identifier is not proof that its command works. Functional status requires browser testing against defined acceptance criteria.

## 1. Purpose and decisions already agreed

MONCAD's toolbar is to be arranged before further CAD command implementation.

User-approved design direction:
- Use standard AutoCAD and AutoCAD Architecture as the reference baseline.
- Keep command groups together in a compact top toolbar/ribbon.
- Do not make users open a long right-hand panel to find ordinary drawing tools.
- Do not hide major command families behind a category/tab switch as the final desktop arrangement.
- Keep the drawing canvas as large as practical.
- Support touch-sized controls and responsive wrapping on iPad/tablet screens.
- Keep this work on `moncad-v5-development`; do not merge or deploy to `main` without approval.

## 2. Important source inspection finding

The current `editor.html` contains multiple historical, competing ribbon CSS systems. The later rules still include category tabs, a selected-category panel, horizontal scrolling, and overrides that hide/show different toolbar systems. Therefore the current source is not yet a clean, verified implementation of the agreed all-groups-visible layout.

Examples found in the current stylesheet:
- `#ribbon .ribbon-tabs` uses a tab strip with horizontal scrolling.
- `#ribbon .ribbon-panel[hidden]` is hidden in some rules, while other later rules force panels visible.
- A legacy `.cad-ribbon-group` system hides buttons after the fourth item in some groups.
- Later CSS re-enables the tab/panel system.
- The right properties panel is explicitly styled as a visible, fixed-width panel in a later workspace stylesheet.

**Action:** do not add another override layer yet. Consolidate the toolbar structure and CSS only after the inventory and grouping are reviewed.

## 3. Existing MONCAD toolbar — static code inventory

The latest inspected development-branch source contains **27 groups and 59 button entries**. This is a source-code count, not a count of working commands.

| Existing group | Button entries | Initial classification |
|---|---:|---|
| Draw | 14 | Existing entries; each needs functional verification |
| Modify | 6 | Existing entries; each needs functional verification |
| Advanced Modify | 5 | Includes Trim, Extend, Offset, Fillet, Chamfer; behavior not certified |
| Selection & Groups | 1 | Placeholder |
| Clipboard | 1 | Placeholder |
| Layers | 1 | Placeholder |
| Object Snap | 1 | Placeholder |
| Properties | 1 | Placeholder |
| Dimensions | 4 | Existing entries; each needs functional verification |
| Annotation & Text | 1 | Placeholder |
| Constraints & Parameters | 1 | Placeholder |
| Blocks & Components | 5 | Group exists; some entries are placeholder/planned |
| References | 1 | Placeholder |
| 3D Modeling | 1 | Placeholder |
| Modeling | 1 | Placeholder |
| Navigation & View | 4 | Group exists; zoom/view actions require verification |
| Orbit | 1 | Placeholder |
| Visual Styles | 1 | Placeholder |
| Lights & Render | 1 | Placeholder |
| UCS | 1 | Placeholder |
| Styles | 1 | Placeholder |
| Utilities | 1 | Placeholder |
| Express Tools | 1 | Placeholder |
| Project Management | 1 | Placeholder |
| Collaboration | 1 | Placeholder |
| Layout & Sheets | 1 | Placeholder |
| Output & Publishing | 1 | Placeholder |
| **Total** | **59** | **27 groups** |

Current broad count from the code review:
- **24 of 59** entries use `planned-*` placeholder identifiers.
- **35 of 59** entries use non-placeholder identifiers.
- The 35 non-placeholder entries are **not** certified as functional. They remain **needs verification** until tested.
- A group containing several labels is not necessarily a complete implementation of the corresponding AutoCAD command family.

### 3.1 Known current Draw entries

Line, Rectangle, Circle, Arc, Curve, Polygon, Double Line, Wall, Room, Door, Window, Stairs, Column, Select.

### 3.2 Known current Modify entries

Move, Rotate, Copy, Resize, Mirror, Delete.

### 3.3 Known current Advanced Modify entries

Trim, Extend, Offset, Fillet, Chamfer.

### 3.4 Known current Dimensions entries

Horizontal, Vertical, Aligned, Auto 4 Sides.

### 3.5 Known current Blocks & Components entries

Blocks/Components, Furniture Library, Bedroom, Dining, Kitchen.

### 3.6 Known current Navigation & View entries

Pan View, Zoom In, Zoom Out, Fit Drawing.

## 4. Standard AutoCAD baseline command-family checklist

This is a practical baseline checklist of major command families and representative commands, not a claim that every AutoCAD command, system variable, Express Tool, add-in, or version-specific feature has been enumerated.

### A. Drawing and file management
- New, Open, Save, Save As, Close
- Drawing tabs and multiple open drawings
- Recover, Drawing Recovery Manager
- Audit, Recover, Purge
- Drawing properties, units, limits, templates
- Import, export, and supported interchange formats

### B. Draw and geometry creation
- Line, Polyline, 3D Polyline, Construction Line/Ray, Multiline
- Circle, Arc, Rectangle, Polygon, Ellipse
- Spline, Point, Donut, Helix
- Boundary and Region
- Hatch and Gradient
- Revision cloud
- Sketch/freehand where supported

### C. Modify geometry
- Move, Copy, Rotate, Scale, Stretch, Mirror
- Offset, Trim, Extend
- Fillet, Chamfer
- Array (rectangular, polar, path)
- Break, Join, Explode
- Lengthen, Align, Reverse
- Pedit and object conversion
- Delete/Erase

### D. Selection and grouping
- Select, window/crossing selection
- Quick Select, selection filters
- Group, ungroup
- Isolate objects, hide objects, end isolation
- Selection cycling
- Similar-object selection
- Named selection sets where supported

### E. Layers and object properties
- Layer Properties Manager
- Create, rename, delete layers
- On/off, freeze/thaw, lock/unlock
- Layer isolate/unisolate
- Layer states and restore
- Set current layer
- Match layer
- Color, linetype, lineweight, transparency
- Properties palette, Quick Properties
- Match Properties

### F. Precision and drafting aids
- Object snaps: endpoint, midpoint, center, node, quadrant, intersection, extension, insertion, perpendicular, tangent, nearest, apparent intersection, parallel
- Object snap tracking
- Ortho, Polar Tracking
- Grid, snap, dynamic input
- Coordinate entry: absolute, relative, polar
- Units and precision controls
- Temporary tracking and reference points

### G. Annotation and text
- Text, MText
- Text styles
- Leaders, multileaders
- Multileader styles
- Tables and table styles
- Fields
- Spell check
- Text find/replace and alignment utilities

### H. Dimensions
- Linear, aligned, angular
- Radius, diameter, arc length
- Ordinate
- Baseline, continue
- Jogged dimensions where supported
- Dimension styles
- Dimension edit, reassociate, inspect
- Dimension variables and tolerances

### I. Blocks and attributes
- Create block, insert block
- Write block/export block
- Block editor and in-place block editing
- Redefine block
- Dynamic blocks and parameters/actions
- Attributes, attribute definition/editing
- Attribute extraction and management
- Tool palettes/content libraries

### J. External references and underlays
- External References palette
- Attach/detach/reload/unload/bind
- DWG references
- Image references
- PDF underlay
- DGN underlay
- Clip and adjust references
- Path management and reference status

### K. Parametric tools
- Geometric constraints
- Dimensional constraints
- Constraint settings and display
- Parameters manager
- Infer constraints and constraint editing

### L. Inquiry and measurement
- Distance, area, radius, angle
- Point ID and coordinate inspection
- List/entity data
- Quick Measure
- Mass properties
- Measure/measure geometry
- Drawing and object diagnostics

### M. View and navigation
- Pan, Zoom In/Out, Zoom Extents/Fit, Zoom Window
- 2D navigation and 3D orbit
- Named views and View Manager
- Viewports and viewport controls
- UCS and UCS management
- ViewCube/navigation bar equivalents
- Visual styles and display settings

### N. 3D modelling and solids
- Box, cylinder, sphere, cone, wedge, torus
- Extrude, Presspull, Revolve, Sweep, Loft
- Union, Subtract, Intersect
- Slice, Section, Shell, Thicken
- 3D Move, Rotate, Align, Mirror, Array
- Solid editing and conversion
- Surface and mesh tools where in scope

### O. Materials, lighting, cameras and rendering
- Material browser/assignment
- Material mapping and texture controls
- Lights and light properties
- Cameras and camera views
- Visual styles
- Render settings and rendering output

### P. Layout and output
- Model/layout tabs
- Paper space and viewports
- Page setup and plot styles
- Plot/print preview
- Plot and batch publish
- PDF export and supported vector output
- Sheet sets and drawing package management

### Q. Compare, collaboration and utilities
- Drawing compare
- Markup/import markup
- Shared views or equivalent review links
- Drawing history/versioning
- Data links
- Cleanup and drawing utilities
- Express Tools (separate sub-inventory required)
- Customization, aliases, tool palettes and command search

## 5. AutoCAD Architecture baseline tool-family checklist

Architecture tools are not simply standard CAD buttons with architectural labels. Many are style-driven objects with object properties, relationships, documentation, and schedules.

### A. Architectural objects
- Walls and wall styles
- Curtain walls and curtain wall units
- Doors and door styles
- Windows and window styles
- Door/window assemblies
- Openings
- Slabs and slab styles
- Roofs and roof slabs
- Ceiling grids
- Stairs and stair towers
- Railings

### B. Spaces and room planning
- Spaces and space styles
- Space boundaries
- Space evaluation
- Area calculations and room data
- Space layouts
- Display themes / colour-fill plans

### C. Structural and building elements
- Structural members
- Columns and column grids
- Structural framing tools
- Mass elements and mass groups
- Convert mass elements to solids and supported reverse conversions

### D. Architectural documentation and detailing
- AEC dimensions
- Sections and elevations
- Section/elevation callouts
- Detail components and detail component manager
- Keynotes, leaders, text, legends
- Title marks and drawing annotations
- Hatching, gradients, masking blocks
- Shrink-wrap and other documentation helpers

### E. Scheduling and data
- Property sets and property data
- Tags and schedule tags
- Schedule tables
- Door, window, wall and other object schedules
- Property Data Browser
- Renumber tools
- Data extraction and reporting

### F. Project structure and coordination
- Project Navigator
- Constructs
- Levels
- Divisions
- Project standards and drawing management
- External reference coordination

### G. Architecture tool catalog categories
- Architectural Object Tools
- Drafting Tools
- Helper Tools
- Measurement Tools
- Modeling Tools
- Parametric Layout and Anchoring Tools
- Scheduling and Reporting Tools
- Visualization tools/catalogs

## 6. Initial comparison: what MONCAD visibly covers versus baseline

| Baseline family | Current MONCAD coverage seen in toolbar | Audit result |
|---|---|---|
| Draw / geometry | Draw group with 14 entries | Partial; many geometry primitives absent from known list |
| Modify | Modify + Advanced Modify, 11 entries | Partial; many transform/edit commands not listed |
| Selection | Selection & Groups | Placeholder; command coverage missing |
| Clipboard | Clipboard | Placeholder |
| Layers | Layers | Placeholder |
| Precision aids | Object Snap | Placeholder; no full snap/tracking/coordinate control inventory yet |
| Properties | Properties | Placeholder |
| Annotation | Annotation & Text | Placeholder |
| Dimensions | 4 dimension entries | Partial; dimension families/styles/editing missing |
| Hatching | Not identified as a dedicated group | Missing from current group list |
| Blocks / attributes | Blocks & Components, 5 entries | Partial; attributes, editor, WBLOCK, dynamic blocks not established |
| External references | References | Placeholder |
| Parametric | Constraints & Parameters | Placeholder |
| Inquiry / measurement | Utilities / planned measurement entry | Placeholder / incomplete |
| View / navigation | Navigation & View, Orbit, UCS | Partial; multiple entries are placeholders |
| 3D solids | 3D Modeling and Modeling | Placeholder / incomplete |
| Materials / render | Visual Styles, Lights & Render | Placeholder |
| Layout / output | Layout & Sheets, Output & Publishing | Placeholder |
| Collaboration / compare | Collaboration | Placeholder |
| Architecture objects | Wall, Room, Door, Window, Stairs, Column | Partial; style-driven object behavior and other object families not established |
| Architecture spaces | Room is present | Partial; space boundaries, evaluation, themes and data absent |
| Architecture detailing | No complete section/elevation/detail/schedule family identified | Missing / not established |
| Architecture project data | Project Management | Placeholder |
| Architecture tool catalog | Furniture Library and component shortcuts | Partial; no complete catalog/tool palette equivalent established |

## 7. Proposed top-level MONCAD toolbar groups for review

The following 15 groups are the proposed organization for the compact, always-visible top ribbon. These are organizational headings, not a statement that every listed command has already been implemented.

1. **File & Drawing** — New, Open, Save, Save As, Recover, Audit, Purge, Import/Export
2. **Draw** — 2D primitives, curves, boundaries, hatches
3. **Modify** — Move, Copy, Rotate, Scale, Stretch, Mirror, Offset, Trim, Extend, Fillet, Chamfer, Array, Break, Join
4. **Selection & Layers** — Selection modes, groups, isolation, layers, object properties, snaps and drafting aids
5. **Annotation & Dimensions** — Text, leaders, tables, dimensions, styles
6. **Blocks & Components** — Blocks, attributes, reusable symbols, component libraries
7. **Architecture Objects** — Walls, doors, windows, openings, curtain walls, slabs, roofs, ceilings
8. **Spaces & Structure** — Rooms/spaces, stairs, railings, columns, structural members, grids
9. **Sections, Elevations & Details** — Sections, elevations, callouts, detail components, keynotes, legends, schedules
10. **3D Modelling & Visualisation** — Solids, surfaces, massing, materials, lights, cameras, render
11. **Parametric & Constraints** — Geometric/dimensional constraints, parameters, layout curves/grids, anchors
12. **References & Project** — DWG/PDF/image references, project navigator, constructs, levels, divisions
13. **Measurement & Engineering** — Distance, area, point ID, mass properties, space evaluation, engineering inquiries
14. **Layout, Print & Publish** — Sheets, paper space, viewports, page setup, plot, PDF and drawing packages
15. **Collaboration & Utilities** — Compare, markup, review, drawing history, data links, cleanup, Express Tools

**Layout rule:** On desktop, these groups should be visible together in one top ribbon without a category-tab switch. Use compact icon clusters, short captions, group separators and sensible wrapping. On narrower tablet/mobile widths, allow the ribbon to wrap vertically rather than hiding commands in a long right-side panel. We must check the resulting canvas height and touch target sizes in a real browser.

## 8. Required status vocabulary

Every command in the detailed audit must use one of these statuses:

- **Missing** — no corresponding MONCAD toolbar entry or workflow identified.
- **Placeholder** — a button exists but is explicitly a planned/stub item.
- **Present — needs verification** — a non-placeholder entry exists, but no complete test has established correct behavior.
- **Working — tested** — passed a documented test in the target browser.
- **Out of scope / later phase** — deliberately excluded from the current release, with reason recorded.

Do not label a command "complete" because its icon is visible or its click handler opens a dialog.

## 9. Toolbar acceptance criteria before CAD function work resumes

1. All approved top-level groups are visible together in the desktop top toolbar.
2. No category tab is required to reveal a major command group.
3. Ordinary CAD commands are not hidden in a tall right-side properties panel.
4. The ribbon does not require horizontal scrolling on the agreed desktop test viewport.
5. The ribbon wraps cleanly at tablet widths and remains touch-usable.
6. Group labels and icons remain readable; no important buttons are silently hidden by CSS.
7. The drawing canvas remains usable and receives the available remaining height.
8. Properties/inspector controls can be opened when needed without permanently consuming the workspace.
9. Browser screenshots are reviewed at desktop and tablet widths before layout approval.
10. No changes are deployed to the public `main` branch until the user explicitly approves.

## 10. Next audit steps

1. Enumerate the exact current button IDs and labels from the development-branch source.
2. Expand the baseline checklist into individual command rows and map each to a MONCAD entry or mark it missing.
3. Identify which Architecture tools need native object models, style systems, schedules, or project data rather than simple drawing primitives.
4. Present the mapped checklist and proposed 15-group layout for user review.
5. Only after approval, consolidate the ribbon HTML/CSS into one authoritative implementation.
6. Verify the layout with actual browser screenshots before starting CAD command-function implementation.

## 11. Reference sources

Autodesk documentation consulted for this baseline:
- AutoCAD 2026 Basics and ribbon / command-window overview: https://help.autodesk.com/view/ACD/2026/ENU/?guid=GUID-5B6347C1-B458-4336-AB2A-C16AF161B755
- AutoCAD 2026 Foundations workflow: https://help.autodesk.com/view/ACD/2026/ENU/?contextId=ACD_FOUNDATIONS_LANDING
- AutoCAD Architecture 2026 Help: https://help.autodesk.com/view/ARCHDESK/2026/ENU/
- AutoCAD Architecture tool catalog categories: https://help.autodesk.com/cloudhelp/2026/ENU/AutoCAD-Architecture/files/GUID-9A13F593-27C1-4150-88D0-3B89F79FDE25.htm
- AutoCAD Architecture tool palettes: https://help.autodesk.com/cloudhelp/2026/ENU/AutoCAD-Architecture/files/GUID-91E5C61F-F1CC-4390-AE83-D6549F9E0275.htm
- AutoCAD Architecture styles: https://help.autodesk.com/cloudhelp/2026/ENU/AutoCAD-Architecture/files/GUID-BBEF10AC-3C40-4AEA-97C5-957DDA128E48.htm
- AutoCAD Architecture schedules: https://help.autodesk.com/cloudhelp/2026/ENU/AutoCAD-Architecture/files/GUID-77F8B132-6A45-483B-AB92-AD3BD5D47660.htm
- AutoCAD Architecture design workflow: https://help.autodesk.com/cloudhelp/2026/ENU/AutoCAD-Architecture/files/GUID-87E95B64-8B25-4C3F-B401-4270B2F38ACE.htm

This audit is an initial command-family baseline. It is not a claim of a complete one-for-one inventory of every Autodesk command or every version-specific tool.


## 12. Placeholder entries identified in the current toolbar source

The current static review identified these 24 planned/stub entries (labels are normalized for readability; exact internal IDs should be captured in the next source-mapping pass):

1. Selection
2. Clipboard
3. Layer Manager
4. Grid Snap
5. Element Properties
6. Text / Notes
7. Constraints
8. Blocks / Components placeholder
9. Reference Manager
10. Modeling Tools
11. Zoom In
12. Zoom Out
13. Fit Drawing
14. Orbit
15. Visual Styles
16. Lighting / Render
17. UCS
18. Style Manager
19. Measure / Inquiry
20. Express Tools
21. Project Manager
22. Collaboration
23. Layout / Sheets
24. Publish / Export

These are counted as **Placeholder**, not as working tools. The other 35 toolbar entries are **Present — needs verification** until their handlers and drawing behavior are individually tested. This label count is a static source review and should be reconciled against exact IDs during the next mapping pass.


## 13. Exact current toolbar ID mapping (source inspection)

The current `toolGroups` array was read directly from `editor.html` on `moncad-v5-development`. The following table lists every button tuple in that array. "Needs verification" means a non-placeholder dispatch path exists, but the command has not yet passed a recorded browser acceptance test.

| Group | Button label | Tool ID | Static source status |
|---|---|---|---|
| Draw | Line | `line` | Present — needs verification |
| Draw | Rectangle | `rectangle` | Present — needs verification |
| Draw | Circle | `circle` | Present — needs verification |
| Draw | Arc | `advanced-arc` | Present — needs verification |
| Draw | Curve | `curve` | Present — needs verification |
| Draw | Polygon | `advanced-polygon` | Present — needs verification |
| Draw | Double Line | `double-line` | Present — needs verification |
| Draw | Wall | `wall` | Present — needs verification |
| Draw | Room | `room` | Present — needs verification |
| Draw | Door | `door` | Present — needs verification |
| Draw | Window | `window` | Present — needs verification |
| Draw | Stairs | `stairs` | Present — needs verification |
| Draw | Column | `column` | Present — needs verification |
| Draw | Select | `select` | Present — needs verification |
| Modify | Move | `move` | Present — needs verification |
| Modify | Rotate | `rotate` | Present — needs verification |
| Modify | Copy | `copy` | Present — needs verification |
| Modify | Resize | `resize` | Present — needs verification |
| Modify | Mirror | `mirror` | Present — needs verification |
| Modify | Delete | `delete` | Present — needs verification |
| Advanced Modify | Trim | `geometry-trim` | Present — needs verification |
| Advanced Modify | Extend | `geometry-extend` | Present — needs verification |
| Advanced Modify | Offset | `geometry-offset` | Present — needs verification |
| Advanced Modify | Fillet | `geometry-fillet` | Present — needs verification |
| Advanced Modify | Chamfer | `geometry-chamfer` | Present — needs verification |
| Selection & Groups | Selection / Groups | `planned-selection` | Placeholder — generic planned-command fallback |
| Clipboard | Clipboard | `planned-clipboard` | Placeholder — generic planned-command fallback |
| Layers | Layer Manager | `planned-layers` | Present — needs verification; opens/builds a layer-manager UI, not yet certified as a complete layer system |
| Object Snap | Grid Snap | `planned-snap` | Present — needs verification; toggles a snap flag, not a complete object-snap suite |
| Properties | Element Properties | `planned-properties` | Present — needs verification; opens inspector UI, not yet certified for all object properties |
| Dimensions | Horizontal | `dim-horizontal` | Present — needs verification |
| Dimensions | Vertical | `dim-vertical` | Present — needs verification |
| Dimensions | Aligned | `dim-aligned` | Present — needs verification |
| Dimensions | Auto 4 Sides | `auto-dimension` | Present — needs verification |
| Annotation & Text | Text / Notes | `planned-annotation` | Placeholder — generic planned-command fallback |
| Constraints & Parameters | Constraints | `planned-constraints` | Placeholder — generic planned-command fallback |
| Blocks & Components | Blocks / Components | `planned-blocks` | Placeholder — generic planned-command fallback |
| Blocks & Components | Furniture Library | `furniture` | Present — needs verification |
| Blocks & Components | Bedroom | `bedroom` | Present — needs verification |
| Blocks & Components | Dining | `dining` | Present — needs verification |
| Blocks & Components | Kitchen | `kitchen` | Present — needs verification |
| References | Reference Manager | `planned-references` | Placeholder — generic planned-command fallback |
| 3D Modeling | 3D Preview | `view3D` | Present — needs verification |
| Modeling | Modeling Tools | `planned-modeling` | Placeholder — generic planned-command fallback |
| Navigation & View | Pan View | `pan` | Present — needs verification |
| Navigation & View | Zoom In | `planned-zoom-in` | Present — needs verification; zoom handler exists |
| Navigation & View | Zoom Out | `planned-zoom-out` | Present — needs verification; zoom handler exists |
| Navigation & View | Fit Drawing | `planned-fit` | Present — needs verification; fit-to-drawing handler exists |
| Orbit | Orbit View | `planned-orbit` | Placeholder — generic planned-command fallback |
| Visual Styles | Visual Styles | `planned-visual-styles` | Placeholder — generic planned-command fallback |
| Lights & Render | Lighting / Render | `planned-render` | Placeholder — generic planned-command fallback |
| UCS | Coordinate System | `planned-ucs` | Placeholder — generic planned-command fallback |
| Styles | Style Manager | `planned-styles` | Present — needs verification; opens/builds style-manager UI, not yet certified as a complete style system |
| Utilities | Measure / Inquiry | `planned-inquiry` | Placeholder — generic planned-command fallback |
| Express Tools | Express Tools | `planned-express` | Placeholder — generic planned-command fallback |
| Project Management | Project Manager | `planned-project-manager` | Placeholder — generic planned-command fallback |
| Collaboration | Collaboration | `planned-collaboration` | Placeholder — generic planned-command fallback |
| Layout & Sheets | Layout / Sheets | `planned-layout` | Placeholder — generic planned-command fallback |
| Output & Publishing | Publish / Export | `planned-output` | Placeholder — generic planned-command fallback |

### 13.1 Corrected static counts

- Total entries: **59**.
- Generic planned-command placeholders: **17**.
- Planned-prefix entries with a basic handler/UI action: **7** (Layers, Grid Snap, Properties, Zoom In, Zoom Out, Fit Drawing, and Style Manager).
- Non-`planned-*` IDs: **35**.
- Entries that require functional testing: **42** (35 non-placeholder IDs + 7 basic-handler entries). No entry is currently labelled Working — tested by this static source audit.

**Important correction to the earlier summary:** 24 entries have a `planned-*` ID prefix, but only 17 currently fall through to the generic "planned for a future stage" message. Seven `planned-*` entries have specific handlers. This means the earlier 24-placeholder count was an overstatement of true generic placeholders. The table above is the more precise classification.

### 13.2 Generic placeholder behavior

For the 17 generic planned IDs, `activateTool()` reaches the `tool.startsWith("planned-")` fallback and displays a future-development message. They are visible toolbar entries, but not implemented command workflows.

### 13.3 Basic handler does not equal engineering completion

- Grid Snap currently toggles a shared snap-enabled flag. It is not the full AutoCAD object snap system (endpoint, midpoint, center, intersection, perpendicular, tangent, tracking, and related modes).
- Layer Manager and Style Manager open/build UI sections. Their complete CRUD, object association, persistence, standards, and project-wide behavior still need verification.
- Element Properties opens an inspector. Each object type's editable properties and geometry synchronization still need testing.
- Zoom In/Out and Fit Drawing have view handlers, but touch, wheel, bounds, and mixed-geometry cases need browser testing.
- Trim, Extend, Offset, Fillet and Chamfer have geometry-tool activation dispatch. Correct geometric results, edge cases, precision, undo/redo, and object relationships are not certified by the presence of these handlers.

## 14. Individual command gaps to map next

The following baseline commands have no dedicated matching button identified in the current 59-entry `toolGroups` array. Some may exist in menus, keyboard shortcuts, or other parts of the application; they are marked **not present in the current toolbar array**, not automatically absent from the whole application.

### Standard drawing and editing
- Polyline, 3D Polyline, Xline/Ray, Multiline
- Ellipse, Spline, Point, Donut, Helix
- Boundary, Region, Hatch, Gradient, Revision Cloud
- Stretch, Scale, Array, Break, Join, Explode, Lengthen, Align, Reverse

### Selection, layers and precision
- Quick Select, Filter, Group/Ungroup, Isolate/Hide, Selection Cycling
- Layer create/rename/delete, freeze/thaw, lock/unlock, isolate, states
- Full object snap modes, object snap tracking, Ortho, Polar Tracking
- Grid spacing, coordinate entry modes, dynamic input, units and precision
- Match Properties, Match Layer, color/linetype/lineweight/transparency controls

### Annotation and dimensions
- Text/MText, text styles, leaders, multileaders and styles, tables, fields
- Angular, radius, diameter, arc-length, ordinate, baseline and continue dimensions
- Dimension styles, dimension editing/reassociation and tolerances

### Blocks and references
- Create/insert/edit block, Block Editor, WBLOCK, dynamic blocks
- Attribute definitions/editing/extraction and attribute manager
- Attach/detach/reload/unload/bind references
- Image references, PDF/DGN underlays, clipping and path management

### Parametric, inquiry and 3D
- Geometric and dimensional constraint commands and parameter manager
- Distance, area, point ID, list, mass properties, Quick Measure
- Box, cylinder, sphere, cone, wedge, torus, extrusion, presspull, revolve, sweep, loft
- Union, subtract, intersect, slice, section, shell, thicken and solid editing
- Materials, mapping, lights, cameras, render settings
- UCS controls, named views, viewport controls, view manager

### Architecture-specific
- Curtain walls and curtain wall units
- Openings, door/window assemblies, roof slabs, ceiling grids, railings
- Space boundaries, space evaluation, display themes and space data
- Structural members and column grids
- AEC dimensions, section/elevation callouts, detail components, keynotes, legends
- Property sets, tags, schedule tables, schedule data browsing and renumbering
- Project Navigator, constructs, levels, divisions and project standards
- Layout curves/grids and object/node/cell/volume anchors

These gaps are candidates for toolbar placement and phased implementation. Before calling any command "missing from MONCAD entirely", inspect menu definitions, keyboard shortcuts, event handlers and related modules.


## 15. App-wide menu and shortcut cross-check

A command absent from the `toolGroups` array may still be exposed elsewhere in the editor. The current `menuDefinitions` and `handleMenuAction()` were inspected to avoid incorrectly marking menu-accessible workflows as wholly absent.

### File menu entries found
- New Project
- Open / Import MONCAD Drawing
- Edit Existing Drawing
- Save Project
- Save As Project
- Export Project File
- Rename Project
- Duplicate Project
- Manage Projects
- Version History
- Recover Work
- Export Drawing PNG
- Print Drawing

The source has dispatch paths for project creation/save/save-as/export/rename/duplicate/manage/version-history/recovery, plus drawing import/export/print paths. These workflows still require individual end-to-end testing, including persistence, file compatibility, and failure recovery.

### Edit menu entries found
- Undo
- Redo
- Copy
- Duplicate
- Delete
- Select All

Undo/redo and duplicate/delete have code paths. "Copy" and "Select All" are listed in the menu, but the inspected `handleMenuAction()` does not contain dedicated branches for these labels; the generic fallback reports the menu action. They must therefore be treated as **menu entries without a verified command implementation**, not as working tools.

### View menu entries found
- Zoom In
- Zoom Out
- Fit Drawing
- Show Grid
- Show Snap

The view menu contains these entries. The current `handleMenuAction()` does not show dedicated branches for every one of these exact labels in the inspected handler; the separate toolbar IDs for zoom and fit have handlers. Menu wiring must be verified independently.

### Architecture menu entries found
- Rooms
- Walls
- Doors
- Windows
- Stairs
- Furniture Library
- Materials

The handler has a broad architecture route that switches to the Architecture studio; individual menu entries are not all shown to dispatch to their named object-creation workflows. Do not assume that the presence of these labels means each menu item creates the corresponding object.

### Tools menu entries found
- Drawing Tools
- Dimensions
- Layers
- Room Recognition
- Cost Estimate

The inspected handler contains a generic fallback for several of these names; dedicated end-to-end actions are not established from the menu source alone.

### Keyboard shortcuts found
- Ctrl/Cmd+Z: Undo
- Ctrl/Cmd+Y or Ctrl/Cmd+Shift+Z: Redo
- Ctrl/Cmd+D: Duplicate selected object

These shortcuts are implemented in a keydown handler that ignores typing inside form fields. They still need browser testing across supported platforms and input methods.

**Audit implication:** keep two separate maps:
1. **Toolbar inventory** — what appears in the command ribbon.
2. **Application command inventory** — what is actually available through menus, shortcuts, panels, and other workflows.

A menu label is not evidence of a working command; its dispatch path and outcome must be tested.


## 16. Representative AutoCAD command-by-command comparison

This is the first one-to-one command mapping against the current toolbar. Status is about the **toolbar entry**, not proof that the command is functionally equivalent to Autodesk's implementation.

| Reference command / capability | MONCAD toolbar match | Status |
|---|---|---|
| LINE | Line | Present — needs verification |
| PLINE | No dedicated entry | Missing from current toolbar |
| CIRCLE | Circle | Present — needs verification |
| ARC | Arc (`advanced-arc`) | Present — needs verification |
| RECTANG | Rectangle | Present — needs verification |
| POLYGON | Polygon (`advanced-polygon`) | Present — needs verification |
| ELLIPSE | No dedicated entry | Missing from current toolbar |
| SPLINE | Curve is not assumed equivalent | Missing as a verified equivalent |
| XLINE / RAY | No dedicated entry | Missing from current toolbar |
| MLINE | Double Line is not assumed equivalent | Missing as a verified equivalent |
| HATCH / GRADIENT | No dedicated entry | Missing from current toolbar |
| BOUNDARY / REGION | No dedicated entry | Missing from current toolbar |
| MOVE | Move | Present — needs verification |
| COPY | Copy | Present — needs verification |
| ROTATE | Rotate | Present — needs verification |
| SCALE | Resize is not assumed equivalent to scale | Missing as a verified equivalent |
| STRETCH | No dedicated entry | Missing from current toolbar |
| MIRROR | Mirror | Present — needs verification |
| OFFSET | Offset | Present — needs verification |
| TRIM | Trim | Present — needs verification |
| EXTEND | Extend | Present — needs verification |
| FILLET | Fillet | Present — needs verification |
| CHAMFER | Chamfer | Present — needs verification |
| ARRAY | No dedicated entry | Missing from current toolbar |
| BREAK | No dedicated entry | Missing from current toolbar |
| JOIN | No dedicated entry | Missing from current toolbar |
| EXPLODE | No dedicated entry | Missing from current toolbar |
| ERASE | Delete | Present — needs verification; semantics must be checked |
| LAYER | Layer Manager | Present — needs verification; basic UI only established |
| LAYISO / LAYUNISO | No dedicated entry | Missing from current toolbar |
| Layer States | No dedicated entry | Missing from current toolbar |
| MATCHPROP | No dedicated entry | Missing from current toolbar |
| OSNAP modes | Grid Snap toggle only | Partial; full object snap suite missing |
| ORTHO / POLAR | No dedicated entry | Missing from current toolbar |
| TEXT / MTEXT | Text / Notes generic planned entry | Placeholder |
| MLEADER / LEADER | No dedicated entry | Missing from current toolbar |
| TABLE | No dedicated entry | Missing from current toolbar |
| DIMLINEAR | Horizontal dimension | Present — needs verification |
| DIMVERTICAL | Vertical dimension | Present — needs verification |
| DIMALIGNED | Aligned dimension | Present — needs verification |
| DIMANGULAR | No dedicated entry | Missing from current toolbar |
| DIMRADIUS / DIMDIAMETER | No dedicated entry | Missing from current toolbar |
| DIMARC / DIMORDINATE | No dedicated entry | Missing from current toolbar |
| DIMBASELINE / DIMCONTINUE | No dedicated entry | Missing from current toolbar |
| DIMSTYLE | No dedicated entry | Missing from current toolbar |
| BLOCK / INSERT / BEDIT | Blocks / Components generic planned entry | Placeholder |
| WBLOCK | No dedicated entry | Missing from current toolbar |
| Attribute definition/editing | No dedicated entry | Missing from current toolbar |
| XREF | Reference Manager generic planned entry | Placeholder |
| PDF / image underlay | No dedicated entry | Missing from current toolbar |
| DIST / AREA / ID / LIST | Measure / Inquiry generic planned entry | Placeholder |
| MASSPROP | No dedicated entry | Missing from current toolbar |
| BOX / CYLINDER / SPHERE | Modeling Tools generic planned entry | Placeholder |
| EXTRUDE / PRESSPULL / REVOLVE | No dedicated entry | Missing from current toolbar |
| SWEEP / LOFT | No dedicated entry | Missing from current toolbar |
| UNION / SUBTRACT / INTERSECT | No dedicated entry | Missing from current toolbar |
| UCS | Coordinate System generic planned entry | Placeholder |
| VIEW / named views | Navigation & View partially covers pan/zoom/fit | Partial |
| LAYOUT / PAGESETUP / PLOT | Layout and Publish entries are planned placeholders | Placeholder |
| PUBLISH | Publish / Export planned entry | Placeholder |

### 16.1 Architecture command-family comparison

| Architecture tool family | MONCAD toolbar match | Status |
|---|---|---|
| Walls | Wall | Present — needs verification; style/cleanup behavior unverified |
| Doors | Door | Present — needs verification; wall attachment and fit rules need testing |
| Windows | Window | Present — needs verification; wall attachment and fit rules need testing |
| Rooms / spaces | Room | Present — needs verification; not proof of full AEC Space object/data workflow |
| Stairs | Stairs | Present — needs verification; code does not establish full stair standards/constraints |
| Columns | Column | Present — needs verification |
| Curtain walls / units | No dedicated entry | Missing from current toolbar |
| Openings / door-window assemblies | No dedicated entry | Missing from current toolbar |
| Slabs / roofs / roof slabs / ceiling grids | No dedicated entry | Missing from current toolbar |
| Railings | No dedicated entry | Missing from current toolbar |
| Structural members / column grids | No dedicated entry | Missing from current toolbar |
| Space boundaries / evaluation / display themes | No dedicated entry | Missing from current toolbar |
| AEC dimensions / callouts / title marks | No dedicated entry | Missing from current toolbar |
| Detail components / keynotes / legends | No dedicated entry | Missing from current toolbar |
| Property sets / tags / schedules | No dedicated entry | Missing from current toolbar |
| Project Navigator / constructs / levels / divisions | Project Manager generic planned entry | Placeholder |
| Layout curves/grids and anchors | No dedicated entry | Missing from current toolbar |

### 16.2 Interpretation

- "Missing from current toolbar" means no dedicated command entry was found in the current `toolGroups` array. A separate menu, module, or future workflow may still exist.
- "Partial" means MONCAD has a related feature, but it is not a full equivalent of the reference command family.
- "Present — needs verification" means a corresponding button and dispatch path exist, but geometry correctness, precision, persistence, undo/redo, touch interaction, and error handling have not been certified.
- The command list is representative and will be expanded in later passes for full command-reference coverage, including Express Tools and less-common specialist commands.


## 17. Complete proposed toolbar command map — 15 groups

This section is the working command-placement blueprint. It deliberately separates (a) an entry visible in the current toolbar, (b) a menu/workflow elsewhere in the editor, and (c) a command family not yet identified in the inspected source. "Missing" here means **not identified in the current toolbar inventory**; it does not prove that no code or partial workflow exists elsewhere in the application.

Status key used in this map:
- **Present — needs verification:** a matching current toolbar entry exists, but it has not passed a recorded browser test.
- **Present elsewhere — needs verification:** a menu or other editor workflow is visible in source, but it is not a toolbar command and is not certified.
- **Partial / needs verification:** only a narrower or simplified version is identified.
- **Placeholder:** a toolbar entry exists but currently routes to generic planned/future behavior.
- **Missing from toolbar:** no matching toolbar entry identified in the current source.
- **Later phase:** intentionally deferred until the core 2D/architecture workflow is stable.

### Group 1 — File & Drawing
| Command / action | Current mapping | Status / note |
|---|---|---|
| New project/drawing | File menu: New Project | Present elsewhere — needs verification |
| Open/import MONCAD drawing | File menu: Open / Import MONCAD Drawing | Present elsewhere — needs verification |
| Edit existing drawing | File menu: Edit Existing Drawing | Present elsewhere — needs verification |
| Save / Save As | File menu: Save Project, Save As Project; header save action | Present elsewhere — needs verification |
| Export project file | File menu: Export Project File | Present elsewhere — needs verification |
| Rename / duplicate / manage projects | File menu entries | Present elsewhere — needs verification |
| Version history / recover work | File menu entries | Present elsewhere — needs verification |
| Export drawing PNG / print | File menu entries | Present elsewhere — needs verification |
| Close drawing / drawing tabs / multiple open drawings | No equivalent confirmed in inspected toolbar/menu list | Missing from toolbar; verify broader app |
| Audit / Purge / drawing diagnostics | No dedicated command identified | Missing from toolbar |
| Drawing units / precision / limits / templates / drawing properties | No dedicated command identified | Missing from toolbar |
| DWG/DXF and other interchange-format import/export matrix | Import/export labels exist, supported formats not established | Partial / needs verification |

### Group 2 — Draw
| Command | Current mapping | Status / note |
|---|---|---|
| Line | Line — `line` | Present — needs verification |
| Rectangle | Rectangle — `rectangle` | Present — needs verification |
| Circle | Circle — `circle` | Present — needs verification |
| Arc | Arc — `advanced-arc` | Present — needs verification |
| Curve | Curve — `curve` | Present — needs verification; not assumed to equal a full spline tool |
| Polygon | Polygon — `advanced-polygon` | Present — needs verification |
| Double line | Double Line — `double-line` | Present — needs verification; compare with MLINE behavior |
| Polyline / 3D polyline | No dedicated entry identified | Missing from toolbar |
| Ellipse / spline | No dedicated equivalent identified | Missing from toolbar |
| Construction line / ray / point / donut / helix | No dedicated entries identified | Missing from toolbar |
| Boundary / region | No dedicated entries identified | Missing from toolbar |
| Hatch / gradient / revision cloud | No dedicated entries identified | Missing from toolbar |
| Sketch/freehand | No dedicated entry identified | Later phase / scope decision |

### Group 3 — Modify
| Command | Current mapping | Status / note |
|---|---|---|
| Move | Move — `move` | Present — needs verification |
| Copy | Copy — `copy` | Present — needs verification |
| Rotate | Rotate — `rotate` | Present — needs verification |
| Scale | Resize — `resize` | Partial / needs verification; percentage resize is not assumed to equal full CAD SCALE |
| Stretch | No dedicated entry identified | Missing from toolbar |
| Mirror | Mirror — `mirror` | Present — needs verification |
| Offset | Offset — `geometry-offset` | Present — needs verification |
| Trim | Trim — `geometry-trim` | Present — needs verification; true geometric trimming is not certified |
| Extend | Extend — `geometry-extend` | Present — needs verification; true geometric extension is not certified |
| Fillet / Chamfer | `geometry-fillet` / `geometry-chamfer` | Present — needs verification |
| Array (rectangular / polar / path) | No dedicated entry identified | Missing from toolbar |
| Break / Join / Explode | No dedicated entries identified | Missing from toolbar |
| Lengthen / Align / Reverse / PEDIT | No dedicated entries identified | Missing from toolbar |
| Erase/Delete | Delete — `delete` | Present — needs verification |

### Group 4 — Selection & Layers
| Command | Current mapping | Status / note |
|---|---|---|
| Basic select | Select — `select` | Present — needs verification |
| Selection modes / groups | Selection / Groups — `planned-selection` | Placeholder |
| Window / crossing / fence / lasso selection | No individual modes certified | Missing / needs verification |
| Quick Select / filters / select similar / cycling | No dedicated entries identified | Missing from toolbar |
| Group / ungroup / isolate / hide / end isolation | Not established by the single placeholder | Missing / needs verification |
| Clipboard copy/cut/paste | Clipboard — `planned-clipboard`; Edit menu has Copy label | Placeholder / menu copy path needs verification |
| Layer manager | Layer Manager — `planned-layers` | Partial handler/UI; layer CRUD, states and persistence not certified |
| Layer on/off, freeze/thaw, lock/unlock, isolate, states | Not individually identified | Missing / needs verification |
| Object properties | Element Properties — `planned-properties` | Partial inspector UI; full editable properties and geometry sync not certified |
| Match Properties / Quick Properties | No dedicated entries identified | Missing from toolbar |
| Grid snap | Grid Snap — `planned-snap` | Partial toggle only; not a complete object-snap system |
| Endpoint/midpoint/center/intersection/perpendicular/tangent snaps | No complete snap suite identified | Missing from toolbar |
| Ortho / Polar / tracking / dynamic input / coordinate entry | No dedicated controls identified | Missing from toolbar |

### Group 5 — Annotation & Dimensions
| Command | Current mapping | Status / note |
|---|---|---|
| Horizontal dimension | Horizontal — `dim-horizontal` | Present — needs verification |
| Vertical dimension | Vertical — `dim-vertical` | Present — needs verification |
| Aligned dimension | Aligned — `dim-aligned` | Present — needs verification |
| Auto 4 Sides | Auto 4 Sides — `auto-dimension` | Present — needs verification |
| Text / multiline text | Text / Notes — `planned-annotation` | Placeholder |
| Text styles / fields / spell check / find-replace | No dedicated entries identified | Missing from toolbar |
| Leader / multileader and styles | No dedicated entries identified | Missing from toolbar |
| Tables / table styles | No dedicated entries identified | Missing from toolbar |
| Angular / radius / diameter / arc length / ordinate dimensions | No dedicated entries identified | Missing from toolbar |
| Baseline / continued / jogged dimensions | No dedicated entries identified | Missing from toolbar |
| Dimension styles, tolerances, reassociation and editing | No dedicated entries identified | Missing from toolbar |

### Group 6 — Blocks & Components
| Command | Current mapping | Status / note |
|---|---|---|
| Block/component manager or insert | Blocks / Components — `planned-blocks` | Placeholder |
| Furniture library | Furniture Library — `furniture` | Present — needs verification |
| Bedroom / Dining / Kitchen component shortcuts | `bedroom`, `dining`, `kitchen` | Present — needs verification |
| Create block / redefine / edit block | No complete workflow established | Missing / needs verification |
| Write block / export block | No dedicated entry identified | Missing from toolbar |
| Attributes / attribute definition / edit / extraction | No dedicated entries identified | Missing from toolbar |
| Dynamic blocks / parameters / actions | No dedicated entries identified | Later phase |
| Searchable managed symbol/content catalog | Furniture shortcuts exist; full catalog governance not established | Partial / needs verification |

### Group 7 — Architecture Objects
| Command | Current mapping | Status / note |
|---|---|---|
| Wall | Wall — `wall` | Present — needs verification |
| Door | Door — `door` | Present — needs verification |
| Window | Window — `window` | Present — needs verification |
| Curtain wall / curtain wall unit | No dedicated entry identified | Missing from toolbar |
| Door/window assembly / opening | No dedicated entries identified | Missing from toolbar |
| Slab / slab style | No dedicated entry identified | Missing from toolbar |
| Roof / roof slab | No dedicated entry identified | Missing from toolbar |
| Ceiling / ceiling grid | No dedicated entry identified | Missing from toolbar |
| Wall, door and window styles; object relationships and cleanup | Not established by visible basic tools | Missing / needs verification |

### Group 8 — Spaces & Structure
| Command | Current mapping | Status / note |
|---|---|---|
| Room | Room — `room` | Present — needs verification |
| Stairs | Stairs — `stairs` | Present — needs verification |
| Column | Column — `column` | Present — needs verification |
| Space object / space style / boundaries | Room is not assumed to equal full AEC Space behavior | Partial / missing advanced space workflow |
| Space evaluation / area data / display themes | No dedicated entries identified | Missing from toolbar |
| Railings / stair towers | No dedicated entries identified | Missing from toolbar |
| Structural members / framing | No dedicated entries identified | Missing from toolbar |
| Column grids / structural grids | No dedicated entries identified | Missing from toolbar |
| Mass elements / mass groups | No dedicated entries identified | Later phase |

### Group 9 — Sections, Elevations & Details
| Command | Current mapping | Status / note |
|---|---|---|
| Section generation / section callout | No dedicated entry identified | Missing from toolbar |
| Elevation generation / elevation callout | No dedicated entry identified | Missing from toolbar |
| Detail views / detail components / detail manager | No dedicated entries identified | Missing from toolbar |
| Keynotes / keynote legends / detail legends | No dedicated entries identified | Missing from toolbar |
| AEC dimensions / architectural annotations | Only basic horizontal, vertical and aligned dimensions identified | Partial |
| Tags / title marks / drawing annotation objects | No dedicated entries identified | Missing from toolbar |

### Group 10 — 3D Modelling & Visualisation
| Command | Current mapping | Status / note |
|---|---|---|
| 3D Preview | 3D Preview — `view3D` | Present — needs verification |
| Modeling Tools | Modeling Tools — `planned-modeling` | Placeholder |
| Primitive solids (box, cylinder, sphere, cone, wedge, torus) | No individual tools identified | Missing from toolbar |
| Extrude / Presspull / Revolve / Sweep / Loft | No dedicated entries identified | Missing from toolbar |
| Union / Subtract / Intersect | No dedicated entries identified | Missing from toolbar |
| Slice / Section / Shell / Thicken / solid edit | No dedicated entries identified | Missing from toolbar |
| Surface / mesh modeling | No dedicated entries identified | Later phase |
| Visual styles | Visual Styles — `planned-visual-styles` | Placeholder |
| Materials / textures / mapping | Architecture menu includes Materials; full material system not established | Partial / needs verification |
| Lights / cameras / render | Lighting / Render — `planned-render` | Placeholder |

### Group 11 — Parametric & Constraints
| Command | Current mapping | Status / note |
|---|---|---|
| Constraints entry | Constraints — `planned-constraints` | Placeholder |
| Geometric constraints (coincident, parallel, perpendicular, tangent, etc.) | No individual tools identified | Missing from toolbar |
| Dimensional constraints / parameter manager | No dedicated entries identified | Missing from toolbar |
| Constraint settings / infer constraints / edit constraints | No dedicated entries identified | Missing from toolbar |
| Parametric layout curves / grids / anchors | No dedicated entries identified | Missing from toolbar; Architecture-specific scope |

### Group 12 — References & Project
| Command | Current mapping | Status / note |
|---|---|---|
| Reference manager | Reference Manager — `planned-references` | Placeholder |
| Attach/detach/reload/unload references | No dedicated entries identified | Missing from toolbar |
| DWG references / image references / PDF underlays | No dedicated entries identified | Missing from toolbar |
| Clip / adjust references / path status | No dedicated entries identified | Missing from toolbar |
| Project manager | Project Manager — `planned-project-manager` | Placeholder |
| Project Navigator / constructs / levels / divisions | No dedicated entries identified | Missing from toolbar |
| Project standards / coordination | No dedicated entries identified | Later phase |

### Group 13 — Measurement & Engineering
| Command | Current mapping | Status / note |
|---|---|---|
| Measure / Inquiry | Measure / Inquiry — `planned-inquiry` | Placeholder |
| Distance / area / radius / angle | No dedicated verified command identified | Missing from toolbar |
| Point ID / coordinate inspection / entity list | No dedicated entries identified | Missing from toolbar |
| Quick Measure / measure geometry | No dedicated entries identified | Missing from toolbar |
| Mass properties | No dedicated entry identified | Missing from toolbar |
| Room/space area evaluation | Room exists; full evaluated area workflow not established | Partial |
| Engineering diagnostics / quantity inquiry | No dedicated entries identified | Later phase; define validated calculations first |

### Group 14 — Layout, Print & Publish
| Command | Current mapping | Status / note |
|---|---|---|
| Layout / Sheets | Layout / Sheets — `planned-layout` | Placeholder |
| Publish / Export | Publish / Export — `planned-output` | Placeholder |
| Print drawing | File menu: Print Drawing | Present elsewhere — needs verification |
| Export drawing PNG | File menu: Export Drawing PNG | Present elsewhere — needs verification |
| Model/layout tabs / paper space / viewports | No dedicated entries identified | Missing from toolbar |
| Page setup / plot styles / print preview | No dedicated entries identified | Missing from toolbar |
| PDF export / vector output / batch publish | General export labels exist; exact formats/workflow not established | Partial / needs verification |
| Sheet sets / drawing package management | No dedicated entries identified | Missing from toolbar |

### Group 15 — Collaboration & Utilities
| Command | Current mapping | Status / note |
|---|---|---|
| Collaboration | Collaboration — `planned-collaboration` | Placeholder |
| Drawing compare / revision compare | No dedicated entry identified | Missing from toolbar |
| Markup / review / shared view | No dedicated entries identified | Missing from toolbar |
| Version history | File menu: Version History | Present elsewhere — needs verification |
| Data links / external data | No dedicated entries identified | Later phase |
| Cleanup / audit / purge utilities | No dedicated entries identified | Missing from toolbar |
| Express Tools | Express Tools — `planned-express` | Placeholder |
| Command search | Search field indexes every command in all 15 source groups plus eight Smart Builder entries, including commands currently inside More menus | Present in source — 214 entries; browser interaction still needs verification |

## 18. AutoCAD Architecture-style interface structure — development implementation

The editor follows the application-bar, menu-bar, ribbon, drawing-workspace and bottom-status hierarchy used by AutoCAD. The selected reference is the **AutoCAD Architecture** workspace rather than a generic CAD-inspired layout.

1. **Application bar:** MONCAD emblem at the far left, Quick Access Toolbar beside it, application caption and supporting label at the right.
2. **Menu bar:** a separate row directly below the application bar. Existing File, Edit, View, Architecture, Tools and Help menus remain in this row.
3. **Ribbon tabs:** Home, Insert, Annotate, Render, Parametric, View, Manage, Output, Add-ins, Collaborate, Vision Tools, Express Tools and Featured Apps.
4. **Ribbon panels:** selecting a tab displays its assigned command panels. Panels retain their captions and group-local More menus.
5. **Drawing workspace:** remains below the ribbon, with the existing editor workspace and properties panel.
6. **Bottom command/status area:** existing command/status controls remain at the bottom of the editor.

The AutoCAD Architecture reference places architectural object creation in a **Build** panel on the Home tab. MONCAD's existing `Architecture Objects` command group is therefore displayed with the panel caption **Build**. The File & Drawing command family remains available through the File menu, Quick Access Toolbar and global command search.

Tabs with no assigned MONCAD command group display an explicit reserved-panel message rather than pretending that tools are implemented.

### MONCAD Smart Builder extension

When the Home tab is selected, a separate **MONCAD SMART BUILDER** section appears directly beneath the Home ribbon panels, following the architectural Build panel. It currently lists eight planned commands:
- Smart Wall Builder
- Smart Room Builder
- Smart Openings
- Foundation Builder
- Structural Grid
- Quantity Takeoff
- Material Estimator
- Building Wizard

These are visible planned entries only. They do not yet implement automated geometry, structural design, quantity calculations or estimating.

## 19. Ribbon tab-to-group mapping

| Ribbon tab | Command groups displayed |
|---|---|
| Home | Build (original Architecture Objects group); Draw; Modify; Selection & Layers; Annotation & Dimensions; Measurement & Engineering; Spaces & Structure; Sections, Elevations & Details |
| Insert | Blocks & Components; References & Project |
| Annotate | Annotation & Dimensions |
| Render | 3D Modelling & Visualisation |
| Parametric | Parametric & Constraints |
| View | Reserved for future MONCAD view tools |
| Manage | Reserved for future MONCAD management tools |
| Output | Layout, Print & Publish |
| Add-ins | Reserved for connected add-ins |
| Collaborate | Collaboration & Utilities |
| Vision Tools | Reserved for future MONCAD visualisation tools |
| Express Tools | Reserved for future MONCAD utility tools |
| Featured Apps | Reserved for future MONCAD app integrations |
| Home extension | MONCAD Smart Builder — eight planned commands shown below the Home panels |

The original 15 command groups and their 206 IDs are retained. Global command search indexes those 206 commands plus the eight Smart Builder entries (214 searchable entries in total).

## 20. Quick Access Toolbar and menu placement

The top application bar contains:
- MONCAD logo/emblem
- New Project
- Open
- Save
- Undo
- Redo
- Print
- Properties shortcut

The menu bar is a distinct row below the application bar. This removes the previous arrangement where File/Edit/View and quick-action buttons were crowded beside the logo. The existing menu actions are retained; no live-site deployment was made.

## 21. Static verification after AutoCAD Architecture-style layout update

Latest source-level checks on `moncad-v5-development`:
- 46 non-empty inline JavaScript blocks compiled successfully with zero syntax errors.
- 15 original command groups remain in the source.
- 206 original command entries remain, with 206 unique IDs and no duplicates.
- Eight additional Smart Builder entries are explicitly marked as planned.
- Thirteen ribbon tabs are defined in the AutoCAD Architecture-style order listed above.
- The Quick Access Toolbar, separate menu bar and Home-only Smart Builder section are present in the source.
- The final layout stylesheet is placed after the legacy editor styles so the new workspace sizing and ribbon rules take precedence.
- The existing editor remains on the development branch; `main` and the public website were not changed.

## 22. Remaining visual and interaction approval gates

The implementation has passed static source checks only. It has **not** yet passed browser visual approval. Before calling the toolbar layout complete:
1. Open the development editor in a browser and inspect the actual rendered layout.
2. Compare the desktop arrangement against the agreed AutoCAD Architecture reference.
3. Check the menu bar, Quick Access Toolbar, ribbon tabs, panels, Build panel and Smart Builder placement.
4. Check the drawing canvas and bottom command/status area are not clipped.
5. Test every tab, More menu, menu dropdown, search result and Quick Access action.
6. Inspect desktop and iPad/tablet widths and touch behavior.
7. Record screenshots and user approval before considering merge or deployment.

Do not merge or deploy to `main` without explicit user approval. Do not describe planned or unverified commands as functional CAD tools.

**Latest editor content SHA:** `75716db752749c930411c15b8b6ba11e1b8fe139`.

**Current limitation:** no browser screenshot, runtime interaction test or real-device test has been completed. Static JavaScript compilation does not prove that the interface renders correctly or that drawing commands work.


## 23. Ribbon interaction-wiring audit — 2026-12-07

A fresh source inspection was performed on `editor.html` in `moncad-v5-development` (content SHA `75716db752749c930411c15b8b6ba11e1b8fe139`). This is a source audit, not a browser or device test.

### Confirmed in source
- All 13 ribbon tab buttons are created with click handlers. Left/right arrow keys move focus and activate the adjacent tab.
- Selecting a tab rebuilds its command panel from the mapped command groups. The Home tab alone displays the MONCAD Smart Builder strip.
- The More control opens a group-local overflow menu; selecting an item calls the same `activateTool()` dispatcher as a primary ribbon button. Outside click and Escape close the More menus.
- Command search builds its index from every tool in all 15 command groups, then adds the eight Smart Builder entries. This includes commands hidden inside More menus; it is not limited to currently visible buttons. The total remains 214 entries (206 original commands + 8 Smart Builder entries).
- Search-result selection changes to the relevant ribbon tab where one exists, then calls `activateTool()`.
- The Quick Access Toolbar creates New, Open, Save, Undo, Redo, Print and Properties buttons with explicit click handlers.
- The six top-level menu dropdowns are built from `menuDefinitions`, and each item calls `handleMenuAction()`.

### Issues and limitations found
- The View menu labels Zoom In, Zoom Out, Fit Drawing, Show Grid and Show Snap, but `handleMenuAction()` does not contain dedicated branches for all these labels. Several currently fall through to the generic status message instead of performing the advertised action.
- The Architecture menu entries (Rooms, Walls, Doors, Windows, Stairs, Furniture Library and Materials) and Tools menu entries (Drawing Tools, Dimensions, Layers, Room Recognition and Cost Estimate) do not all have dedicated menu-action branches. Furniture and Dimensions happen to match generic text checks; the remaining labels can fall through without opening the intended tool.
- Edit menu Copy and Select All do not have dedicated menu-action branches in the inspected dispatcher; Duplicate and Delete are handled through generic text matching, while Copy and Select All are not.
- The ribbon's Command Search entry has the ID `command-search`, but no dedicated branch was found in `activateTool()`; it falls through to the generic tool-state path rather than focusing the search field.
- Empty View, Manage, Add-ins, Vision Tools, Express Tools and Featured Apps tabs display reserved-panel messages. They are navigable tabs, but they are not populated with working panels yet.
- The eight Smart Builder buttons intentionally call the generic planned-command response. They are visible roadmap entries, not implemented geometry or engineering automation.
- The 44 non-`planned-*` command IDs still require individual functional validation. The source wiring alone does not certify CAD behavior.

### Validation status
- **Source wiring:** inspected; the handlers above are present.
- **Browser rendering and runtime interaction:** not yet tested.
- **Desktop and iPad/touch behavior:** not yet tested.
- **CAD geometry correctness:** not established by this ribbon audit.
- **Production readiness:** not established.

No changes were made to `main` or the public GitHub Pages deployment.


## Ribbon visibility correction (2026-12-07)
- The Home ribbon previously showed only each group's primary commands and placed remaining commands behind a `More` dropdown.
- Updated the renderer on `moncad-v5-development` to render every command directly in its group; the `More` dropdown is no longer generated.
- The ribbon panel can still scroll horizontally when the available screen width is smaller than the combined tool groups. This is intentional overflow for narrow screens, not a hidden-command menu.
- This is a source change only. Browser visual testing and iPad/desktop layout approval remain pending.

## 10. Header arrangement update — 2026-12-07

The development branch now contains a source-level header layout update:
- Replaced the blue emblem SVG with a larger metallic-gold architectural M mark.
- Placed the MONCAD wordmark immediately beside the emblem, with MON in silver and CAD in gold.
- Moved the existing Home, Insert, Annotate, Render, Parametric, View, Manage, Output, Add-ins, Collaborate, Vision Tools, Express Tools and Featured Apps ribbon tabs into the same top row, after the wordmark.
- Hid the Quick Access icon strip from the top row, as requested. Its underlying command-generation code is retained; the icons are not currently displayed.
- Kept File, Edit, View, Architecture, Tools and Help in their own second row.
- Moved command search to the right side of that second row.
- Preserved the ribbon command panel, More dropdown behavior, and MONCAD Smart Builder below the architectural tools.
- Changes are committed only to `moncad-v5-development`; `main` and the public live website were not changed.

**Validation status:** Source checks confirm that the gold emblem, ribbon-tab repositioning, separate menu row, relocated command search, More dropdown code, and Smart Builder code are present. This is not yet browser-verified. Desktop and iPad layout, tab interaction, dropdown stacking, and search behavior still require visual/runtime testing in a development preview.

## Approved MONCAD reference artwork — 2026-12-07

- The user supplied the approved full MONCAD logo and workspace reference images in the conversation.
- The editor header now references the approved gold architectural M emblem only; the MONCAD wordmark and Quick Access area have been removed from the workspace header.
- Ribbon tabs remain beside the emblem; File/Edit/View/Architecture/Tools/Help remain in the second menu row, with command search on that row.
- The approved emblem was added as `assets/moncad-emblem.b64` (WebP payload encoded as text) and is loaded into the header image by the small loader in `editor.html`.
- The More dropdown and Smart Builder markup/logic were preserved.
- Responsive header sizing and horizontal ribbon-tab scrolling were added for smaller screens.
- This is a source-level implementation only. The branch has not yet been visually tested in a browser, and the welcome/landing screen has not yet been rebuilt around the complete logo and villa reference artwork.
- Development branch: `moncad-v5-development`. The live `main` branch was not changed.

## MONCAD welcome-page redesign — 2026-12-07

- Replaced the previous generic studio-card landing page with a responsive navy-and-gold welcome page based on the user's supplied MONCAD workspace reference.
- Added a compact brand header with the official gold architectural M emblem, MONCAD wordmark and architectural platform descriptor.
- Added a blueprint-styled hero area, architectural villa illustration, clear Start Designing links to `editor.html`, and a six-item feature strip (2D & 3D Design, Architectural Tools, Fashion Studio, Collaboration, Cloud Access, Cross-Platform).
- Added Architecture and Fashion studio information below the hero. Fashion is explicitly marked in development.
- The exact uploaded emblem image was added as `assets/moncad-official-emblem.webp.b64` and loaded by the welcome page and editor header. The complete full-width logo artwork is not yet installed as a separate page asset; the landing page currently renders the emblem with editable wordmark/tagline text.
- The editor header continues to show the emblem only, with no MONCAD wordmark, as requested.
- Static source checks: emblem loader paths present in both pages; Base64 asset has valid character format and expected 5,608-character length; Start Designing links point to `editor.html`; responsive CSS present.
- No browser screenshot, visual interaction, touch, or deployment verification has been performed. The live `main` branch remains unchanged.
- Development branch: `moncad-v5-development`.

## Editor header cleanup and source audit — 2026-12-07

- Added a final CSS guard to keep the editor header emblem-only and prevent any legacy wordmark or Quick Access controls from appearing beside it; ribbon tabs retain the available horizontal space.
- Corrected a duplicate HTML `id` shared by the workflow modal stylesheet and script. A fresh source scan now finds no duplicate IDs.
- Static JavaScript compilation check was run against inline script blocks: 47 blocks were checked and one block (the drawing-sheet / SVG export script) returned a syntax error in the isolated compilation check. This has **not** been diagnosed or changed; it requires targeted review before claiming the editor is syntax-clean.
- These are source-level checks only. No browser runtime, rendering, touch, or CAD geometry validation has been performed.

## Drawing-sheet print export syntax repair — 2026-12-07

- Investigated the previously flagged syntax error in the Drawing Sheets / SVG Export / Print Layout script.
- Root cause: editor-header CSS and JavaScript had accidentally been inserted into the print-window HTML string at its first literal `</body>` occurrence. This broke the print-window HTML string and the surrounding JavaScript function.
- Repaired the end of `moncadPrintDrawingSheet()`: the print HTML now closes with `</body></html>`, is written to the opened print window, and the document is closed before the status message is shown.
- Re-ran static compilation of all inline JavaScript blocks in `editor.html`: 51 script blocks inspected; **zero syntax errors**.
- This confirms JavaScript parse validity only. It does not yet prove that the print dialog, generated PDF, SVG geometry, page scaling, or title-block layout works correctly in a browser.


## 2026-12-07 — Welcome, account-entry and developer-testing prototype

- Replaced the previous marketing-style landing page in `index.html` with a welcome flow: blueprint-grid/line reveal, official gold MONCAD emblem, MONCAD wordmark, and “WELCOME TO MONCAD”.
- The welcome flow advances to a Log In / Sign Up screen. Both forms are currently UI prototypes only; they do not authenticate users, create accounts, send credentials, or store passwords. A secure authentication backend has not yet been connected.
- Added a clearly separated Developer Testing Access button that opens `editor.html?devTesting=1` so development checks do not require account registration or repeated logins.
- Added Skip animation and Skip intro controls. The intro automatically advances after approximately 5.2 seconds; users can continue immediately.
- The testing shortcut is a development convenience, not an access-control mechanism. It must be removed or securely disabled before public launch. Do not use it to access or store private user data.
- Preserved the existing editor as the destination; no duplicate studio-selection screen was added and `editor.html` was not modified in this change.
- Change committed to `moncad-v5-development` only. The live `main` branch and published site were not changed.
- Validation status: source was committed; no browser visual, animation, responsive-layout, form, or navigation runtime test has yet been performed. Authentication remains unimplemented pending selection/configuration of a secure backend.


## 2026-12-07 — Restore the animated villa in the welcome sequence

- Restored the large modern two-storey villa as the main visual centerpiece of the MONCAD welcome screen, rather than relying on the emblem and wordmark alone.
- Added an inline architectural SVG scene with a glass-and-steel villa, roof and facade lines, landscaped edges, entrance steps, and a foreground reflecting pool.
- Added a blueprint line-drawing animation followed by a subtle illuminated finish; the official gold M emblem, MONCAD wordmark, and “WELCOME TO MONCAD” appear after the villa begins forming.
- Kept the Log In / Sign Up screen, Developer Testing Access, and Skip controls. The welcome still advances automatically after approximately 5.2 seconds.
- Kept this change on `moncad-v5-development` only. The live `main` branch and published website were not modified.
- Validation status: source update committed. No browser screenshot or runtime animation/responsive test has been performed. The account form remains a visual prototype; secure authentication is not implemented.


## 2026-12-07 — Add the original gold welcome poem

- Added the user's original “The Art of Creating Tomorrow” poem to the welcome sequence, preserving the title, subtitle, stanza wording, and closing line.
- Styled the poem with the existing MONCAD gold palette (#D6B56D) and added a gentle stanza-by-stanza reveal.
- Kept the animated villa as the visual backdrop and retained the existing emblem, Continue, Skip, Log In / Sign Up, and Developer Testing Access flow.
- Extended the welcome auto-transition from 5.2 seconds to 45 seconds so visitors have more time to read; visitors can still continue or skip sooner.
- Committed to moncad-v5-development only. The live main branch and published website were not changed.
- Validation status: source checks confirm the poem's title, subtitle, final line, all ten stanza blocks, gold palette, villa, login/signup controls, developer testing link, and 45-second transition are present. No browser visual, animation, or responsive-layout runtime test has yet been performed.
