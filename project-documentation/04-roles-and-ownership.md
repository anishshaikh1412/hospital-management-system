# One Healthcare | Roles and ownership

## Who owns each handoff

Staff roles describe different duties. Admin manages accounts and fees. Clinical, reception and stock permissions are independently assigned. A patient is a record, with no patient workspace.

```mermaid
flowchart TD
A[Admin manages invitations and fees] --> B[Staff accounts]
B --> R[Receptionist]
B --> D[Doctor]
B --> P[Pharmacist]
B --> L[Lab technician]
R --> V[Patient intake and visits]
D --> V
D --> C[Clinical notes]
P --> S[Stock]
L --> S
```

Reception hands an assigned visit to the doctor. Clinical notes stay with the permitted clinician. Stock permissions do not imply permission to change a diagnosis. Laboratory result entry is incomplete. Treat a missing dashboard screen and a denied API request as separate findings.

The guest redirect and patient API denial passed. The authorize middleware passed 252 checks across 42 literal role lists using the five staff roles and a missing role. This verifies the middleware against the declared lists. Full signed-in workflows and record ownership still need testing. Check the matrix below against both the frontend routes and the authorize calls in backend/src/routes before changing access.

One Healthcare has exactly **five roles**, fixed by the enum in
`backend/src/models/userSchema.js`:

```js
role: { type: String, required: true,
        enum: ["doctor", "pharmacist", "labtechnician", "receptionist", "admin"] }
```

There is **no patient login and no super-admin**. A patient is a record created by staff.

## How a role is enforced

```mermaid
flowchart LR
    subgraph Frontend["Frontend — navigation only"]
        A["Login response<br/>{ role }"] --> B["AuthContext"]
        B --> C["Sidebar shows<br/>menuItems[role]"]
        B --> D["ProtectedRoute<br/>allowedRoles.includes(role)"]
        D -->|no| E["Redirect to /auth/login"]
    end
    subgraph Backend["Backend — the real gate"]
        F["Cookie accessToken"] --> G["authenticate<br/>sets req.role from the JWT"]
        G --> H["authorize('admin', …)"]
        H -->|"role not listed"| I["403 Not authorized with your role"]
        H -->|allowed| J["Controller"]
    end
    D -->|yes| K["Render screen"] --> F
```

The frontend guard only decides what is *shown*. Authorisation is decided by `authorize()` on the
backend, from the role baked into the signed JWT — so changing the role in the browser changes
nothing.

> **Two things are true for every role.** (1) The dashboard home page is **blank** — all five
> `*Dashboard.jsx` files render an empty `<div>`, so after login everyone lands on an empty screen
> and works from the sidebar. (2) No role can register itself: accounts exist only through an
> admin invitation.

---

## Admin

> *"Full control and insights."* The only role that can create accounts, set prices and see
> everything.

### Sidebar

Home · Users · Patients · Payments · Products · Purchases · Issues · Profile · Settings

### Screens reachable (`frontend/src/routes/AdminRoutes.jsx`)

| Route | Screen | Status |
|---|---|---|
| `/admin/dashboard/home` | AdminDashboard — **empty page** | Stub |
| `/admin/dashboard/users` | UserManagement | Built |
| `/admin/dashboard/users/:id` | UserProfile | Built |
| `/admin/dashboard/patients` | PatientTab | Built |
| `/admin/dashboard/patients/:id` | PatientProfile | Built |
| `/admin/dashboard/payments` | PaymentTab | Built |
| `/admin/dashboard/payments/:id` | PaymentPatientProfile | Built |
| `/admin/dashboard/payments/stats` | PaymentStats | Built |
| `/admin/dashboard/products` | ProductTab | Built |
| `/admin/dashboard/products/:id` | ProductDetails | Built |
| `/admin/dashboard/products/stats` | ProductDashboard | Built |
| `/admin/dashboard/products/add` | AddItem | Built |
| `/admin/dashboard/purchases` | PurchaseTab | Built |
| `/admin/dashboard/purchases/:id` | PurchaseProfile | Built |
| `/admin/dashboard/purchases/dashboard` | PurchaseDashboard | Built |
| `/admin/dashboard/issues` | IssueTab | Built |
| `/admin/dashboard/profile` | ProfileTab | Built |
| `/admin/dashboard/settings` | Settings → Fee Management | Built |
| `/admin/dashboard/expenses` | *placeholder div* | Stub |

### API access

| Area | Endpoints |
|---|---|
| Staff | all of `/admin/*` — invite, list, read, edit, delete, verify, stats |
| Fees | `GET /admin/fees`, `GET /admin/fees/:visitType`, `PUT /admin/fees` |
| Doctors | `GET /doctors` |
| Patients | read everything, `DELETE /patients/delete/:id`, `GET /patients/stats/date`, `/stats/year` |
| Payments | all four reporting endpoints |
| Expenses | all |
| Stock | all of `/products`, `/batches`, `/suppliers`, `/purchases`, `/inventory` |
| Issues | all, and sees every user's issues |

### Features

**Built** — invite staff by e-mail (the only way an account is created) and manage them; verify or
block accounts by toggling verification; assign roles; workforce headcount per role; configure the fee for every visit type; view every patient and visit history; view and
analyse all payments; manage the product catalogue, batches, suppliers and purchase invoices; see
all issues and assign them; manage own profile.

**Cannot do** — register a patient, open a visit, record a diagnosis, or assign a doctor. Those are
reserved for clinical and front-desk roles. The admin *can* delete a patient.

**Not available yet** — the dashboard home page is blank; the Expenses screen is a placeholder.

### Admin flow

```mermaid
flowchart TD
    L(["Login as admin"]) --> H["Dashboard home (blank page)"]
    H --> C{"Pick a tab in the sidebar"}

    C -->|"Staff"| U1["Users → list, search"]
    U1 --> U2["Invite user by e-mail + role<br/>→ 1-hour registration link"]
    U1 --> U3["Verify / un-verify"]
    U1 --> U4["Edit or delete a user"]
    U1 --> U5["Workforce stats"]

    C -->|"Pricing"| F1["Settings → Fee Management"]
    F1 --> F2["Set fee per visit type<br/>Registration · Renewal · Checkup<br/>Follow-up · Emergency"]
    F2 --> F3["Every new visit is priced from here"]

    C -->|"Oversight"| O1["Patients → history, diagnoses"]
    O1 --> O2["Payments → filters, daily & monthly graphs"]

    C -->|"Stock & supply"| S1["Products → catalogue"]
    S1 --> S2["Batches → quantity, expiry, low stock"]
    S1 --> S3["Purchases → invoices, draft/posted/cancelled"]
    S3 --> S4["Purchase analytics"]

    C -->|"Tickets"| I1["Issues → all issues in the hospital"]
    I1 --> I2["Assign, update status, resolve"]

    U5 & F3 & O2 & S4 & I2 --> E(["Logout"])
```

---

## Receptionist

> *"Quick and accurate patient handling."* The front desk: the only role that registers patients and
> assigns doctors.

### Sidebar

Home · Patients · Payments · Doctors · Issues · Profile · Settings

### Screens reachable (`frontend/src/routes/ReceptionistRoutes.jsx`)

| Route | Screen | Status |
|---|---|---|
| `/receptionist/dashboard/home` | ReceptionistDashboard — **empty page** | Stub |
| `/receptionist/dashboard/patients` | PatientTab | Built |
| `/receptionist/dashboard/patients/:id` | PatientProfile | Built |
| `/receptionist/dashboard/payments` | PaymentTab | Built |
| `/receptionist/dashboard/payments/:id` | PaymentPatientProfile | Built |
| `/receptionist/dashboard/payments/stats` | PaymentStats | Built |
| `/receptionist/dashboard/doctors` | DoctorTab | Built |
| `/receptionist/dashboard/issues` | IssueTab | Built |
| `/receptionist/dashboard/profile` | ProfileTab | Built |
| `/receptionist/dashboard/medical-records` | *placeholder div* | Stub |
| `/receptionist/dashboard/settings` | *placeholder div* | Stub |

### API access

| Area | Endpoints |
|---|---|
| Patients | `POST /patients/add`, `PUT /patients/:id`, `DELETE /patients/delete/:id`, `GET /patients`, `GET /patients/details` |
| Visits | `POST /patients/addVisit`, `GET /patients/getVisit/:visitId`, `DELETE /patients/deleteVisit/:visitId` |
| Doctor assignment | `PATCH /patients/assign?doctorId&visitId`, `PATCH /patients/unassign` — **exclusive to this role**, and applied to a **visit** |
| Statistics | `GET /patients/stats/date`, `GET /patients/stats/year` |
| Payments | all four reporting endpoints |
| Doctors | `GET /doctors` |
| Inventory (legacy) | full access to `/inventory` |
| Issues | own issues |

### Features

**Built** — register a patient; edit patient details; open a visit of any type and take the fee,
which creates the payment record; delete a visit or a patient; assign, change and remove the doctor on a **visit** (more than one doctor can be on a visit); browse the doctor directory; see patient history and diagnoses; view payments with daily
and monthly graphs; patient trend statistics; raise and track issues.

**Cannot do** — record a diagnosis, prescribe, or touch products, batches, suppliers or purchases.

**Not available yet** — the dashboard home page is blank; Medical Records and Settings are
placeholders. Note too that the payment method chosen in the visit modal is not persisted — every
payment is stored as `Cash`.

### Receptionist flow

```mermaid
flowchart TD
    L(["Login as receptionist"]) --> H["Dashboard home (blank page)"]
    H --> Q{"Patient at the desk?"}

    Q -->|"New"| N1["Patients → Add Patient"]
    N1 --> N2["name · phone (unique) · gender · dob<br/>address · village · city · district<br/>state · pin code · blood group"]
    N2 --> V1

    Q -->|"Returning"| R1["Search by name or phone"]
    R1 --> R2["Open patient profile<br/>see past visits & diagnoses"]
    R2 --> V1

    V1["Schedule Visit"] --> V2{"Visit type"}
    V2 --> V3["Registration / Renewal / Checkup<br/>Follow-up / Emergency"]
    V3 --> V4["System reads FeeConfig → amount"]
    V4 --> V5["Choose payment method<br/>Cash · Card · UPI · Insurance · Check"]
    V5 --> V6["Visit + Payment created together<br/>(method not persisted — always Cash)"]

    V6 --> A1["Pick a doctor in the same modal,<br/>or later from the visit history"]
    A1 --> A2["PATCH /patients/assign?doctorId&visitId"]
    A2 --> A3["Doctor is attached to that visit"]

    H --> P1["Payments → today's collection"]
    P1 --> P2["Filter by date, patient, method"]
    P2 --> P3["Daily and monthly graphs"]

    H --> I1["Issues → raise / track"]
    A3 & P3 & I1 --> E(["Logout"])
```

---

## Doctor

> *"Efficient patient care."* The only role that may write a diagnosis or a prescription.

### Sidebar

Home · Patients · Prescriptions · Issues · Profile · Settings

### Screens reachable (`frontend/src/routes/DoctorRoutes.jsx`)

| Route | Screen | Status |
|---|---|---|
| `/doctor/dashboard/home` | DoctorDashboard — **empty page** | Stub |
| `/doctor/dashboard/patients` | PatientTab | Built |
| `/doctor/dashboard/patients/:id` | PatientProfile + diagnosis modals | Built |
| `/doctor/dashboard/issues` | IssueTab | Built |
| `/doctor/dashboard/profile` | ProfileTab | Built |
| `/doctor/dashboard/appointments` | *placeholder div* | Stub |
| `/doctor/dashboard/prescriptions` | *placeholder div* | Stub |
| `/doctor/dashboard/settings` | *placeholder div* | Stub |

### API access

| Area | Endpoints |
|---|---|
| Diagnosis | `POST /patients/diagnosis/add`, `PUT /patients/diagnosis/:id`, `DELETE /patients/diagnosis/:id` — **exclusive to this role** |
| Patients | `POST /patients/add`, `PUT /patients/:id`, `DELETE /patients/delete/:id`, `GET /patients`, `GET /patients/details` |
| Visits | `POST /patients/addVisit`, `GET /patients/getVisit/:visitId`, `DELETE /patients/deleteVisit/:visitId` |
| Stock | full access to `/products`, `/batches`, `/suppliers`, `/purchases`, `/inventory` — *API only, no screens in the doctor's routes* |
| Issues | own issues |

> A doctor has the same API rights over products, batches, suppliers and purchases as a pharmacist,
> but no navigation to them. Noted in the implementation limits in Modules and features.

### Features

**Built** — see the patient list and full visit history; register a patient and open a visit if
needed; record a diagnosis with symptoms, diagnosis, prescription and notes; build the prescription
from the product catalogue with quantity, timings and instructions; order lab tests by name; edit or
delete a diagnosis; export the prescription as a printable PDF; raise and track issues.

**Cannot do** — assign a doctor to a patient (receptionist only), manage staff accounts, change
fees, or view hospital payment reports.

**Not available yet** — the dashboard home page is blank, so there are **no personal visit or
patient-volume statistics** despite the deck promising them; Appointments, the Prescriptions
workspace and Settings are placeholders. There is also no "my patients" view — the patient list is
the whole hospital's, and the API's `doctorId` filter queries a field that does not exist on the
visit schema, so it returns nothing.

### Doctor flow

```mermaid
flowchart TD
    L(["Login as doctor"]) --> H["Dashboard home (blank page)"]
    H --> P1["Patients → full patient list<br/>(no 'my patients' filter)"]
    P1 --> P2["Open patient profile"]
    P2 --> P3["Read visit history,<br/>earlier diagnoses, lab reports"]
    P3 --> D1["Add Diagnosis for this visit"]

    D1 --> D2["Symptoms"]
    D2 --> D3["Diagnosis"]
    D3 --> D4["Prescription (required)<br/>built from the product catalogue:<br/>quantity · timings · instructions"]
    D4 --> D5{"Lab tests needed?"}
    D5 -->|yes| D6["Add labTests[]<br/>status = Pending"]
    D5 -->|no| D7["Notes"]
    D6 --> D7
    D7 --> S["Save — stored on the visit<br/>with doctorId + diagnosedAt"]
    S --> PDF["Print / export the<br/>prescription as a PDF"]

    S --> W{"Awaiting a result?"}
    W -->|yes| R1["Lab technician completes the test"]
    R1 --> R2["Edit the diagnosis<br/>once the report is in"]
    W -->|no| F["Patient goes to the pharmacy"]
    R2 --> F

    H --> I1["Issues → raise / track"]
    F & PDF & I1 --> E(["Logout"])
```

---

## Pharmacist

> Stock, dispensing and spend.

### Sidebar

Dashboard · Patients · Prescriptions · Product · Issues · Profile · Settings

### Screens reachable (`frontend/src/routes/PharmacistRoutes.jsx`)

| Route | Screen | Status |
|---|---|---|
| `/pharmacist/dashboard/home` | PharmacistDashboard — **empty shell** | Stub |
| `/pharmacist/dashboard/patients` | PatientTab | Built |
| `/pharmacist/dashboard/patients/:id` | PatientProfile | Built |
| `/pharmacist/dashboard/products` | ProductTab | Built |
| `/pharmacist/dashboard/products/:id` | ProductDetails | Built |
| `/pharmacist/dashboard/issues` | IssueTab | Built |
| `/pharmacist/dashboard/profile` | ProfileTab | Built |
| `/pharmacist/dashboard/prescriptions` | *placeholder div* | Stub |
| `/pharmacist/dashboard/settings` | *placeholder div* | Stub |

### API access

| Area | Endpoints |
|---|---|
| Products | full CRUD + search |
| Batches | full CRUD, metrics, low stock, inventory summary |
| Suppliers | full CRUD + search |
| Purchases | full CRUD, status change, date range, analytics, stats, dashboard |
| Expenses | all — **shared only with admin** |
| Inventory (legacy) | full access |
| Patients | read only — `GET /patients`, `GET /patients/details`, `GET /patients/getVisit/:visitId` |
| Issues | own issues |

### Features

**Built in the UI** — read a patient's visit and prescription; browse and edit the product
catalogue and open a product's batches; raise and track issues; manage own profile.

**Authorized on the API but with no screen for this role** — batch statistics, suppliers, purchase
invoices, purchase analytics and the whole Expenses module. `PharmacistRoutes.jsx` has no
`products/add`, `products/stats`, `purchases` or `suppliers` route, yet the Products screen still
shows *Add Item* and *Stats* buttons — clicking either lands on the blank pharmacist dashboard. A
pharmacist therefore cannot bring stock in through the UI today.

**Cannot do** — register patients, record a diagnosis, see payment reports, or manage staff.

**Not available yet** — the dashboard home is blank; there is no Prescriptions screen and no
"mark medicine dispensed" endpoint, so fulfilment is not recorded anywhere; Settings is a
placeholder.

### Pharmacist flow

```mermaid
flowchart TD
    L(["Login as pharmacist"]) --> H["Dashboard (currently blank)"]
    H --> C{"Task"}

    C -->|"Dispense"| D1["Patients → find the patient"]
    D1 --> D2["Open the visit → read the prescription"]
    D2 --> D3["Products / Batches → check stock & expiry"]
    D3 --> D4{"In stock?"}
    D4 -->|yes| D5["Hand over the medicine"]
    D4 -->|no| D6["Raise a purchase / flag low stock"]
    D5 -.->|"not recorded anywhere"| D7["isFulfilled stays false"]

    C -->|"Stock"| S1["Products → browse / edit catalogue"]
    S1 --> S2["Open a product → its batches,<br/>expiry, qty, MRP"]
    S2 --> S3["Add Item / Stats buttons:<br/>no route for this role<br/>→ blank dashboard"]

    C -->|"Buying"| B1["Suppliers · Purchases · analytics<br/>authorized on the API,<br/>no screen for this role"]

    C -->|"Spend"| X1["Expenses — API only,<br/>no screen anywhere"]

    C -->|"Tickets"| I1["Issues → raise / track"]
    D6 & D7 & S3 & B1 & X1 & I1 --> E(["Logout"])
```

---

## Lab Technician

> Tests and lab stock.

### Sidebar

Dashboard · Patients · Test Results · Product · Issues · Profile · Settings

### Screens reachable (`frontend/src/routes/LabTechnicianRoutes.jsx`)

| Route | Screen | Status |
|---|---|---|
| `/labtechnician/dashboard/home` | LabTechnicianDashboard — **empty shell** | Stub |
| `/labtechnician/dashboard/patients` | PatientTab | Built |
| `/labtechnician/dashboard/patients/:id` | PatientProfile | Built |
| `/labtechnician/dashboard/products` | ProductTab | Built |
| `/labtechnician/dashboard/products/:id` | ProductDetails | Built |
| `/labtechnician/dashboard/products/stats` | ProductDashboard | Built |
| `/labtechnician/dashboard/products/add` | AddItem | Built |
| `/labtechnician/dashboard/issues` | IssueTab | Built |
| `/labtechnician/dashboard/profile` | ProfileTab | Built |
| `/labtechnician/dashboard/tests` | *placeholder div* | Stub |
| `/labtechnician/dashboard/settings` | *placeholder div* | Stub |

### API access

| Area | Endpoints |
|---|---|
| Patients | read only — `GET /patients`, `GET /patients/details`, `GET /patients/getVisit/:visitId` |
| Products | full CRUD + search |
| Batches | full CRUD, metrics, low stock, inventory summary |
| Suppliers | full CRUD + search |
| Purchases | full CRUD, status, analytics, stats, dashboard |
| Issues | own issues |
| **No access to** | `/inventory` (legacy), `/payments`, `/expenses`, `/doctors`, `/admin`, and all patient writes |

### Features

**Built** — look up a patient and read the visit to see which tests were ordered; the full stock
intake wizard (product → batch → purchase, creating suppliers on the way) via *Products → Add
Item*; product statistics with inventory summary and low-stock batches; raise and track issues.

**Cannot do** — write to a patient record, so a completed result cannot be saved by this role today;
no access to the legacy inventory module or to any money module.

**Not available yet** — the dashboard home is blank; Test Results has no screen and there is **no
endpoint to mark a lab test complete or upload a report**. This is the largest functional gap in the
system.

### Lab technician flow

```mermaid
flowchart TD
    L(["Login as lab technician"]) --> H["Dashboard (currently blank)"]
    H --> C{"Task"}

    C -->|"Tests"| T1["Patients → find the patient"]
    T1 --> T2["Open the visit → read labTests[]"]
    T2 --> T3["Run the test in the lab"]
    T3 --> T4{"Record the result?"}
    T4 -->|"no endpoint yet"| T5["Doctor must edit the diagnosis<br/>to attach the report"]
    T5 --> T6["labTest.status → Completed"]

    C -->|"Lab stock"| S1["Products → reagents, consumables, equipment"]
    S1 --> S2["Batches → qty, expiry, low stock"]
    S2 --> S3["Suppliers → maintain"]
    S3 --> S4["Purchases → order, post, analytics"]

    C -->|"Tickets"| I1["Issues → raise / track"]
    T6 & S4 & I1 --> E(["Logout"])
```

---

## Role × module permission matrix

From every `authorize()` call in `backend/src/routes/`. **F** = full (read + write), **R** = read
only, **—** = no access.

| Module | Admin | Receptionist | Doctor | Pharmacist | Lab Tech |
|---|:--:|:--:|:--:|:--:|:--:|
| Own profile | F | F | F | F | F |
| Staff / user management | F | — | — | — | — |
| Fee configuration | F | — | — | — | — |
| Doctor directory | R | R | — | — | — |
| Patient — create / edit | — | F | F | — | — |
| Patient — read | R | R | R | R | R |
| Patient — delete | F | F | F | — | — |
| Visit — create / delete | — | F | F | — | — |
| Visit — read | R | R | R | R | R |
| Diagnosis / prescription | — | — | **F** | — | — |
| Assign doctor to a visit | — | **F** | — | — | — |
| Patient statistics | R | R | — | — | — |
| Payments (reporting) | R | R | — | — | — |
| Expenses | F | — | — | F | — |
| Products | F | — | F | F | F |
| Batches | F | — | F | F | F |
| Suppliers | F | — | F | F | F |
| Purchases | F | — | F | F | F |
| Inventory (legacy) | F | F | F | F | — |
| Issues | F + sees all | F (own) | F (own) | F (own) | F (own) |

### Things worth noticing in this matrix

1. **The admin cannot do clinical or front-desk work.** No patient creation, no visit, no diagnosis,
   no doctor assignment — only deletion and oversight.
2. **Three permissions are exclusive to one role:** diagnosis (doctor), doctor-to-visit assignment
   (receptionist), staff invitations and fee management (admin).
3. **Doctors hold full stock permissions on the API** — the same as pharmacists — even though their
   dashboard offers no stock navigation.
4. **Permission is not the same as reachability.** A pharmacist is authorized for purchases,
   suppliers and expenses but has no screen for any of them; a doctor is authorized for the whole
   stock chain and has no screen for it either. The UI is narrower than the API in both cases.
5. **The legacy Inventory module has a different role list** (admin, receptionist, doctor,
   pharmacist) from the Product/Batch chain (admin, pharmacist, doctor, labtechnician). The
   receptionist can reach only the legacy module; the lab technician only the new one.
6. **Issues bypass `authorize()` entirely.** The routes accept any logged-in role, and the
   admin-sees-all rule is applied inside `getAllIssues` in the controller.
7. **A lab technician cannot write anything about a patient**, which is why the lab result flow is
   incomplete.
