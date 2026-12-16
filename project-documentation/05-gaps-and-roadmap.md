# 05 — Gaps: Code vs Documents

A record, not a plan. Three parts:

- [A. Stubs and unfinished screens](#a-stubs-and-unfinished-screens)
- [A2. Broken calls — screens that cannot work](#a2-broken-calls--screens-that-cannot-work)
- [B. Code-level inconsistencies](#b-code-level-inconsistencies)
- [C. What the business documents promise and the code does not have](#c-what-the-business-documents-promise-and-the-code-does-not-have)

---

## A. Stubs and unfinished screens

Navigation exists and the role can click it, but the screen renders a placeholder or is blank.

**Every role's dashboard home is blank.** `AdminDashboard.jsx`, `DoctorDashboard.jsx`,
`ReceptionistDashboard.jsx`, `PharmacistDashboard.jsx` and `LabTechnicianDashboard.jsx` all render
an empty `<div>`. Every user lands on an empty page after login.

| Role | Route | What renders today | Impact |
|---|---|---|---|
| **All five** | `/…/dashboard/home` | empty `<div>` | No landing view, no KPIs, no "today" summary anywhere |
| Doctor | `/doctor/dashboard/appointments` | `<div>Manage Appointments</div>` | No appointment feature exists anywhere — no model, no endpoint |
| Doctor | — | no dashboard | The deck's "personal visit stats, patient volume" is not built |
| Doctor | `/doctor/dashboard/prescriptions` | `<div>Manage Prescriptions</div>` | Prescriptions are written inside the diagnosis modal instead |
| Doctor | `/doctor/dashboard/settings` | `<div>Settings</div>` | — |
| Pharmacist | `/pharmacist/dashboard/prescriptions` | `<div>Manage prescriptions</div>` | **The dispensing loop is not closed** — see B3 |
| Pharmacist | `/pharmacist/dashboard/settings` | `<div>Settings</div>` | — |
| Lab Technician | `/labtechnician/dashboard/tests` | `<div>Manage Tests</div>` | **The lab result loop is not closed** — see B2 |
| Lab Technician | `/labtechnician/dashboard/settings` | `<div>Settings</div>` | — |
| Receptionist | `/receptionist/dashboard/medical-records` | `<div>Manage Medical Records</div>` | Records are reachable through the patient profile instead |
| Receptionist | `/receptionist/dashboard/settings` | `<div>Manage Settings</div>` | — |
| Admin | `/admin/dashboard/expenses` | `<div>Manage Expenses</div>` | The Expenses API has no UI for either of its two roles |

Also commented out in every role's route file and sidebar: **notifications**
(`dashboard/notifications`). There is no notification model, endpoint or screen.

---

## A2. Broken calls — screens that cannot work

These are not missing features; they are screens that call an endpoint the backend does not have,
or send data in a way the backend does not read. Each one fails silently or with a 404 at runtime.

| # | Screen | Calls | Backend reality | Result |
|---|---|---|---|---|
| 1 | `IssueManagement/AssignIssue.jsx` | `PUT /issues/assign/:id` | route is `PUT /issues/:id/assign` | **Assigning an issue always 404s** |
| 2 | `PatientManagement/.../ScheduleVisitModal.jsx` | sends `paymentMethod` in the JSON **body** | `addVisit` reads it from `req.query` | **Every payment is stored as `Cash`**, whatever was picked |
| 3 | `pages/Doctors/Doctors.jsx`, `components/Doctors/DoctorList.jsx` | `GET /doctors/approved` | no such route | Public doctor listing never loads |
| 4 | `pages/Doctors/DoctorDetails.jsx`, `SidePanel.jsx` | `GET /doctors/doctor/:id` | no such route | Public doctor profile never loads |
| 5 | `pages/Doctors/SidePanel.jsx` | `POST /appointments/create-appointments` | no appointments module at all | Public "book appointment" does nothing |
| 6 | `pages/Doctors/FeedbackForm.jsx` | `POST /reviews/create` | no reviews module | Patient feedback cannot be submitted |
| 7 | `pages/Doctors/FeedbackForm.jsx` via `hooks/useFetchData.jsx` | `GET /users/profile/me` | route is `GET /users/profile` | Always errors |
| 8 | `hooks/useFetchData.jsx` | requires a readable `token=` cookie | cookies are `accessToken` / `refreshToken` and **httpOnly** | The hook always returns *"Authentication required"* |
| 9 | `ProductTab/index.jsx` for a pharmacist | navigates to `/pharmacist/dashboard/products/add` and `/products/stats` | neither route exists in `PharmacistRoutes.jsx` | Buttons land on the blank pharmacist dashboard |
| 10 | `PurchaseTab/index.jsx` | links to `/admin/dashboard/purchases/dashboard` (hard-coded) | purchases routes exist only for admin anyway | Harmless today, breaks if the tab is given to another role |
| 11 | `components/.../AddProduct.jsx` | `POST /inventory/add` | endpoint exists, but **no page imports this component** | The legacy inventory API has no reachable UI |
| 12 | `doctorController.getAllDoctors` filters | `specialization`, `department` | neither field exists on `userSchema` | Those filters never match |
| 13 | `patientController.getAllPatients` filter | `Visit.distinct("patientId", { doctorIds })` | the field is `doctors.doctorId` | Filtering patients by doctor returns nothing |

**The whole public Doctors section (items 3–7) is dead code** from the earlier appointment-booking
product. It is reachable from the public site's navigation.

## B. Code-level inconsistencies

Facts about the current code that anyone extending it should know. Listed as observations, with no
recommendation attached.

### B1. Two parallel stock systems

| | Legacy | Current |
|---|---|---|
| Collection | `Inventory` | `Product` → `Batch` |
| Route | `/api/v1/inventory` | `/api/v1/products`, `/api/v1/batches` |
| Supplier | a free-text string field | a `Supplier` document with GSTIN |
| Purchasing | none — stock is typed in directly | `Purchase` invoices with line items |
| Expiry | one date per item | per batch |
| Roles | admin, receptionist, doctor, pharmacist | admin, pharmacist, doctor, labtechnician |
| Screens | `ProductTab/AddItem` writes here in some paths | the full ProductManagement component set |

Both are mounted and both work. **The Expenses module reports on `Inventory`, not on `Purchase`**,
so expense figures do not reflect purchase invoices.

### B2. A lab technician cannot record a lab result

`labTests[]` lives inside `diagnoses[]` inside the `Visit`. The only endpoints that write a
diagnosis — `POST/PUT/DELETE /patients/diagnosis/*` — are `authorize("doctor")`. The lab technician
has read access to patients and visits and nothing more. There is no `PATCH /labtest/:id` or report
upload endpoint, and the Test Results screen is a placeholder. A completed result can therefore only
be entered by the doctor editing the diagnosis.

### B3. The pharmacist cannot record a dispense

`visitSchema.prescribedMedicines[]` is a complete subdocument — medicine reference, dosage,
quantity, duration, instructions, `isFulfilled`, `fulfilledAt` and a per-item payment object — but
**no controller ever writes to it**. There is no endpoint to add a prescribed medicine, mark it
fulfilled, or take payment for it. The pharmacist reads the free-text `prescription` string on the
diagnosis instead, and dispensing leaves no trace in the system.

Related: `prescribedMedicineSchema.medicineId` references a model named `"Medicine"`, which is
registered as a **discriminator** of `Product`, not as a standalone model — `populate("medicineId")`
would need to resolve through `Product`.

### B4. `addVisit` writes fields that do not exist on the schemas

In `patientController.js` → `addVisit`:

- `new Visit({ patientId, doctorIds: [], visitType })` — `visitSchema` has `doctors[]`, not
  `doctorIds`, so the value is dropped.
- `patient.activeVisitId = newVisit._id` — `patientSchema` has no `activeVisitId` field, so the
  assignment is silently discarded in Mongoose's default (non-strict-throw) mode.

The visit itself is created correctly; only these two assignments are no-ops.

The same pattern appears elsewhere:

- `specialization` and `department` are written to `User` by `register`, `updateUser` and
  `updateProfile`, and filtered on by `getAllDoctors` — but `userSchema` declares neither, so they
  are never stored and never match.
- `patientSchema.assignedDoctor[]` is never written: assignment goes to `visit.doctors[]` instead.
  `getAllPatients` even excludes the field from its projection.

### B5. `doctorSchema.js` is an orphan

`models/doctorSchema.js` defines a full practitioner model — ticket price, specialisation,
qualifications, experiences, bio, time slots, reviews, `averageRating`, `isApproved`, an
`appointments` array — from an earlier appointment-booking design. The live system identifies
doctors as `User` documents with `role: "doctor"`; `doctorController.getAllDoctors` queries `User`.
No controller reads or writes `Doctor`. It also references `Review` and `Appointment` models that
do not exist in the codebase.

### B6. The Issues router has no `authorize()`

`issueRoute.js` is the only router mounted with `authenticate` alone. Any logged-in role may call
any issue endpoint, including `PUT /issues/:id/assign` and `DELETE /issues/:id`. Scope is applied
inside `getAllIssues` (`const filter = userRole === "admin" ? {} : { createdBy: userId }`) and
therefore only to the list call — `GET /issues/:id`, `PUT /issues/:id` and `DELETE /issues/:id`
depend on the controller's own checks rather than on route-level role gating.

### B7. Doctors hold stock permissions with no stock navigation

`productRoute`, `batchRoute`, `supplierRoute` and `purchaseRoute` all declare
`authorize("admin", "pharmacist", "doctor", "labtechnician")`. The doctor's route file and sidebar
expose none of those screens, so the permission is reachable only by calling the API directly.

### B7a. The payment method is collected but discarded

`ScheduleVisitModal` offers Cash / Card / UPI / Insurance / Check and posts the choice in the
request body; `addVisit` destructures `paymentMethod` from `req.query`. The value is therefore
always `undefined` and the payment is written with the `"Cash"` fallback. Payment-method reporting
and the method filter on `GET /payments` are consequently meaningless.

### B7b. The structured prescription is thrown away at the last step

`AddPrescription.jsx` is a full prescription builder — it searches the product catalogue and
collects quantity, timings and instructions per medicine. `AddDiagnosis.jsx` then flattens the
selection into a single text string before posting, so the link to the product, the quantities and
the timings are lost. This is the data `prescribedMedicines[]` was designed to hold.

### B8. Duplicated enum values

`issueSchema.category` lists `"Pharmacy"` and `"OtherDepartment"` twice each in the same enum array.
Harmless to Mongoose, but it shows up in any UI generated from the enum.

### B9. Cookie flags are hard-coded for production

`utils/setAuth.js` sets `secure: true, sameSite: "none"` unconditionally — the environment-aware
variants are commented out. Cookies will not be stored over plain `http://localhost`, so local
development requires HTTPS or a code change.

### B10. Mixed response envelopes

`utils/sendResponse.js` (`sendSuccess` / `sendError`) is used by auth, admin, user, payment,
purchase and supplier controllers. Patient, issue, inventory and expense controllers call
`res.status().json()` directly with their own field names (`issues`, `statistics`, `totalDoctors`,
`message` only). Frontend code therefore has to handle more than one shape — visible in
`AuthContext.jsx`, which reads `result.data?.role || result.role`.

### B11. Leftovers

- `frontend/src/config.js` exports `token` from `localStorage`, a remnant of pre-cookie auth; the
  app authenticates by cookie and never uses it.
- `generateAccessToken(user, userRole)` accepts a second argument that no caller passes.
- `authMiddleware.authenticate` re-checks `decoded.exp` after `jwt.verify`, which already rejects
  expired tokens.
- `authLimiter` is commented "max 10 requests per IP" but is set to `max: 100`.
- `userRoute.js` has an `errorMessage: "InvalidRated user ID"` typo.
- `backend/src/controllers/patientSummaryController.js` has no matching route file of its own — its
  two handlers are mounted inside `patientRoute.js`.

---

## C. What the business documents promise and the code does not have

Mapped from `../Docs/`. "Source" names the document the claim comes from.

### C1. From `Overall-SaaS-Architecture.docx` — the HealthFlow four-site SaaS

The DOCX describes a multi-tenant SaaS with four separate web properties. The codebase implements
**one** of them, and in single-tenant form.

| Promised | Status in code |
|---|---|
| `healthflow.com` — marketing site with Home, Features, Pricing, FAQ, Contact | 🟡 Partial — the public pages exist (Home, Services, Contact, FAQ components) but there is no Pricing and no SaaS positioning |
| `app.healthflow.com` — the HMS dashboard, role-based | ✅ **This is what the codebase is** |
| `healthflow.com/hospital/:slug` — public patient appointment-booking portal, per-hospital branding, custom domains, iframe embedding | ⛔ Not built — no public booking, no slug routing, no branding settings |
| `internal.healthflow.com` — internal panel to manage tenants, plans and billing | ⛔ Not built |
| Multi-tenancy — hospitals as tenants, data isolation | ⛔ Not built — no tenant/organisation model; one deployment serves one hospital |
| Subscription billing, Stripe / Razorpay logs, plan tiers ("Pro Plan") | ⛔ Not built |
| Support tickets from tenants, admin-side password reset, onboarding | 🟡 The internal Issue tracker exists, but it is for hospital staff, not for tenants |
| System-wide analytics and logs across tenants | ⛔ Not built |

### C2. From the HMS presentation PDF

The deck's role-by-role feature lists, checked against the code.

**Authentication** — everything claimed is built: role-based login for all five roles, admin-handled
registration and verification, secure cookie-based login, OTP login, OTP for registration and
password reset. Two qualifications: the deck says OTP goes to "registered email **and phone
number**" — the code sends e-mail only, there is no SMS integration; and "admin handles all user
registration" is stronger than it sounds — registration is **only** possible from an admin
invitation link, there is no open sign-up at all.

**Admin dashboard**

| Claimed | Status |
|---|---|
| User management — see, edit, verify/un-verify, delete | ✅ Built — note "add user" is an **e-mail invitation**, not direct creation |
| Patient management — details, visit history, diagnosis, assigned doctors | ✅ Built (read) |
| Payment management — details, by patient, by filter | ✅ Built |
| Expenses management — see, edit, add, filter by type / date / month | 🟡 API only, **no screen**; cannot *add* an expense — the API has no create route |
| Inventory management — details, history, filters | ✅ Built via Products + Batches (the module literally called *Inventory* in the code has no UI) |
| Settings — fees management, software management settings | 🟡 Fees management built; "software management settings" does not exist |

**Receptionist dashboard**

| Claimed | Status |
|---|---|
| Register patients | ✅ Built |
| Add a new visit — new / follow-up / emergency | ✅ Built (five types) |
| Edit patient details, check history | ✅ Built |
| Assign / update doctor per visit | ✅ Built — `PATCH /patients/assign?doctorId&visitId` attaches the doctor to the visit, and several doctors can share one |
| Patient trend and graphs | ✅ Built — new vs old cases by date and by month, inside the Patients tab |
| Payments — see, edit, by patient, by filter, dashboard with graphs | 🟡 Read and graphs built; **payments cannot be edited** — the API is read-only |
| Issue management — add, check, status, delete | ✅ Built |

**Doctor dashboard**

| Claimed | Status |
|---|---|
| Check patient profile | ✅ Built |
| Add diagnosis, add symptoms | ✅ Built |
| Add / edit prescriptions | 🟡 Prescription is a free-text field on the diagnosis; the structured prescription model is unused and the Prescriptions screen is a stub |
| Assign / edit lab test | 🟡 A doctor can attach lab tests; nobody can complete them (B2) |
| Dashboard with personal visit stats and patient volume | ⛔ Not built — the doctor dashboard is an empty page |
| Issue management | ✅ Built |

**Pharmacist and lab technician dashboards** — the deck shows no feature slides for these two roles,
and in the code both are the least complete (blank dashboards, stubbed core screens).

**Cross-cutting claims in the deck's opening slides**

| Claimed | Status |
|---|---|
| "Comprehensive online consultation platform" — secure chat, video consultations, care anytime | ⛔ Not built — no chat, no video, no messaging of any kind |
| "Seamless patient–doctor appointments" — patients book directly on real-time doctor availability | ⛔ Not built — patients have no login; no availability, slots or booking |
| "Real-time insights" | 🟡 Statistics endpoints and graphs exist, computed on request; nothing is real-time / pushed |

### C3. From `Health and Wellness SaaS- Latest.pdf` (July 2024)

A different product specification — a Health and Wellness **Practitioners** Platform on React +
**Java / Spring Boot / SQL / Hibernate on AWS**, with roles **SuperAdmin / Owner, Admin / Doctor,
SemiAdmin / Receptionist, User / Patient**, plus practice analytics, website and blog management,
patient reviews and patient check-in.

This does not describe the current system: different backend stack, different database paradigm,
different role model (it has a patient role and a super-admin; One Healthcare has neither), and
features — blog management, review responses, practice marketing analytics — that have no
counterpart in the code. Treat it as **historical context only**, not as a specification of this
codebase.

---

## Summary

```mermaid
pie showData
    title "Documented features by implementation status"
    "Built and usable" : 20
    "Partial — API without UI, or UI without the loop closed" : 9
    "Broken at runtime — wrong endpoint or dropped data" : 13
    "Stub or not built" : 13
```

The clinical spine (patient → visit → payment → diagnosis), staff invitation and administration,
fee configuration, the stock and procurement chain and the issue tracker are all genuinely built
and usable.

Four things to carry away:

1. **Five blank dashboards.** Every role lands on an empty page; none of the promised "insights at
   a glance" exists.
2. **Two loops do not close.** A lab technician cannot record a result and a pharmacist cannot
   record a dispense — in both cases the schema is ready and the endpoint is missing.
3. **Thirteen runtime breakages** (section A2), of which three bite daily users: issue assignment
   404s, the payment method is silently discarded, and the pharmacist's stock-intake buttons go
   nowhere.
4. **The entire patient-facing vision is unbuilt** — appointments, portal, telemedicine,
   multi-tenancy, billing — and the public Doctors pages that gesture at it are dead code calling a
   backend that was never written.
