# MONCAD Ribbon and Tool Catalog

**Source branch:** `moncad-v5-development`  
**Source file:** `editor.html`  
**Source blob at inventory:** `6580e30c37946cbe314146ae21d94cfa514cdab9`  
**Inventory date:** 2026-12-14  
**Purpose:** Establish the complete command inventory and intended professional ribbon organization before implementation/repair work.

## Important status rule

This is a source-code inventory, not a certification that the tools work. A command ID beginning with `planned-` is explicitly marked as planned in the current source. Other IDs only mean that a command route or control is present; they still require implementation review and functional testing. The visible presence of a button is never proof of engineering-grade behavior.

**Current inventory:** 15 command groups and 206 ribbon commands. 162 commands carry an explicit `planned-` ID; the remaining 44 are not thereby certified complete.

## Ribbon tab arrangement in source

| Ribbon tab | Assigned command groups |
|---|---|
| File | File & Drawing |
| Home | Draw |
| Edit | Modify; Selection & Layers |
| Insert | Blocks & Components; References & Project |
| Annotate | Annotation & Dimensions |
| Architecture | Architecture Objects; Spaces & Structure; Sections, Elevations & Details |
| View | 3D Modelling & Visualisation |
| Parametric | Parametric & Constraints |
| Manage | Collaboration & Utilities |
| Analyze | Measurement & Engineering |
| Output | Layout, Print & Publish |
| Add-ins | Reserved for verified external integrations; currently empty |

All 15 command groups are assigned once. The 206 catalogued ribbon commands remain in their original groups with their existing command IDs. File is the first ribbon tab and contains File & Drawing commands. Home is dedicated to core geometry creation. Edit has its own permanent ribbon tab for geometry modification, selection, layers, object properties and precision drafting aids. Building-specific commands are grouped under Architecture; 3D model, navigation and visualisation commands are under View; measurement and diagnostics have their own Analyze tab. Add-ins remains a clearly reserved extension area rather than being populated with invented commands.

The MONCAD workspace/module navigation is separate from the CAD ribbon: Smart Builder, Architecture, Fashion Studio and Learning Academy are module destinations; Automotive is explicitly a future module. The Architecture workspace destinations remain exactly: **2D Drawing, Interior Design, Exterior Design, PDF & Printing, 3D Viewer, Tutorials**. The Smart Builder navigation source now uses these six labels and no longer includes the unapproved “Analysis & Engineering Reports” destination. These module navigation controls do not certify the underlying tools as implemented.



## Command groups and intended purposes

### File & Drawing (14 commands)

Create, open, import, save, recover, audit and publish drawing files. Native DWG/DXF import/export and several maintenance actions remain planned.

| Command | Source command ID | Source marker |
|---|---|---|
| New Drawing | `quick-new` | Needs validation |
| Open / Import | `quick-open` | Needs validation |
| Save Drawing | `quick-save` | Needs validation |
| Save As | `quick-save-as` | Needs validation |
| Recover Work | `quick-recover` | Needs validation |
| Import DWG / DXF | `planned-import-dwg` | Planned |
| Export DWG / DXF | `planned-export-dwg` | Planned |
| Audit Drawing | `planned-drawing-audit` | Planned |
| Purge Unused | `planned-purge` | Planned |
| Drawing Units | `planned-drawing-units` | Planned |
| Drawing Properties | `planned-drawing-properties` | Planned |
| Version History | `quick-version-history` | Needs validation |
| Export PNG | `quick-export-png` | Needs validation |
| Print Drawing | `quick-print` | Needs validation |

### Draw (21 commands)

Create base 2D and construction geometry such as lines, rectangles, circles, curves, polylines, boundaries and hatches.

| Command | Source command ID | Source marker |
|---|---|---|
| Line | `line` | Needs validation |
| Rectangle | `rectangle` | Needs validation |
| Circle | `circle` | Needs validation |
| Arc | `advanced-arc` | Needs validation |
| Curve | `curve` | Needs validation |
| Polygon | `advanced-polygon` | Needs validation |
| Double Line | `double-line` | Needs validation |
| Polyline | `planned-polyline` | Planned |
| 3D Polyline | `planned-3d-polyline` | Planned |
| Ellipse | `planned-ellipse` | Planned |
| Spline | `planned-spline` | Planned |
| Construction Line | `planned-xline` | Planned |
| Ray | `planned-ray` | Planned |
| Point | `planned-point` | Planned |
| Donut | `planned-donut` | Planned |
| Helix | `planned-helix` | Planned |
| Boundary | `planned-boundary` | Planned |
| Region | `planned-region` | Planned |
| Hatch | `planned-hatch` | Planned |
| Gradient | `planned-gradient` | Planned |
| Revision Cloud | `planned-revision-cloud` | Planned |

### Modify (19 commands)

Transform or edit selected geometry, including move, copy, rotate, scale, mirror, offset, trim, extend, fillet and chamfer.

| Command | Source command ID | Source marker |
|---|---|---|
| Move | `move` | Needs validation |
| Copy | `copy` | Needs validation |
| Rotate | `rotate` | Needs validation |
| Scale / Resize | `resize` | Needs validation |
| Mirror | `mirror` | Needs validation |
| Delete / Erase | `delete` | Needs validation |
| Stretch | `planned-stretch` | Planned |
| Offset | `geometry-offset` | Needs validation |
| Trim | `geometry-trim` | Needs validation |
| Extend | `geometry-extend` | Needs validation |
| Fillet | `geometry-fillet` | Needs validation |
| Chamfer | `geometry-chamfer` | Needs validation |
| Array | `planned-array` | Planned |
| Break | `planned-break` | Planned |
| Join | `planned-join` | Planned |
| Explode | `planned-explode` | Planned |
| Align | `planned-align` | Planned |
| Lengthen | `planned-lengthen` | Planned |
| Reverse | `planned-reverse` | Planned |

### Selection & Layers (23 commands)

Select and filter entities, manage layers and groups, control object visibility, and apply precision drafting aids such as object snaps, ortho and polar tracking.

| Command | Source command ID | Source marker |
|---|---|---|
| Select | `select` | Needs validation |
| Selection / Groups | `planned-selection` | Planned |
| Layer Manager | `planned-layers` | Planned |
| Grid Snap | `planned-snap` | Planned |
| Element Properties | `planned-properties` | Planned |
| Clipboard | `planned-clipboard` | Planned |
| Window / Crossing | `planned-window-selection` | Planned |
| Lasso / Fence | `planned-lasso-selection` | Planned |
| Quick Select / Filters | `planned-quick-select` | Planned |
| Group / Ungroup | `planned-group` | Planned |
| Isolate / Hide | `planned-isolate` | Planned |
| End Isolation | `planned-unisolate` | Planned |
| Endpoint Snap | `planned-osnap-endpoint` | Planned |
| Midpoint Snap | `planned-osnap-midpoint` | Planned |
| Center Snap | `planned-osnap-center` | Planned |
| Intersection Snap | `planned-osnap-intersection` | Planned |
| Perpendicular Snap | `planned-osnap-perpendicular` | Planned |
| Tangent Snap | `planned-osnap-tangent` | Planned |
| Parallel / Tracking | `planned-osnap-tracking` | Planned |
| Ortho / Polar | `planned-ortho-polar` | Planned |
| Dynamic Input | `planned-dynamic-input` | Planned |
| Match Properties | `planned-match-properties` | Planned |
| Layer States | `planned-layer-states` | Planned |

### Annotation & Dimensions (17 commands)

Add measured dimensions, notes, leaders, tables, text styles and dimension styles to communicate drawing intent.

| Command | Source command ID | Source marker |
|---|---|---|
| Horizontal Dimension | `dim-horizontal` | Needs validation |
| Vertical Dimension | `dim-vertical` | Needs validation |
| Aligned Dimension | `dim-aligned` | Needs validation |
| Auto 4 Sides | `auto-dimension` | Needs validation |
| Text / Notes | `planned-annotation` | Planned |
| Multiline Text | `planned-mtext` | Planned |
| Leader / Multileader | `planned-leader` | Planned |
| Tables | `planned-tables` | Planned |
| Angular Dimension | `planned-dim-angular` | Planned |
| Radius Dimension | `planned-dim-radius` | Planned |
| Diameter Dimension | `planned-dim-diameter` | Planned |
| Arc Length Dimension | `planned-dim-arc` | Planned |
| Ordinate Dimension | `planned-dim-ordinate` | Planned |
| Baseline / Continue | `planned-dim-baseline` | Planned |
| Dimension Styles | `planned-dim-styles` | Planned |
| Text Styles / Fields | `planned-text-styles` | Planned |
| Spell Check | `planned-spellcheck` | Planned |

### Blocks & Components (11 commands)

Insert reusable symbols and building components, including furniture libraries and room-specific furniture collections; manage reusable blocks.

| Command | Source command ID | Source marker |
|---|---|---|
| Blocks / Components | `planned-blocks` | Planned |
| Furniture Library | `furniture` | Needs validation |
| Bedroom | `bedroom` | Needs validation |
| Dining | `dining` | Needs validation |
| Kitchen | `kitchen` | Needs validation |
| Create Block | `planned-create-block` | Planned |
| Write / Export Block | `planned-wblock` | Planned |
| Block Editor | `planned-block-editor` | Planned |
| Attributes | `planned-attributes` | Planned |
| Dynamic Blocks | `planned-dynamic-blocks` | Planned |
| Symbol Catalog | `planned-symbol-catalog` | Planned |

### Architecture Objects (12 commands)

Create and manage architectural building elements such as walls, doors, windows, openings, slabs, roofs, ceilings and object styles.

| Command | Source command ID | Source marker |
|---|---|---|
| Wall | `wall` | Needs validation |
| Door | `door` | Needs validation |
| Window | `window` | Needs validation |
| Door / Window Assembly | `planned-door-window-assembly` | Planned |
| Opening | `planned-opening` | Planned |
| Curtain Wall | `planned-curtain-wall` | Planned |
| Slab | `planned-slab` | Planned |
| Roof | `planned-roof` | Planned |
| Ceiling Grid | `planned-ceiling-grid` | Planned |
| Object Styles | `planned-aec-styles` | Planned |
| Style Manager | `planned-styles` | Planned |
| Coordinate System / UCS | `planned-ucs` | Planned |

### Spaces & Structure (11 commands)

Create rooms and spatial objects, stairs, columns, structural grids and related building-space data.

| Command | Source command ID | Source marker |
|---|---|---|
| Room | `room` | Needs validation |
| Stairs | `stairs` | Needs validation |
| Column | `column` | Needs validation |
| Space Object | `planned-space` | Planned |
| Space Boundaries | `planned-space-boundaries` | Planned |
| Space Evaluation | `planned-space-evaluation` | Planned |
| Railings | `planned-railings` | Planned |
| Structural Members | `planned-structural-members` | Planned |
| Column / Structural Grid | `planned-structural-grid` | Planned |
| Mass Elements | `planned-mass-elements` | Planned |
| Area / Room Data | `planned-room-data` | Planned |

### Sections, Elevations & Details (9 commands)

Generate and annotate building sections, elevations, callouts, detail components, keynotes, legends and title marks.

| Command | Source command ID | Source marker |
|---|---|---|
| Section | `planned-section` | Planned |
| Elevation | `planned-elevation` | Planned |
| Callouts | `planned-callouts` | Planned |
| Detail Components | `planned-detail-components` | Planned |
| Keynotes | `planned-keynotes` | Planned |
| Legends | `planned-legends` | Planned |
| Tags / Title Marks | `planned-tags` | Planned |
| AEC Dimensions | `planned-aec-dimensions` | Planned |
| Hatch / Masking | `planned-detail-hatch` | Planned |

### 3D Modelling & Visualisation (20 commands)

View the current model in 3D and provide the future 3D modelling, solid operations, materials, lighting, camera and navigation command set.

| Command | Source command ID | Source marker |
|---|---|---|
| 3D Preview | `view3D` | Needs validation |
| Modeling Tools | `planned-modeling` | Planned |
| Box / Cylinder | `planned-3d-primitives` | Planned |
| Sphere / Cone | `planned-3d-sphere-cone` | Planned |
| Extrude / Presspull | `planned-extrude` | Planned |
| Revolve | `planned-revolve` | Planned |
| Sweep / Loft | `planned-sweep-loft` | Planned |
| Union | `planned-union` | Planned |
| Subtract | `planned-subtract` | Planned |
| Intersect | `planned-intersect` | Planned |
| Slice / Section | `planned-slice` | Planned |
| Shell / Thicken | `planned-shell` | Planned |
| Visual Styles | `planned-visual-styles` | Planned |
| Materials / Textures | `planned-materials` | Planned |
| Lights / Cameras / Render | `planned-render` | Planned |
| Orbit View | `planned-orbit` | Planned |
| Pan View | `pan` | Needs validation |
| Zoom In | `planned-zoom-in` | Planned |
| Zoom Out | `planned-zoom-out` | Planned |
| Fit Drawing | `planned-fit` | Planned |

### Parametric & Constraints (11 commands)

Constrain geometry relationships and dimensions, manage parameters, layout curves, grids and anchors.

| Command | Source command ID | Source marker |
|---|---|---|
| Constraints | `planned-constraints` | Planned |
| Coincident | `planned-constraint-coincident` | Planned |
| Parallel | `planned-constraint-parallel` | Planned |
| Perpendicular | `planned-constraint-perpendicular` | Planned |
| Tangent | `planned-constraint-tangent` | Planned |
| Horizontal / Vertical | `planned-constraint-horizontal-vertical` | Planned |
| Equal / Fix | `planned-constraint-equal-fix` | Planned |
| Dimensional Constraints | `planned-dimensional-constraints` | Planned |
| Parameters Manager | `planned-parameters` | Planned |
| Layout Curves / Grids | `planned-layout-curves` | Planned |
| Anchors | `planned-anchors` | Planned |

### References & Project (10 commands)

Attach and manage external drawing/image/PDF references and organize projects, levels, divisions and standards.

| Command | Source command ID | Source marker |
|---|---|---|
| Reference Manager | `planned-references` | Planned |
| Attach DWG / Xref | `planned-attach-dwg` | Planned |
| Attach Image / PDF | `planned-attach-underlay` | Planned |
| Reload / Detach | `planned-reference-manage` | Planned |
| Clip Reference | `planned-reference-clip` | Planned |
| Project Manager | `planned-project-manager` | Planned |
| Project Navigator | `planned-project-navigator` | Planned |
| Constructs / Levels | `planned-constructs-levels` | Planned |
| Divisions | `planned-divisions` | Planned |
| Project Standards | `planned-project-standards` | Planned |

### Measurement & Engineering (10 commands)

Inspect geometry and coordinates, measure distances/areas/angles, evaluate quantities and run engineering diagnostics.

| Command | Source command ID | Source marker |
|---|---|---|
| Measure / Inquiry | `planned-inquiry` | Planned |
| Distance | `planned-distance` | Planned |
| Area | `planned-area` | Planned |
| Angle / Radius | `planned-angle-radius` | Planned |
| Point ID / Coordinates | `planned-point-id` | Planned |
| Entity Information | `planned-entity-info` | Planned |
| Mass Properties | `planned-mass-properties` | Planned |
| Quick Measure | `planned-quick-measure` | Planned |
| Space / Area Evaluation | `planned-space-quantity` | Planned |
| Engineering Diagnostics | `planned-engineering-diagnostics` | Planned |

### Layout, Print & Publish (9 commands)

Prepare sheets, paper-space viewports, page setup, plot styles, PDF output and batch publishing.

| Command | Source command ID | Source marker |
|---|---|---|
| Layout / Sheets | `planned-layout` | Planned |
| Publish / Export | `planned-output` | Planned |
| Print Preview | `planned-print-preview` | Planned |
| Batch Publish | `planned-batch-publish` | Planned |
| Paper Space / Viewports | `planned-paper-space` | Planned |
| Page Setup | `planned-page-setup` | Planned |
| Plot Styles / Preview | `planned-plot-preview` | Planned |
| Export PDF | `planned-export-pdf` | Planned |
| Sheet Sets / Packages | `planned-sheet-sets` | Planned |

### Collaboration & Utilities (9 commands)

Support drawing comparison, review markup, revision tracking, shared views, data links, cleanup and command search.

| Command | Source command ID | Source marker |
|---|---|---|
| Collaboration | `planned-collaboration` | Planned |
| Drawing Compare | `planned-drawing-compare` | Planned |
| Markup / Review | `planned-markup` | Planned |
| Revision Notes | `planned-revision-notes` | Planned |
| Shared Views | `planned-shared-views` | Planned |
| Data Links | `planned-data-links` | Planned |
| Cleanup / Audit | `planned-cleanup` | Planned |
| Express Tools | `planned-express` | Planned |
| Command Search | `command-search` | Needs validation |

## Workspace organization check

1. The source now declares twelve ribbon tabs. All 15 command groups are assigned exactly once, and the 206 commands in `toolGroups` retain 206 unique command IDs.
2. File is the first ribbon tab and contains File & Drawing. Home contains Draw only. The dedicated Edit tab contains Modify and Selection & Layers, keeping editing and selection controls separate from initial geometry creation.
3. Architecture contains Architecture Objects, Spaces & Structure, and Sections, Elevations & Details. The six destinations are exactly: **2D Drawing, Interior Design, Exterior Design, PDF & Printing, 3D Viewer, Tutorials**.
4. Insert contains Blocks & Components and References & Project; Annotate contains Annotation & Dimensions; View contains 3D Modelling & Visualisation (including model viewing and navigation controls); Parametric contains Parametric & Constraints; Manage contains Collaboration & Utilities; Analyze contains Measurement & Engineering; Output contains Layout, Print & Publish.
5. Add-ins remains reserved for verified extensions and currently has no commands. It is intentionally empty rather than populated with invented controls.
6. Smart Builder is a distinct MONCAD module concept, not a CAD ribbon tab. Its navigation source now lists Smart Builder, Architecture, Fashion Studio, Learning Academy and a disabled Automotive · Future destination. Its Architecture choices match the six agreed destinations. The current Smart Builder section is still hidden by the existing CSS, so its visible placement/accessibility remains an outstanding workspace-shell task; this pass does not claim it is live.
7. The command search now opens the correct ribbon tab for Architecture Objects rather than incorrectly switching to Home.
8. The source still contains multiple historical CSS layers. Do not append another layout patch casually; a later shell pass should consolidate effective styles after the ribbon/tab organization is accepted.
9. The left tool strip, central canvas, right Tool Settings dock, drawing tabs, command line and status strip remain part of the fixed professional CAD shell.

## Next sequence

1. Complete the visible placement of the MONCAD module selector without disturbing the established CAD application bar and ribbon.
2. Finish the workspace shell and palette hierarchy, then inspect the rendered layout at desktop and touch/tablet widths.
3. Document command purposes and cross-tool dependencies.
4. Only after the workspace structure is stable, connect or repair command behavior.
5. Test each command against defined geometry/project cases and record results.

**Verification boundary:** This catalog was generated by inspecting the current `toolGroups` and `buildRibbon()` source. It does not include browser rendering, touch interaction, or command-engine tests. Do not deploy this development branch to production without explicit approval.
