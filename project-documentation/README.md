# One Healthcare — System Documentation

A documentation pack for the **One Healthcare** Hospital Management System: how the software flows,
what modules it has, and what each role can do.

Everything here was written by reading the actual code in `../One-healthcare/` (Express + MongoDB
backend, React + Vite frontend) and the business documents in `../Docs/`.

> **Rule used throughout:** documents `01`–`04` describe the system **as it is built today**.
> Anything that only exists in the business documents, or that is a UI placeholder, is recorded
> separately in `05-gaps-and-roadmap.md`. Nothing is presented as working unless the code does it.

---

## Contents

| File | What it answers |
|---|---|
| [01-system-flow.md](01-system-flow.md) | How the software flows end to end — context, request lifecycle, staff invitation and auth flows, the patient journey, visit/payment, procurement and the stock-intake wizard, issues. |
| [02-modules-and-features.md](02-modules-and-features.md) | The module list and the features inside each module, with files, screens, allowed roles and build status. |
| [03-roles-and-role-flows.md](03-roles-and-role-flows.md) | The 5 roles: menu, routes, API permissions, features and a flow diagram per role, plus the role × module matrix. |
| [04-architecture-reference.md](04-architecture-reference.md) | Stack, layers, folder map, data model (ER diagram), auth/token scheme, full API endpoint table. |
| [05-gaps-and-roadmap.md](05-gaps-and-roadmap.md) | Stubs, **13 screens that break at runtime**, code inconsistencies, and every feature the business docs promise that the code does not have. |
| [diagrams.html](diagrams.html) | All 24 diagrams on one page, rendered — open in a browser, nothing to install, works offline. |
| `pdf/` | PDF of every document (diagrams rendered, A4 landscape) plus `One-Healthcare-Complete-Documentation.pdf` containing all six in one file. |
| `build_diagrams.py` + `mermaid.min.js` | Regenerates `diagrams.html` from the Markdown. `python build_diagrams.py`. |

---

## The system in one paragraph

One Healthcare is a **single-tenant, staff-facing** hospital management system. Five staff roles —
admin, receptionist, doctor, pharmacist, lab technician — sign in to a role-specific dashboard.
Accounts exist only by admin invitation; there is no open sign-up.
Patients are records in the system, not users: they have no login. A receptionist registers a
patient and opens a **visit**, which automatically creates a **payment** priced from a configurable
fee table. A doctor is assigned to the visit and records a **diagnosis** containing symptoms, a
prescription and any **lab tests**. Alongside the clinical side, the system manages **stock**
(products, batches, expiry, low-stock), **procurement** (suppliers, purchase invoices) and an
internal **issue tracker** for staff tickets.

---

## How to read the diagrams

Every diagram is written as a [Mermaid](https://mermaid.js.org) code block inside the Markdown.

- **GitHub / GitLab / Notion / Obsidian** — renders automatically.
- **VS Code** — install the *Markdown Preview Mermaid Support* extension, then `Ctrl+Shift+V`.
- **No tooling at all** — open `diagrams.html` in any browser. It renders every diagram from a CDN
  and needs no build step.

To edit a diagram, change the Mermaid text in the `.md` file and mirror the change in
`diagrams.html` (both hold the same diagram source).

---

## Source material

| Source | Used for |
|---|---|
| `../One-healthcare/backend/` | Modules, endpoints, permissions, data model, business rules |
| `../One-healthcare/frontend/` | Screens, navigation, role menus, which features have a UI |
| `../Docs/Overall-SaaS-Architecture.docx` | The intended multi-site SaaS vision (gap analysis) |
| `../Docs/Presentation - Hospital Management System….pdf` | The marketed feature list per role (gap analysis) |
| `../Docs/Health and Wellness SaaS- Latest.pdf` | An earlier, different product spec (Java/Spring, different roles) — historical only |

Last reviewed against the codebase: **15 December 2026** (second pass — every controller, route,
screen and API call in the frontend was read and cross-checked).
