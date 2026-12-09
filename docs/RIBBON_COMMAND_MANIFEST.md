# MONCAD Ribbon Command Manifest

**Inspected:** 2026-12-09  
**Repository:** emzlove/MONCAD  
**Branch:** moncad-v5-development  
**Source:** `editor.html` blob `c62faa6293834906fe723005a27532886fd4cd9c`

## Purpose

This is an ID-by-ID inventory of the 206 ribbon entries defined in `toolGroups`. It records only the dispatch route visible in source. It does **not** certify that a command is functionally complete, geometrically correct, or ready for production.

Counts: **206 unique IDs** — 29 explicit dispatcher/prefix routes, 154 generic planned-command fallbacks, and 23 generic tool-mode assignments.

Route meanings:
- **Explicit dispatcher branch / prefix:** `activateTool()` has a specific branch or routes the ID through a recognized prefix such as `geometry-*`, `advanced-*`, or `quick-*`.
- **Generic planned-command fallback:** `activateTool()` displays the future-development message.
- **Generic tool-mode assignment:** `activateTool()` assigns `currentTool`; the actual canvas interaction and any specialized follow-up still require individual tracing.
- **Settings panel:** `Not individually traced` means the exact panel/settings ownership is still an open mapping task. The registry's generic `contextual-tool-settings` value is a placeholder, not proof of a real panel connection.

For exact explicit routes and source-backed feature-panel notes, see [COMMAND_HANDLER_MAP.md](./COMMAND_HANDLER_MAP.md).

## Full ribbon ID manifest

| Command ID | Ribbon label | Dispatch route | Settings panel |
|---|---|---|---|
| `quick-new` | New Drawing | Explicit dispatcher branch / prefix | Not individually traced |
| `quick-open` | Open / Import | Explicit dispatcher branch / prefix | Not individually traced |
| `quick-save` | Save Drawing | Explicit dispatcher branch / prefix | Not individually traced |
| `quick-save-as` | Save As | Explicit dispatcher branch / prefix | Not individually traced |
| `quick-recover` | Recover Work | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-import-dwg` | Import DWG / DXF | Generic planned-command fallback | Not individually traced |
| `planned-export-dwg` | Export DWG / DXF | Generic planned-command fallback | Not individually traced |
| `planned-drawing-audit` | Audit Drawing | Generic planned-command fallback | Not individually traced |
| `planned-purge` | Purge Unused | Generic planned-command fallback | Not individually traced |
| `planned-drawing-units` | Drawing Units | Generic planned-command fallback | Not individually traced |
| `planned-drawing-properties` | Drawing Properties | Generic planned-command fallback | Not individually traced |
| `quick-version-history` | Version History | Explicit dispatcher branch / prefix | Not individually traced |
| `quick-export-png` | Export PNG | Explicit dispatcher branch / prefix | Not individually traced |
| `quick-print` | Print Drawing | Explicit dispatcher branch / prefix | Not individually traced |
| `line` | Line | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `rectangle` | Rectangle | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `circle` | Circle | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `advanced-arc` | Arc | Explicit dispatcher branch / prefix | Not individually traced |
| `curve` | Curve | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `advanced-polygon` | Polygon | Explicit dispatcher branch / prefix | Not individually traced |
| `double-line` | Double Line | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-polyline` | Polyline | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-3d-polyline` | 3D Polyline | Generic planned-command fallback | Not individually traced |
| `planned-ellipse` | Ellipse | Generic planned-command fallback | Not individually traced |
| `planned-spline` | Spline | Generic planned-command fallback | Not individually traced |
| `planned-xline` | Construction Line | Generic planned-command fallback | Not individually traced |
| `planned-ray` | Ray | Generic planned-command fallback | Not individually traced |
| `planned-point` | Point | Generic planned-command fallback | Not individually traced |
| `planned-donut` | Donut | Generic planned-command fallback | Not individually traced |
| `planned-helix` | Helix | Generic planned-command fallback | Not individually traced |
| `planned-boundary` | Boundary | Generic planned-command fallback | Not individually traced |
| `planned-region` | Region | Generic planned-command fallback | Not individually traced |
| `planned-hatch` | Hatch | Generic planned-command fallback | Not individually traced |
| `planned-gradient` | Gradient | Generic planned-command fallback | Not individually traced |
| `planned-revision-cloud` | Revision Cloud | Generic planned-command fallback | Not individually traced |
| `move` | Move | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `copy` | Copy | Explicit dispatcher branch / prefix | Not individually traced |
| `rotate` | Rotate | Explicit dispatcher branch / prefix | Not individually traced |
| `resize` | Scale / Resize | Explicit dispatcher branch / prefix | Not individually traced |
| `mirror` | Mirror | Explicit dispatcher branch / prefix | Not individually traced |
| `delete` | Delete / Erase | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `planned-stretch` | Stretch | Generic planned-command fallback | Not individually traced |
| `geometry-offset` | Offset | Explicit dispatcher branch / prefix | Not individually traced |
| `geometry-trim` | Trim | Explicit dispatcher branch / prefix | Not individually traced |
| `geometry-extend` | Extend | Explicit dispatcher branch / prefix | Not individually traced |
| `geometry-fillet` | Fillet | Explicit dispatcher branch / prefix | Not individually traced |
| `geometry-chamfer` | Chamfer | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-array` | Array | Generic planned-command fallback | Not individually traced |
| `planned-break` | Break | Generic planned-command fallback | Not individually traced |
| `planned-join` | Join | Generic planned-command fallback | Not individually traced |
| `planned-explode` | Explode | Generic planned-command fallback | Not individually traced |
| `planned-align` | Align | Generic planned-command fallback | Not individually traced |
| `planned-lengthen` | Lengthen | Generic planned-command fallback | Not individually traced |
| `planned-reverse` | Reverse | Generic planned-command fallback | Not individually traced |
| `select` | Select | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `planned-selection` | Selection / Groups | Generic planned-command fallback | Not individually traced |
| `planned-layers` | Layer Manager | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-snap` | Grid Snap | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-properties` | Element Properties | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-clipboard` | Clipboard | Generic planned-command fallback | Not individually traced |
| `planned-window-selection` | Window / Crossing | Generic planned-command fallback | Not individually traced |
| `planned-lasso-selection` | Lasso / Fence | Generic planned-command fallback | Not individually traced |
| `planned-quick-select` | Quick Select / Filters | Generic planned-command fallback | Not individually traced |
| `planned-group` | Group / Ungroup | Generic planned-command fallback | Not individually traced |
| `planned-isolate` | Isolate / Hide | Generic planned-command fallback | Not individually traced |
| `planned-unisolate` | End Isolation | Generic planned-command fallback | Not individually traced |
| `planned-osnap-endpoint` | Endpoint Snap | Generic planned-command fallback | Not individually traced |
| `planned-osnap-midpoint` | Midpoint Snap | Generic planned-command fallback | Not individually traced |
| `planned-osnap-center` | Center Snap | Generic planned-command fallback | Not individually traced |
| `planned-osnap-intersection` | Intersection Snap | Generic planned-command fallback | Not individually traced |
| `planned-osnap-perpendicular` | Perpendicular Snap | Generic planned-command fallback | Not individually traced |
| `planned-osnap-tangent` | Tangent Snap | Generic planned-command fallback | Not individually traced |
| `planned-osnap-tracking` | Parallel / Tracking | Generic planned-command fallback | Not individually traced |
| `planned-ortho-polar` | Ortho / Polar | Generic planned-command fallback | Not individually traced |
| `planned-dynamic-input` | Dynamic Input | Generic planned-command fallback | Not individually traced |
| `planned-match-properties` | Match Properties | Generic planned-command fallback | Not individually traced |
| `planned-layer-states` | Layer States | Generic planned-command fallback | Not individually traced |
| `dim-horizontal` | Horizontal Dimension | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `dim-vertical` | Vertical Dimension | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `dim-aligned` | Aligned Dimension | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `auto-dimension` | Auto 4 Sides | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `planned-annotation` | Text / Notes | Generic planned-command fallback | Not individually traced |
| `planned-mtext` | Multiline Text | Generic planned-command fallback | Not individually traced |
| `planned-leader` | Leader / Multileader | Generic planned-command fallback | Not individually traced |
| `planned-tables` | Tables | Generic planned-command fallback | Not individually traced |
| `planned-dim-angular` | Angular Dimension | Generic planned-command fallback | Not individually traced |
| `planned-dim-radius` | Radius Dimension | Generic planned-command fallback | Not individually traced |
| `planned-dim-diameter` | Diameter Dimension | Generic planned-command fallback | Not individually traced |
| `planned-dim-arc` | Arc Length Dimension | Generic planned-command fallback | Not individually traced |
| `planned-dim-ordinate` | Ordinate Dimension | Generic planned-command fallback | Not individually traced |
| `planned-dim-baseline` | Baseline / Continue | Generic planned-command fallback | Not individually traced |
| `planned-dim-styles` | Dimension Styles | Generic planned-command fallback | Not individually traced |
| `planned-text-styles` | Text Styles / Fields | Generic planned-command fallback | Not individually traced |
| `planned-spellcheck` | Spell Check | Generic planned-command fallback | Not individually traced |
| `planned-blocks` | Blocks / Components | Generic planned-command fallback | Not individually traced |
| `furniture` | Furniture Library | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `bedroom` | Bedroom | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `dining` | Dining | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `kitchen` | Kitchen | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `planned-create-block` | Create Block | Generic planned-command fallback | Not individually traced |
| `planned-wblock` | Write / Export Block | Generic planned-command fallback | Not individually traced |
| `planned-block-editor` | Block Editor | Generic planned-command fallback | Not individually traced |
| `planned-attributes` | Attributes | Generic planned-command fallback | Not individually traced |
| `planned-dynamic-blocks` | Dynamic Blocks | Generic planned-command fallback | Not individually traced |
| `planned-symbol-catalog` | Symbol Catalog | Generic planned-command fallback | Not individually traced |
| `wall` | Wall | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `door` | Door | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `window` | Window | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `planned-door-window-assembly` | Door / Window Assembly | Generic planned-command fallback | Not individually traced |
| `planned-opening` | Opening | Generic planned-command fallback | Not individually traced |
| `planned-curtain-wall` | Curtain Wall | Generic planned-command fallback | Not individually traced |
| `planned-slab` | Slab | Generic planned-command fallback | Not individually traced |
| `planned-roof` | Roof | Generic planned-command fallback | Not individually traced |
| `planned-ceiling-grid` | Ceiling Grid | Generic planned-command fallback | Not individually traced |
| `planned-aec-styles` | Object Styles | Generic planned-command fallback | Not individually traced |
| `planned-styles` | Style Manager | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-ucs` | Coordinate System / UCS | Generic planned-command fallback | Not individually traced |
| `room` | Room | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `stairs` | Stairs | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `column` | Column | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `planned-space` | Space Object | Generic planned-command fallback | Not individually traced |
| `planned-space-boundaries` | Space Boundaries | Generic planned-command fallback | Not individually traced |
| `planned-space-evaluation` | Space Evaluation | Generic planned-command fallback | Not individually traced |
| `planned-railings` | Railings | Generic planned-command fallback | Not individually traced |
| `planned-structural-members` | Structural Members | Generic planned-command fallback | Not individually traced |
| `planned-structural-grid` | Column / Structural Grid | Generic planned-command fallback | Not individually traced |
| `planned-mass-elements` | Mass Elements | Generic planned-command fallback | Not individually traced |
| `planned-room-data` | Area / Room Data | Generic planned-command fallback | Not individually traced |
| `planned-section` | Section | Generic planned-command fallback | Not individually traced |
| `planned-elevation` | Elevation | Generic planned-command fallback | Not individually traced |
| `planned-callouts` | Callouts | Generic planned-command fallback | Not individually traced |
| `planned-detail-components` | Detail Components | Generic planned-command fallback | Not individually traced |
| `planned-keynotes` | Keynotes | Generic planned-command fallback | Not individually traced |
| `planned-legends` | Legends | Generic planned-command fallback | Not individually traced |
| `planned-tags` | Tags / Title Marks | Generic planned-command fallback | Not individually traced |
| `planned-aec-dimensions` | AEC Dimensions | Generic planned-command fallback | Not individually traced |
| `planned-detail-hatch` | Hatch / Masking | Generic planned-command fallback | Not individually traced |
| `view3D` | 3D Preview | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |
| `planned-modeling` | Modeling Tools | Generic planned-command fallback | Not individually traced |
| `planned-3d-primitives` | Box / Cylinder | Generic planned-command fallback | Not individually traced |
| `planned-3d-sphere-cone` | Sphere / Cone | Generic planned-command fallback | Not individually traced |
| `planned-extrude` | Extrude / Presspull | Generic planned-command fallback | Not individually traced |
| `planned-revolve` | Revolve | Generic planned-command fallback | Not individually traced |
| `planned-sweep-loft` | Sweep / Loft | Generic planned-command fallback | Not individually traced |
| `planned-union` | Union | Generic planned-command fallback | Not individually traced |
| `planned-subtract` | Subtract | Generic planned-command fallback | Not individually traced |
| `planned-intersect` | Intersect | Generic planned-command fallback | Not individually traced |
| `planned-slice` | Slice / Section | Generic planned-command fallback | Not individually traced |
| `planned-shell` | Shell / Thicken | Generic planned-command fallback | Not individually traced |
| `planned-visual-styles` | Visual Styles | Generic planned-command fallback | Not individually traced |
| `planned-materials` | Materials / Textures | Generic planned-command fallback | Not individually traced |
| `planned-render` | Lights / Cameras / Render | Generic planned-command fallback | Not individually traced |
| `planned-orbit` | Orbit View | Generic planned-command fallback | Not individually traced |
| `pan` | Pan View | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-zoom-in` | Zoom In | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-zoom-out` | Zoom Out | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-fit` | Fit Drawing | Explicit dispatcher branch / prefix | Not individually traced |
| `planned-constraints` | Constraints | Generic planned-command fallback | Not individually traced |
| `planned-constraint-coincident` | Coincident | Generic planned-command fallback | Not individually traced |
| `planned-constraint-parallel` | Parallel | Generic planned-command fallback | Not individually traced |
| `planned-constraint-perpendicular` | Perpendicular | Generic planned-command fallback | Not individually traced |
| `planned-constraint-tangent` | Tangent | Generic planned-command fallback | Not individually traced |
| `planned-constraint-horizontal-vertical` | Horizontal / Vertical | Generic planned-command fallback | Not individually traced |
| `planned-constraint-equal-fix` | Equal / Fix | Generic planned-command fallback | Not individually traced |
| `planned-dimensional-constraints` | Dimensional Constraints | Generic planned-command fallback | Not individually traced |
| `planned-parameters` | Parameters Manager | Generic planned-command fallback | Not individually traced |
| `planned-layout-curves` | Layout Curves / Grids | Generic planned-command fallback | Not individually traced |
| `planned-anchors` | Anchors | Generic planned-command fallback | Not individually traced |
| `planned-references` | Reference Manager | Generic planned-command fallback | Not individually traced |
| `planned-attach-dwg` | Attach DWG / Xref | Generic planned-command fallback | Not individually traced |
| `planned-attach-underlay` | Attach Image / PDF | Generic planned-command fallback | Not individually traced |
| `planned-reference-manage` | Reload / Detach | Generic planned-command fallback | Not individually traced |
| `planned-reference-clip` | Clip Reference | Generic planned-command fallback | Not individually traced |
| `planned-project-manager` | Project Manager | Generic planned-command fallback | Not individually traced |
| `planned-project-navigator` | Project Navigator | Generic planned-command fallback | Not individually traced |
| `planned-constructs-levels` | Constructs / Levels | Generic planned-command fallback | Not individually traced |
| `planned-divisions` | Divisions | Generic planned-command fallback | Not individually traced |
| `planned-project-standards` | Project Standards | Generic planned-command fallback | Not individually traced |
| `planned-inquiry` | Measure / Inquiry | Generic planned-command fallback | Not individually traced |
| `planned-distance` | Distance | Generic planned-command fallback | Not individually traced |
| `planned-area` | Area | Generic planned-command fallback | Not individually traced |
| `planned-angle-radius` | Angle / Radius | Generic planned-command fallback | Not individually traced |
| `planned-point-id` | Point ID / Coordinates | Generic planned-command fallback | Not individually traced |
| `planned-entity-info` | Entity Information | Generic planned-command fallback | Not individually traced |
| `planned-mass-properties` | Mass Properties | Generic planned-command fallback | Not individually traced |
| `planned-quick-measure` | Quick Measure | Generic planned-command fallback | Not individually traced |
| `planned-space-quantity` | Space / Area Evaluation | Generic planned-command fallback | Not individually traced |
| `planned-engineering-diagnostics` | Engineering Diagnostics | Generic planned-command fallback | Not individually traced |
| `planned-layout` | Layout / Sheets | Generic planned-command fallback | Not individually traced |
| `planned-output` | Publish / Export | Generic planned-command fallback | Not individually traced |
| `planned-print-preview` | Print Preview | Generic planned-command fallback | Not individually traced |
| `planned-batch-publish` | Batch Publish | Generic planned-command fallback | Not individually traced |
| `planned-paper-space` | Paper Space / Viewports | Generic planned-command fallback | Not individually traced |
| `planned-page-setup` | Page Setup | Generic planned-command fallback | Not individually traced |
| `planned-plot-preview` | Plot Styles / Preview | Generic planned-command fallback | Not individually traced |
| `planned-export-pdf` | Export PDF | Generic planned-command fallback | Not individually traced |
| `planned-sheet-sets` | Sheet Sets / Packages | Generic planned-command fallback | Not individually traced |
| `planned-collaboration` | Collaboration | Generic planned-command fallback | Not individually traced |
| `planned-drawing-compare` | Drawing Compare | Generic planned-command fallback | Not individually traced |
| `planned-markup` | Markup / Review | Generic planned-command fallback | Not individually traced |
| `planned-revision-notes` | Revision Notes | Generic planned-command fallback | Not individually traced |
| `planned-shared-views` | Shared Views | Generic planned-command fallback | Not individually traced |
| `planned-data-links` | Data Links | Generic planned-command fallback | Not individually traced |
| `planned-cleanup` | Cleanup / Audit | Generic planned-command fallback | Not individually traced |
| `planned-express` | Express Tools | Generic planned-command fallback | Not individually traced |
| `command-search` | Command Search | Generic tool-mode assignment (special follow-up may exist) | Not individually traced |

## Review rules

1. Do not convert a route classification into an `available` status without confirming the complete user workflow.
2. A `planned-*` ID with an explicit branch is not automatically planned; inspect the branch.
3. A non-`planned-*` ID may only set a generic tool mode and is not automatically complete.
4. Keep settings-panel and dependency fields marked unknown until the owning panel/module and required engine services are traced.
5. Preserve command IDs while reorganizing navigation; other source code and tests may reference them.
6. Continue on `moncad-v5-development`; keep `main` untouched.
