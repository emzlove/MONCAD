# MONCAD — Master Development Roadmap

**Repository:** `emzlove/MONCAD`  
**Development branch:** `moncad-v5-development`  
**Production branch:** `main` (keep unchanged until changes are reviewed and approved)  
**Document status:** Initial working roadmap  
**Last updated:** 30 November 2026

> This document is the central planning record for MONCAD. A feature is not marked **Completed** merely because it is planned or appears in a design. It must be implemented and tested. Record test evidence and known limitations before changing its status.

## 1. Product vision

MONCAD is intended to be a browser-based, touch-friendly design platform for architectural design and fashion design. Users should be able to work through modern browsers on desktop, tablet and mobile without installing a desktop application.

The long-term platform includes:
- Architecture Studio: 2D drafting, floor planning, 3D building visualization and quantity takeoff.
- Fashion Studio: fashion illustration, technical flats, measurement-based pattern development and 3D garment visualization.
- Learning Academy: learning resources and progress tracking.
- Customer accounts, subscriptions and payment processing.
- Private administration, finance, reporting and operational monitoring.

**Brand direction:** navy/dark interface with gold accent `#D6B56D`. The public story may include the MONCAD origin and the “$0.02 challenge” quote: “A small amount is nothing when you're chasing a dream that can grow into a bigger reality.”

## 2. Status definitions

Use one of these statuses for every feature:
- **Planned** — agreed scope; implementation has not started.
- **In progress** — actively being developed.
- **Needs repair** — implemented but a defect or important limitation is known.
- **Testing** — implementation is ready for verification.
- **Completed** — implemented and passed the relevant tests.
- **Deferred** — intentionally postponed; explain why.

For each completed feature, record the date, test steps, result and any limitations in the Testing Log. Do not describe a mock-up, placeholder or unverified feature as working software.

## 3. Current baseline and known observations

The existing repository contains the public site and an existing large `editor.html` implementation. Preserve the current baseline while development proceeds on this branch.

**User-reported preview observations (not an independent automated test):**
- The editor opened and displayed the architecture workspace.
- Room generation/drawing appeared to work.
- Moving a room did not move its dimension labels with it.
- The toolbar occupied too much screen space.
- The properties panel should be more compact and positioned to preserve a larger drawing canvas.

These observations need to be reproduced and verified before repairs are marked complete. Do not assume other tools or modules work until tested.

## 4. Platform and public website

- [ ] Responsive public landing page and navigation.
- [ ] MONCAD branding and consistent design system.
- [ ] Welcome animation: blueprint lines assemble into a villa, MONCAD identity and welcome message; include skip option and avoid replaying the full animation on every navigation.
- [ ] About / Our Story page and origin story.
- [ ] Architecture and Fashion Studio entry points.
- [ ] Pricing and plan explanations.
- [ ] Country/region selection where needed for registration and billing.
- [ ] Contact and support information.
- [ ] Privacy policy, terms, subscription and cancellation information.
- [ ] Custom domain and production deployment plan.

## 5. Architecture Studio

### 5.1 Workspace and drafting
- [ ] Unified 2D and 3D architecture workspace.
- [ ] Compact, organized toolbar with clear icons, labels/tooltips and touch-friendly controls.
- [ ] Maximize drawing canvas; compact properties panel near the upper/right workspace.
- [ ] Create, open, save, rename and manage projects.
- [ ] Undo, redo, autosave and recovery.
- [ ] Select, move, copy, rotate, scale, mirror, group and delete objects.
- [ ] Lines, polylines, rectangles, circles and other drafting primitives.
- [ ] Grid, snapping, alignment and dimension-based drawing.
- [ ] Layers, object properties, line styles, colors and annotations.
- [ ] Accurate dimensions, labels and area calculations that remain attached to their objects when moved.
- [ ] Import and edit supported CAD drawings; confirm supported formats through testing.

### 5.2 Building and room design
- [ ] Room generator and editable room dimensions.
- [ ] Exterior and partition walls with configurable thickness and height.
- [ ] Doors, windows and openings.
- [ ] Furniture, sanitary fixtures, kitchen components and other reusable objects.
- [ ] Foundation and structural presets.
- [ ] Object placement, snapping and accurate plan-to-model positioning.
- [ ] Example test dimensions: wall length 10 m, room width 10 m, room depth 10 m, wall height 2.80 m and wall thickness 15 cm. These are test inputs, not fixed product defaults.

### 5.3 3D model and navigation
- [ ] Generate a 3D model that corresponds to the 2D plan.
- [ ] Correct wall height, thickness, openings and furniture placement.
- [ ] Orbit, pan, zoom, reset and standard views.
- [ ] Professional visual styles, materials, lighting and rendering.
- [ ] Verify all 3D tools and resolve incomplete geometry or placeholder-looking objects.

### 5.4 Sheets, documents and outputs
- [ ] Floor plan, electrical, plumbing, elevations/front and site-plan sheets.
- [ ] Title block with owner/user and engineer details.
- [ ] Multiple drawing sheets and page layouts.
- [ ] PDF export for 2D drawings and 3D views.
- [ ] Print/export quality and scale verification.

### 5.5 Quantity surveyor and estimator
- [ ] Calculate quantities from dimensions and drawing geometry.
- [ ] Material takeoff for tiles, masonry blocks and other supported materials.
- [ ] Show base quantity separately from waste allowance.
- [ ] Allow users to adjust waste percentage/assumptions.
- [ ] Account for layout, cuts, breakage and site conditions where supported.
- [ ] Recalculate when the drawing, dimensions or material specifications change.
- [ ] Show calculation assumptions so users can review the estimate.

## 6. Fashion Studio

- [ ] Fashion collection illustration and concept design.
- [ ] Technical flats and production drawings.
- [ ] Measurement-driven pattern drafting and pattern pieces.
- [ ] Seam, stitch, cut and seam-allowance lines.
- [ ] Editable body/garment measurements and recalculation after changes.
- [ ] Size grading: XS, S, M, L, XL and XXL.
- [ ] 2D pattern to 3D mannequin/garment visualization.
- [ ] Fabric, material, color and texture options.
- [ ] Cutting layouts and production packs.
- [ ] Draft/version history to support authorship records.
- [ ] Configurable watermark/metadata, including a clean-export option where permitted.
- [ ] Creator/account identity status, audit/access controls and optional download PIN.
- [ ] Portfolio, collections, lookbooks and client/order records.

Example editable measurement values for testing only: bust 96 cm, waist 80 cm, hips 100 cm, shoulder 40 cm, sleeve 60 cm and garment length 100 cm.

## 7. Learning Academy

- [ ] Architecture learning area.
- [ ] Fashion learning area.
- [ ] Lessons, tutorials and learning resources.
- [ ] Student accounts and progress tracking.
- [ ] Course/content administration.
- [ ] Clear separation between learning content and professional design tools.

## 8. Customer accounts and subscriptions

- [ ] Secure registration, login, logout and account recovery.
- [ ] User profile and account settings.
- [ ] Student verification workflow using student ID, with appropriate privacy controls.
- [ ] Company accounts and employee/seat management.
- [ ] Trial signup and clear trial terms.
- [ ] Proposed pricing to validate before launch: students USD $3/month; companies USD $5/month per user/head.
- [ ] Country/region and currency handling.
- [ ] Subscription status, renewal, cancellation and billing history.
- [ ] Payment gateway integration; evaluate the intended CrediMax/Creditmax option and its requirements before implementation.
- [ ] Payment failure, retry, refund and receipt workflows.
- [ ] No-card trial signup only if the selected gateway and business rules support it.

## 9. Private Admin Dashboard

- [ ] Separate protected administrator access.
- [ ] Role-based permissions: Super Admin, Finance, Customer Support, Technical and Content/Marketplace roles.
- [ ] Individual admin accounts, 2FA where supported, session controls and audit logs.
- [ ] User, student and company account management.
- [ ] Student verification review.
- [ ] Subscription, trial, renewal and cancellation management.
- [ ] Payment and customer support views.
- [ ] KPIs: registrations, active users, subscriptions, trials, revenue, failed payments and renewals.
- [ ] Operational health, errors, performance, storage and backup alerts.
- [ ] Exportable management reports.

## 10. Finance and accounting

- [ ] Subscription revenue and payment transaction records.
- [ ] Gateway settlement and bank reconciliation.
- [ ] Invoice numbering, invoices, receipts and downloadable PDFs.
- [ ] Refunds, credit notes and payment allocations.
- [ ] Expense categories and supporting receipts/documents.
- [ ] Hosting, software, marketing, gateway, staff and administration expense tracking.
- [ ] VAT records and reports where legally applicable.
- [ ] Income, expenses, profit/loss and cash-flow reports.
- [ ] Monthly and annual summaries and export/print options.
- [ ] Permissions and audit trail for financial changes.

Financial and tax rules must be validated with an appropriately qualified Bahrain adviser before production use.

## 11. Missing Records and Reconciliation Monitor

- [ ] Detect successful payments with no matching customer or invoice record.
- [ ] Detect invoices or receipts with missing/mismatched payment references.
- [ ] Identify unmatched gateway/bank settlements.
- [ ] Identify missing expense documents and potential VAT discrepancies.
- [ ] Detect duplicate invoices and incomplete renewal records.
- [ ] Track each issue as Missing, Pending, Matched, Discrepancy or Reviewed.
- [ ] Record reference, date, owner, resolution, reviewer and audit history.
- [ ] Daily exception report and configurable alerts.

## 12. Business plan and 36-month forecast

- [ ] Editable assumptions for student and company subscriptions.
- [ ] Monthly projections across 36 months.
- [ ] Revenue, expenses, gateway fees, hosting, software, marketing, staff and administration assumptions.
- [ ] Profit/loss, cash flow and break-even analysis.
- [ ] Conservative, expected and growth scenarios.
- [ ] Annual summaries, charts and exportable reports.
- [ ] Keep assumptions visible; do not invent or silently hard-code financial figures.

## 13. Proposal Center

- [ ] Company profile and standard proposal templates.
- [ ] Business plan and financial forecast documents.
- [ ] University, student, corporate and institutional proposals.
- [ ] Customizable proposals with recipient, date and proposal history.
- [ ] Supporting images, product screenshots and presentations.
- [ ] PDF/Word/print outputs and document management.

## 14. Security, privacy and reliability

- [ ] Appropriate backend and database architecture.
- [ ] Secure authentication and authorization.
- [ ] Role-based access and least-privilege permissions.
- [ ] Secure handling of credentials, secrets and payment tokens.
- [ ] Audit logs for sensitive actions.
- [ ] Project ownership and access controls.
- [ ] Backups, restore tests and disaster-recovery plan.
- [ ] Privacy, retention and deletion processes.
- [ ] Error monitoring, performance monitoring and security review.

## 15. Future expansion

- [ ] Design/product marketplace and creator portfolios.
- [ ] Multi-vendor capabilities, if commercially and technically justified.
- [ ] University and corporate partnerships.
- [ ] Additional payment methods and international expansion.
- [ ] Further business modules after core platform stability.

## 16. Development phases and sequence

The sequence below is a working plan. Adjust it when technical audits or testing reveal dependencies.

1. **Phase 0 — Protect and document:** maintain the current baseline, use this roadmap, record decisions and create a testing log.
2. **Phase 1 — Audit the existing website/editor:** inspect the current files, map existing functions, reproduce known bugs and identify what can be safely reused.
3. **Phase 2 — Stabilize Architecture Studio:** repair core 2D behavior, dimensions, toolbar/workspace layout, room editing, saving and essential exports; verify 3D behavior.
4. **Phase 3 — Architecture outputs and estimating:** sheets, title blocks, PDF output, quantities and adjustable waste assumptions.
5. **Phase 4 — Fashion Studio:** build and test illustration, technical flats, measurement-driven patterns and 3D garment workflow.
6. **Phase 5 — Platform foundation:** design and implement backend, database, authentication, authorization and secure project storage.
7. **Phase 6 — Accounts and payments:** student/company accounts, subscriptions, gateway integration and billing records.
8. **Phase 7 — Admin and finance:** protected admin portal, accounting workflows, reconciliation monitor and reporting.
9. **Phase 8 — Academy and proposals:** learning content, progress and proposal/document workflows.
10. **Phase 9 — Production readiness:** security, accessibility, performance, backups, legal review, device/browser testing and launch checklist.

Do not attempt to put the entire platform into one HTML file. Separate the public website, design applications, backend services, database, admin portal and financial services as the architecture matures.

## 17. Testing Log

Add an entry for each meaningful test:

| Date | Module / feature | Test steps | Expected result | Actual result | Status | Notes / evidence |
|---|---|---|---|---|---|---|
| 2026-11-30 | Architecture editor — room movement and dimensions | Reproduce moving a room with dimension labels visible | Dimensions move with the room and remain accurate | User reported labels did not follow the room | Needs repair | Reproduce before changing code |
| 2026-11-30 | Architecture editor — workspace layout | Review toolbar, properties panel and drawing canvas | Compact controls with a large usable canvas | User reported toolbar is too large; properties panel should be more compact | Needs improvement | Confirm on desktop and iPad |

## 18. Change and release rules

- Make development changes on `moncad-v5-development`.
- Do not overwrite the existing working baseline without first reviewing and preserving it.
- Keep secrets, passwords, API keys and private credentials out of source code and Git history.
- Make focused changes with clear commit messages.
- Test each change and record the result in the Testing Log.
- Mark a feature Completed only after its acceptance tests pass.
- Review and obtain approval before merging changes into `main` or publishing them to the live site.

---

**Roadmap owner:** MONCAD project  
**Working principle:** Build carefully, test honestly, document decisions, and protect the working version.

### Initial code audit — 30 November 2026

- Confirmed the current editor identifies itself as MONCAD Version 4 and contains the Architecture workspace, room generator, room labels, automatic room dimensions and a compact-ribbon layout layer.
- Confirmed the reported room-dimension movement defect in the code: room dimensions are separate canvas elements linked through `roomId`, while the drag handler originally moved only the selected room.
- **Repair committed to the development branch:** the room drag handler now translates the four associated dimension endpoints whenever that room moves. Room labels are drawn relative to the room and therefore redraw at the new position.
- **Status: Testing required.** The source change was committed, but no browser/device runtime test has yet been performed. Verify room movement, all four dimensions, labels, saving/reopening and undo behavior before marking this repair Completed.
- The editor includes several successive CSS refinement layers for the ribbon and workspace. Review their cascade before making further layout changes; avoid adding another broad override without checking existing rules.
- The editor file contains a large embedded welcome image. Preserve it during edits unless there is a deliberate asset optimization task.
