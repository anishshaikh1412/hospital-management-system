# One Healthcare | Modules and features

## Verification by module

18 December 2026 · Checked a temporary copy with the project lockfiles. Chromium rendered the home page. Opening /admin/dashboard/users without a session redirected to /auth/login and showed password and OTP options. The shorter /login route returned the application's 404 page.

The Express checks mounted the actual auth and patient routers with JSON parsing, cookie parsing and error handling on loopback. Empty login and registration requests returned 400. A patient creation request without credentials returned 401. These cases exercised validation and access control before database writes. No authenticated patient journey or external email was tested.

| Module | Frontend | Backend |
|---|---|---|
| 01 · Authentication | Passed · sign-in rendered | Passed · invalid input |
| 02 · Profile | Code-reviewed | Code-reviewed |
| 03 · Invitations | Passed · guest redirect only | Code-reviewed |
| 04 · Fees | Code-reviewed | Code-reviewed |
| 05 · Doctors | Code-reviewed | Code-reviewed |
| 06 · Patients | Code-reviewed | Passed · guest denial |
| 07 · Visits | Code-reviewed | Code-reviewed |
| 08 · Diagnosis | Code-reviewed | Code-reviewed |
| 09 · Lab | Code-reviewed | Code-reviewed |
| 10 · Payments | Code-reviewed | Code-reviewed |
| 11 · Expenses | Code-reviewed | Code-reviewed |
| 12 · Products | Code-reviewed | Code-reviewed |
| 13 · Batches | Code-reviewed | Code-reviewed |
| 14 · Suppliers | Code-reviewed | Code-reviewed |
| 15 · Purchases | Code-reviewed | Code-reviewed |
| 16 · Legacy inventory | Code-reviewed | Code-reviewed |
| 17 · Issues | Code-reviewed | Code-reviewed |
| 18 · Reports | Code-reviewed | Code-reviewed |
| 19 · Public website | Passed · home rendered | No separate public API test |
| 20 · Dashboard | Passed · guest redirect only | Code-reviewed |
| 21 · Email | Code-reviewed | Code-reviewed |
| 22 · Settings | Code-reviewed | Code-reviewed |

Every module in One Healthcare, what it does, which files hold it, which roles may use it, and how
complete it is.

**Status legend**

| Badge | Meaning |
|---|---|
| **Built** | Frontend and API implementations present. See verification above for test scope. |
| **Partial** | API present, UI missing or incomplete (or the reverse) |
| **Stub** | Navigation exists, the screen is a placeholder |

> **All five role dashboards (`/…/dashboard/home`) render an empty page.** Every role lands on a
> blank screen after login and has to use the sidebar. The work happens in the tab screens below.

---

## Module map

```mermaid
flowchart TB
    AUTH[" Authentication"] --> USR[" User & Profile"]
    USR --> ADM[" Admin / User Management"]
    ADM --> FEE[" Fee Configuration"]

    subgraph Clinical["Clinical core"]
        PAT[" Patient"] --> VIS[" Visit"]
        VIS --> DIAG[" Diagnosis"]
        DIAG --> LABT[" Lab Tests"]
        DIAG --> RX[" Prescription"]
    end

    subgraph Money["Money"]
        PAY[" Payments"]
        EXP[" Expenses"]
    end

    subgraph Supply["Stock & supply chain"]
        PRODM[" Products"] --> BAT[" Batches"]
        SUPP[" Suppliers"] --> PUR[" Purchases"]
        PUR --> BAT
        INV[" Inventory (legacy)"]
    end

    ISS[" Issues"]
    DOCDIR[" Doctor Directory"]

    AUTH -.->|"guards every module"| Clinical
    AUTH -.-> Money
    AUTH -.-> Supply
    AUTH -.-> ISS
    FEE -->|"prices"| VIS
    VIS -->|"auto-creates"| PAY
    INV -->|"is the data source for"| EXP
    RX -.->|"dispensed from"| BAT
    DOCDIR -->|"used to assign"| VIS
```

---

## Summary

| # | Module | Base path | Roles with API access | Status |
|---|---|---|---|---|
| 1 | Authentication | `/api/v1/auth` | public | Built |
| 2 | User & Profile | `/api/v1/users` | all logged-in | Built |
| 3 | Admin — User & Invite Management | `/api/v1/admin` | admin | Built |
| 4 | Admin — Fee Configuration | `/api/v1/admin/fees` | admin | Built |
| 5 | Doctor Directory | `/api/v1/doctors` | admin, receptionist | Built |
| 6 | Patient Management | `/api/v1/patients` | all five roles (write: doctor, receptionist) | Built |
| 7 | Visit Management | `/api/v1/patients/addVisit` … | doctor, receptionist (read: all) | Built |
| 8 | Diagnosis & Prescription | `/api/v1/patients/diagnosis` | doctor only | Partial |
| 9 | Lab Tests | inside the visit document | doctor writes, lab tech reads | Partial |
| 10 | Payments (reporting) | `/api/v1/payments` | admin, receptionist | Built |
| 11 | Expenses | `/api/v1/expenses` | admin, pharmacist | Partial |
| 12 | Products | `/api/v1/products` | admin, pharmacist, doctor, labtechnician | Built |
| 13 | Batches | `/api/v1/batches` | admin, pharmacist, doctor, labtechnician | Built |
| 14 | Suppliers | `/api/v1/suppliers` | admin, pharmacist, doctor, labtechnician | Built |
| 15 | Purchases | `/api/v1/purchases` | admin, pharmacist, doctor, labtechnician | Built |
| 16 | Inventory (legacy) | `/api/v1/inventory` | admin, receptionist, doctor, pharmacist | Partial API only, no UI |
| 17 | Issue Tracker | `/api/v1/issues` | all logged-in | Built |
| 18 | Reports & Analytics | spread across modules | admin, receptionist | Built |
| 19 | Public Website | frontend only | public | Partial — Doctors pages broken |
| 20 | Dashboard Shell | frontend only | all logged-in | Built |
| 21 | E-mail Notifications | — | system | Built |
| 22 | Settings | `/admin/dashboard/settings` | admin only | Partial |

---

## 1. Authentication  Built

**Purpose** — identity, sessions and account recovery for staff.

| | |
|---|---|
| Routes | `backend/src/routes/authRoute.js` |
| Controller | `backend/src/controllers/authController.js` |
| Models | `authSchema.js`, `userSchema.js` |
| Validation | `middleware/validations/authValidation.js` |
| Mail | `services/emailService.js`, `services/sendEmail.js`, `services/templates/` — 6 HTML templates: `registrationInvite`, `otpRegistration`, `successRegistration`, `otpLogin`, `resetPassword`, `successResetPassword` |
| Screens | `frontend/src/pages/Auth/` — Login, SignUp, ConfirmRegistration, RequestLoginOtp, VerifyLoginOtp, ForgotPassword, VerifyResetPasswordOtp, ResetPassword |

**Features**

- **Invite-only registration** — the admin invites an e-mail, the backend signs a 1-hour JWT and
  mails a `?token=…` link; the sign-up screen pre-fills e-mail and role from it and refuses to work
  without it. Confirmation is then by e-mail OTP
- E-mail + password login, returning the role so the SPA can route
- Passwordless login by OTP, with resend and a 429 cool-down while an OTP is still valid
- Forgot password → OTP → verify → reset, with a resend path
- Refresh-token endpoint that re-issues the access cookie
- Logout clearing both cookies
- bcrypt password hashing and bcrypt-hashed OTPs with a 10-minute expiry
- Rate limiting of 100 requests / 15 min on this router (`authLimiter`)
- `toJSON` on the `Auth` model strips password and OTP fields from every response

---

## 2. User & Profile  Built

**Purpose** — the signed-in user's own identity and extended profile.

| | |
|---|---|
| Routes | `backend/src/routes/userRoute.js` |
| Controller | `backend/src/controllers/userController.js` |
| Models | `userSchema.js`, `userDetailsSchema.js` |
| Screens | `frontend/src/pages/Dashboard/Common/ProfileTab/` |

**Features**

- `GET /users/profile` — the call the SPA makes on boot to restore the session and learn the role
- `GET /users/profile/full` — profile joined with `UserDetails`
- `PATCH /users/profile` — update own details: date of birth, address, city, district, state, pin
  code, bio, plus repeatable **education** entries (college, degree, university, passing year) and
  **work experience** entries (position, company, location, dates, description)
- Available identically to all five roles

---

## 3. Admin — User & Invite Management  Built

**Purpose** — the admin invites and controls every staff account. No account can exist without an invitation.

| | |
|---|---|
| Routes | `backend/src/routes/adminRoute.js` (`router.use(authenticate, authorize("admin"))`) |
| Controller | `backend/src/controllers/adminController.js` |
| Screens | `frontend/src/pages/Dashboard/Admin/UserManagement/` — index, UserTable, UserStats, AddUserModal, UserEditModal, UserProfile |

**Features**

- **Invite a staff user** — `POST /admin/addUser` takes only `{ email, role }`; it creates nothing,
  it signs a 1-hour JWT and e-mails a registration link. The account appears once the invitee
  completes sign-up
- List users with pagination, search and filters — `GET /admin/users`
- View one user in full — `GET /admin/user/:id`
- Edit a user — `PUT /admin/user/:id`
- Delete a user — `DELETE /admin/user/:id`, cascading to the `Auth` and `UserDetails` documents
- Verify or un-verify an account — `PATCH /admin/user/:id/verify` (an unverified account cannot log in)
- Workforce statistics — `GET /admin/users/stats` returns headcount per role (doctors, admins,
  receptionists, pharmacists, lab technicians) and the total
- Verification is a **toggle**, so the same button blocks an account and restores it

---

## 4. Admin — Fee Configuration  Built

**Purpose** — the price of each visit type, which drives every payment in the system.

| | |
|---|---|
| Model | `backend/src/models/feeConfigSchema.js` |
| Screens | `frontend/src/pages/Dashboard/Admin/Settings/Components/FeeManagement.jsx` |

**Features**

- List all configured fees — `GET /admin/fees`
- Read the fee for one visit type — `GET /admin/fees/:visitType`
- Create or update a fee — `PUT /admin/fees` (upsert)
- Types priced: Registration, Renewal, Checkup, Follow-up, Emergency
- Every change records `lastUpdatedAt`. `lastUpdatedBy` exists on the schema but the controller
  never sets it, so fee changes are not attributed to a person

---

## 5. Doctor Directory  Built

**Purpose** — finding a doctor to assign to a patient.

| | |
|---|---|
| Routes | `backend/src/routes/doctorRoute.js` |
| Controller | `backend/src/controllers/doctorController.js` (queries `User` where `role: "doctor"`) |
| Screens | `frontend/src/pages/Dashboard/Receptionist/DoctorTab/` and the public `frontend/src/pages/Doctors/` |

**Features**

- Search doctors by name, e-mail or phone
- The endpoint also accepts `specialization` and `department` filters, but neither field exists on
  `userSchema`, so those two filters never match anything
- Pagination and sorting
- Restricted to **admin** and **receptionist** — the roles that assign doctors

---

## 6. Patient Management  Built

**Purpose** — the patient master record and its history.

| | |
|---|---|
| Routes | `backend/src/routes/patientRoute.js` |
| Controllers | `patientController.js`, `patientSummaryController.js` |
| Models | `patientSchema.js`, `visitSchema.js` |
| Screens | `frontend/src/pages/Dashboard/Common/PatientTab/` and `frontend/src/components/Dashboard/Components/PatientManagement/` |

**Features**

- Register a patient — name, phone (unique), gender, date of birth, address, village, city,
  district, state, pin code, blood group — *doctor, receptionist*
- Edit patient details — *doctor, receptionist*
- Delete a patient, cascading to their visits and payments — *doctor, receptionist, admin*
- List and search patients — *all five roles*
- Full patient detail with visit history — *all five roles*
- **Assign / unassign a doctor to a visit** — `PATCH /patients/assign?doctorId&visitId` pushes
  `{ doctorId, doctorName }` onto `visit.doctors[]`; several doctors can share one visit —
  *receptionist only*
- List filters: free-text search, name, phone, gender, visit type, and status `active` / `expired`
  (computed from `validUntil`). The `doctorId` filter queries a `doctorIds` field that does not
  exist on the visit schema, so filtering patients by doctor returns nothing
- Patient statistics — *admin, receptionist*: `stats/date` splits the visits in a range into
  **new cases** (`visitType = Registration`) and **old cases**; `stats/year` gives the same split
  month by month. Both take dates as **DD-MM-YYYY**

**Screens include** AddPatient, PatientTable, PatientProfile, PatientCard, PatientEditModal,
AssignDoctorModal, VisitHistory, VisitDetailsModal, ScheduleVisitModal, DiagnosisModal,
AddDiagnosis, EditDiagnosisModal, DeleteDiagnosisModal, PrescriptionModal, AddPrescription,
StatsByDate, StatsByMonth.

---

## 7. Visit Management  Built

**Purpose** — one episode of care, and the event that creates revenue.

**Features**

- Open a visit — `POST /patients/addVisit?patientId&visitType&paymentMethod` — *doctor, receptionist*
- The screen is a guided modal: pick the visit type, see the fee, pick a payment method, then
  optionally assign the doctor in the same flow (`ScheduleVisitModal.jsx`)
- The same call prices the visit from `FeeConfig` and **creates the Payment record**
- Read a visit with its payment attached — `GET /patients/getVisit/:visitId` — *all five roles*
- Delete a visit — *doctor, receptionist*
- `Renewal` visits get `validUntil` = three months ahead
- A visit carries the assigned doctors, the diagnoses and the prescribed medicines as subdocuments

---

## 8. Diagnosis & Prescription  Partial

**Purpose** — the doctor's clinical record for a visit.

**Features — built on the API**

- Add a diagnosis — `POST /patients/diagnosis/add` — symptoms, diagnosis, prescription (required),
  lab tests and notes — **doctor only**
- Edit a diagnosis — `PUT /patients/diagnosis/:diagnosisId` — **doctor only**
- Delete a diagnosis — `DELETE /patients/diagnosis/:diagnosisId` — **doctor only**
- Every diagnosis stores `doctorId` and `diagnosedAt`
- A **prescription builder** backs the free-text field (`AddPrescription.jsx`): search the product
  catalogue, pick medicines, set quantity, timings and instructions. The selection is then
  flattened into one `prescription` string — the structured items are not stored
- The prescription can be exported as a printable PDF — `PrescriptionModal.jsx` using `jspdf` + `jspdf-autotable`
- `labTests` is sent as an **array of test names (strings)**; the API turns each into a lab test
  with status `Pending`

**Partial** — the `prescribedMedicines[]` array on the visit (medicine, dosage, quantity, duration,
instructions, `isFulfilled`, per-item payment) exists on the schema but has **no endpoint and no
pharmacist screen**. The `/doctor/dashboard/prescriptions` and `/pharmacist/dashboard/prescriptions`
routes are placeholders.

---

## 9. Lab Tests  Partial

**Purpose** — tests ordered by a doctor and completed by a lab technician.

**Features**

- A doctor attaches `labTests[]` to a diagnosis by name; the API stores each as
  `{ testName, status: "Pending" }`
- Status is `Pending` or `Completed`, and the schema tracks `uploadedBy` and `uploadedAt`
- A lab technician can read the patient and visit (`GET /patients`, `GET /patients/getVisit/:visitId`)
- The report file URL is validated as a URL before it is stored

**Partial** — there is **no endpoint to complete a test or upload a report**, and
`/labtechnician/dashboard/tests` is a placeholder. Today a lab result can only reach the system
through the doctor editing the diagnosis.

---

## 10. Payments  Built *(reporting only)*

**Purpose** — reading and analysing the money collected.

| | |
|---|---|
| Routes | `backend/src/routes/paymentRoute.js` — four GET routes, no write routes |
| Screens | `frontend/src/pages/Dashboard/Common/PaymentTab/` + `components/Dashboard/Components/PaymentManagement/` |

**Features**

- List payments with filters and pagination — `GET /payments`
- One payment in full — `GET /payments/:id` returns the payment, its visit, the patient and the
  doctors on that visit
- Payments in a date range — `GET /payments/by-date` (dates as **DD-MM-YYYY**)
- Month-by-month summary for a year — `GET /payments/by-year`
- Screens: PaymentTable, PaymentStats, PaymentPatientProfile, DailyPaymentGraph, MonthlyPaymentGraph
- Methods recorded: Cash, Card, UPI, Insurance, Check
- **Payments are created only by the visit endpoint** — there is no "take a payment" API
- The payment method chosen in the visit modal is sent in the request **body** while the controller
  reads it from the **query string**, so every payment is stored as `Cash`

---

## 11. Expenses  Partial

**Purpose** — what the hospital spent, reported from purchased stock.

| | |
|---|---|
| Routes | `backend/src/routes/expenseRoute.js` |
| Controller | `backend/src/controllers/expenseController.js` — reads the **`Inventory`** collection |

**Features**

- Expenses for a date or a date range, paginated (limit capped at 100) — `GET /expenses/date`
- Expense statistics — `GET /expenses/stats`
- One expense — `GET /expenses/:id`; update — `PUT /expenses/:id`; delete — `DELETE /expenses/:id`
- Restricted to **admin** and **pharmacist**

**Partial** — `/admin/dashboard/expenses` renders a placeholder, so the module has no UI. It also
reports on the legacy `Inventory` collection rather than on `Purchase`.

---

## 12. Products  Built

**Purpose** — the catalogue of everything the hospital stocks.

| | |
|---|---|
| Routes | `backend/src/routes/productRoute.js` |
| Model | `backend/src/models/productSchema.js` — Mongoose discriminators |
| Screens | `frontend/src/pages/Dashboard/Common/ProductTab/` + `components/Dashboard/Components/ProductManagement/` |

**Features**

- Create, read, update, delete and search products (full-text on name and SKU)
- Unique SKU, unit of measure (tablet, capsule, ml, g, box, piece, unit, bottle), GST %, brand,
  manufacturer, minimum stock level, active flag
- Three product types as discriminators:
  - **medicine** — generic name, form, strength, prescription-only flag, drug schedule, refrigeration
  - **consumable**
  - **equipment**
- Screens: ProductTable, ProductForm, AddProduct, ProductDetails, ProductEditModal, ProductSummary,
  ProductDashboard
- Roles: admin, pharmacist, doctor, labtechnician

---

## 13. Batches  Built

**Purpose** — physical stock: how much of a product is where, and when it expires.

| | |
|---|---|
| Routes | `backend/src/routes/batchRoute.js` |
| Screens | `components/Dashboard/Components/ProductManagement/` — BatchForm, BatchStats, BatchDetailsModal, EditBatchModal, ProductBatches, LowStockBatches |

**Features**

- Create, update, delete a batch; list all batches with search
- All batches of one product — `GET /batches/product/:id`
- Batch metrics — `GET /batches/metrics`
- Low-stock batches — `GET /batches/low-stock`
- Inventory summary — `GET /batches/inventory-summary`
- Per batch: store code, batch number, serial number, manufacture and expiry dates, MRP per unit,
  purchase rate, quantity
- Validation refuses an expiry date on or before the manufacture date
- Unique per product + store + batch number + serial number

---

## 14. Suppliers  Built

**Purpose** — who the hospital buys from.

**Features**

- Create, read, update, delete and text-search suppliers — `backend/src/routes/supplierRoute.js`
- Name (2–100 characters), e-mail, phone and a structured address
- GSTIN validated against the Indian GSTIN format, unique when present
- Active flag, and `createdBy` on every record
- Unique e-mail and phone, enforced by sparse indexes

---

## 15. Purchases  Built

**Purpose** — the supplier invoice that brings stock in.

| | |
|---|---|
| Routes | `backend/src/routes/purchaseRoute.js` |
| Screens | `frontend/src/pages/Dashboard/Common/PurchaseTab/` + `components/Dashboard/Components/PurchaseManagement/` |

**Features**

- Create a purchase — product IDs validated inside a MongoDB transaction
- Update, delete, and change status — `draft` → `posted` → `cancelled`
- Search purchases with filters and pagination
- Purchases in a date range — `GET /purchases/date-range`
- Analytics — `GET /purchases/analytics`; statistics — `/stats`; dashboard — `/dashboard`
- Unique invoice number, invoice date, optional invoice file URL
- `subtotal` and `grandTotal` are recomputed from the line items before every validate
- Screens: PurchaseTable, PurchaseForm, PurchaseEditModal, PurchaseProfile, PurchaseDateRange,
  PurchaseAnalytics, PurchaseStatsOverview, PurchaseDashboardSummary

---

## 16. Inventory (legacy)  Partial

**Purpose** — the earlier, flat stock list. Still live, still reachable, overlapping with Products
and Batches.

**Features**

- Add, read, update, delete and list inventory items — `backend/src/routes/inventoryRoute.js`
- Low-stock items — `GET /inventory/low-stock`; statistics — `GET /inventory/stats`
- Fields: name, type (medicine, equipment, utility, consumable, other), brand, stock, unit, expiry,
  price per unit, supplier *as free text*, purchase date, MRP per unit, total cost, `addedBy`
- Full-text index on name, type and brand
- Roles: admin, receptionist, doctor, pharmacist — the only stock module a receptionist is
  authorized for, and the only one a lab technician is not

**Partial** — the API is live but **nothing in the UI calls it**: the one component that would
(`AddProduct.jsx`, which posts to `/inventory/add`) is imported by no page. It is also the data
source for the Expenses module, and it duplicates the Product/Batch chain.

---

## 17. Issue Tracker  Built

**Purpose** — internal tickets for anything that needs attention.

| | |
|---|---|
| Routes | `backend/src/routes/issueRoute.js` — `authenticate` only, no `authorize()` |
| Screens | `frontend/src/pages/Dashboard/Common/IssueTab/` + `components/Dashboard/Components/IssueManagement/` |

**Features**

- Raise an issue — title, description, category, priority
- List issues with filters on status, category, priority, resolved flag and a title search, with
  resolved / unresolved counts
- Read, update (status, priority, comments), delete
- Assign an issue to a user — `PUT /issues/:id/assign`. The screen calls
  `PUT /issues/assign/:id` instead, so assignment fails with a 404 (`AssignIssue.jsx`)
- Attach files — `POST /issues/:id/attachment`
- Threaded comments, each with user and timestamp
- Resolution tracking: `isResolved`, `resolvedBy`, `resolvedAt`
- **Visibility:** admin sees every issue; every other role sees only the issues it created
- Available to all five roles — every role has an Issues item in its sidebar

---

## 18. Reports & Analytics  Built

Not a separate module — analytics endpoints and graph screens live inside the modules they measure.

| Report | Endpoint | Roles |
|---|---|---|
| Staff statistics | `GET /admin/users/stats` | admin |
| Patients by date | `GET /patients/stats/date` | admin, receptionist |
| Patients by year | `GET /patients/stats/year` | admin, receptionist |
| Payments by date range | `GET /payments/by-date` | admin, receptionist |
| Monthly payment summary | `GET /payments/by-year` | admin, receptionist |
| Expense statistics | `GET /expenses/stats` | admin, pharmacist |
| Batch metrics / low stock / inventory summary | `GET /batches/metrics`, `/low-stock`, `/inventory-summary` | admin, pharmacist, doctor, labtechnician |
| Inventory statistics | `GET /inventory/stats` | admin, receptionist, doctor, pharmacist |
| Purchase analytics / stats / dashboard | `GET /purchases/analytics`, `/stats`, `/dashboard` | admin, pharmacist, doctor, labtechnician |
| Issue statistics | returned with `GET /issues` | all |

---

## 19. Public Website  Partial

Frontend-only pages, no login required — `frontend/src/pages/`.

**Working** — Home, Services, Contact and the 404 page render; shared Header, Footer, About, FAQ and
Testimonial components. The Contact form is markup only (`<form action="#">`), so it submits nothing.

**Broken** — the public **Doctors** pages (`Doctors.jsx`, `DoctorDetails.jsx`, `SidePanel.jsx`,
`FeedbackForm.jsx`, `DoctorList.jsx`) call endpoints that the backend does not expose:
`/doctors/approved`, `/doctors/doctor/:id`, `/users/profile/me`, `/reviews/create` and
`/appointments/create-appointments`. They are left over from the earlier appointment-booking design
and fail on load. Details in the implementation limits in Modules and features.

---

## 20. Dashboard Shell  Built

Shared chrome for every signed-in role — `frontend/src/layout/DashboardLayout.jsx` and
`frontend/src/components/Dashboard/Layout/`.

- **Sidebar** — role-driven menu from one `menuItems` map, collapsed to icons by default, expands on
  click and auto-collapses after 3 seconds, tooltips when collapsed, mobile breakpoint at 768 px,
  logout behind a confirmation modal
- **Header** — breadcrumb navigation built from the current path and role, a contextual info card
  showing the signed-in user, a profile dropdown, and a logout modal
- **Search bar** — present in the header with a "Find anything…" placeholder, but wired to nothing
- **TabHeader** — the shared title / subtitle / action-button bar used by every tab screen
- **UI kit** — `components/UI/`: Button, Modal, TableComponents, TableUtils; plus a Loading spinner
  and a PhotoUpload component
- Each tab screen hides actions by role in the component itself, e.g. only admin and receptionist
  see *Add Patient* and the patient statistics panels, only admin sees the purchase dashboard button

## 21. E-mail Notifications  Built

Transactional e-mail only — there is no in-app notification system.

| Template | Sent when |
|---|---|
| `registrationInvite.html` | an admin invites a staff member |
| `otpRegistration.html` | a new registration needs confirming |
| `successRegistration.html` | the registration OTP is accepted |
| `otpLogin.html` | passwordless login is requested |
| `resetPassword.html` | a password reset is requested |
| `successResetPassword.html` | the password has been changed |

Sent with Nodemailer over SMTP (`services/sendEmail.js`), from
`"The One Healthcare" <no-reply@theonebranding.com>`.

## 22. Settings  Partial

- **Admin** — `/admin/dashboard/settings` renders the real Settings page whose working section is
  Fee Management (`pages/Dashboard/Admin/Settings/`)
- **All other roles** — `dashboard/settings` renders a placeholder `<div>`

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
