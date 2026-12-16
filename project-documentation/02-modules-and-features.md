# 02 — Modules and Features

Every module in One Healthcare, what it does, which files hold it, which roles may use it, and how
complete it is.

**Status legend**

| Badge | Meaning |
|---|---|
| ✅ **Built** | API and UI both work |
| 🟡 **Partial** | API works, UI missing or incomplete (or the reverse) |
| ⛔ **Stub** | Navigation exists, the screen is a placeholder |

> **All five role dashboards (`/…/dashboard/home`) render an empty page.** Every role lands on a
> blank screen after login and has to use the sidebar. The work happens in the tab screens below.

---

## Module map

```mermaid
flowchart TB
    AUTH["🔑 Authentication"] --> USR["👤 User & Profile"]
    USR --> ADM["🛠 Admin / User Management"]
    ADM --> FEE["💲 Fee Configuration"]

    subgraph Clinical["Clinical core"]
        PAT["🧑‍🤝‍🧑 Patient"] --> VIS["📋 Visit"]
        VIS --> DIAG["🩺 Diagnosis"]
        DIAG --> LABT["🔬 Lab Tests"]
        DIAG --> RX["💊 Prescription"]
    end

    subgraph Money["Money"]
        PAY["💳 Payments"]
        EXP["📉 Expenses"]
    end

    subgraph Supply["Stock & supply chain"]
        PRODM["📦 Products"] --> BAT["🏷 Batches"]
        SUPP["🚚 Suppliers"] --> PUR["🧾 Purchases"]
        PUR --> BAT
        INV["🗃 Inventory (legacy)"]
    end

    ISS["🎫 Issues"]
    DOCDIR["👨‍⚕️ Doctor Directory"]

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
| 1 | Authentication | `/api/v1/auth` | public | ✅ Built |
| 2 | User & Profile | `/api/v1/users` | all logged-in | ✅ Built |
| 3 | Admin — User & Invite Management | `/api/v1/admin` | admin | ✅ Built |
| 4 | Admin — Fee Configuration | `/api/v1/admin/fees` | admin | ✅ Built |
| 5 | Doctor Directory | `/api/v1/doctors` | admin, receptionist | ✅ Built |
| 6 | Patient Management | `/api/v1/patients` | all five roles (write: doctor, receptionist) | ✅ Built |
| 7 | Visit Management | `/api/v1/patients/addVisit` … | doctor, receptionist (read: all) | ✅ Built |
| 8 | Diagnosis & Prescription | `/api/v1/patients/diagnosis` | doctor only | 🟡 Partial |
| 9 | Lab Tests | inside the visit document | doctor writes, lab tech reads | 🟡 Partial |
| 10 | Payments (reporting) | `/api/v1/payments` | admin, receptionist | ✅ Built |
| 11 | Expenses | `/api/v1/expenses` | admin, pharmacist | 🟡 Partial |
| 12 | Products | `/api/v1/products` | admin, pharmacist, doctor, labtechnician | ✅ Built |
| 13 | Batches | `/api/v1/batches` | admin, pharmacist, doctor, labtechnician | ✅ Built |
| 14 | Suppliers | `/api/v1/suppliers` | admin, pharmacist, doctor, labtechnician | ✅ Built |
| 15 | Purchases | `/api/v1/purchases` | admin, pharmacist, doctor, labtechnician | ✅ Built |
| 16 | Inventory (legacy) | `/api/v1/inventory` | admin, receptionist, doctor, pharmacist | 🟡 API only, no UI |
| 17 | Issue Tracker | `/api/v1/issues` | all logged-in | ✅ Built |
| 18 | Reports & Analytics | spread across modules | admin, receptionist | ✅ Built |
| 19 | Public Website | frontend only | public | 🟡 Partial — Doctors pages broken |
| 20 | Dashboard Shell | frontend only | all logged-in | ✅ Built |
| 21 | E-mail Notifications | — | system | ✅ Built |
| 22 | Settings | `/admin/dashboard/settings` | admin only | 🟡 Partial |

---

## 1. Authentication 🔑 ✅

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

## 2. User & Profile 👤 ✅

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

## 3. Admin — User & Invite Management 🛠 ✅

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

## 4. Admin — Fee Configuration 💲 ✅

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

## 5. Doctor Directory 👨‍⚕️ ✅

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

## 6. Patient Management 🧑‍🤝‍🧑 ✅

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

## 7. Visit Management 📋 ✅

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

## 8. Diagnosis & Prescription 🩺 🟡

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

## 9. Lab Tests 🔬 🟡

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

## 10. Payments 💳 ✅ *(reporting only)*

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

## 11. Expenses 📉 🟡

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

## 12. Products 📦 ✅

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

## 13. Batches 🏷 ✅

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

## 14. Suppliers 🚚 ✅

**Purpose** — who the hospital buys from.

**Features**

- Create, read, update, delete and text-search suppliers — `backend/src/routes/supplierRoute.js`
- Name (2–100 characters), e-mail, phone and a structured address
- GSTIN validated against the Indian GSTIN format, unique when present
- Active flag, and `createdBy` on every record
- Unique e-mail and phone, enforced by sparse indexes

---

## 15. Purchases 🧾 ✅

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

## 16. Inventory (legacy) 🗃 🟡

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

## 17. Issue Tracker 🎫 ✅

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

## 18. Reports & Analytics 📊 ✅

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

## 19. Public Website 🌐 🟡

Frontend-only pages, no login required — `frontend/src/pages/`.

**Working** — Home, Services, Contact and the 404 page render; shared Header, Footer, About, FAQ and
Testimonial components. The Contact form is markup only (`<form action="#">`), so it submits nothing.

**Broken** — the public **Doctors** pages (`Doctors.jsx`, `DoctorDetails.jsx`, `SidePanel.jsx`,
`FeedbackForm.jsx`, `DoctorList.jsx`) call endpoints that the backend does not expose:
`/doctors/approved`, `/doctors/doctor/:id`, `/users/profile/me`, `/reviews/create` and
`/appointments/create-appointments`. They are left over from the earlier appointment-booking design
and fail on load. Details in [05-gaps-and-roadmap.md](05-gaps-and-roadmap.md).

---

## 20. Dashboard Shell 🧭 ✅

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

## 21. E-mail Notifications ✉ ✅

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

## 22. Settings ⚙ 🟡

- **Admin** — `/admin/dashboard/settings` renders the real Settings page whose working section is
  Fee Management (`pages/Dashboard/Admin/Settings/`)
- **All other roles** — `dashboard/settings` renders a placeholder `<div>`
