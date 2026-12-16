# 01 — System Flow

How One Healthcare works end to end, from a browser request to a database write, and from a patient
walking in to the pharmacy handing over medicine.

- [1. System context](#1-system-context)
- [2. Request lifecycle](#2-request-lifecycle)
- [3. Authentication flows](#3-authentication-flows)
- [4. The patient journey](#4-the-patient-journey-the-spine-of-the-system)
- [5. Visit and payment](#5-visit-and-payment)
- [6. Procurement and stock](#6-procurement-and-stock)
- [7. Issue lifecycle](#7-issue-lifecycle)

---

## 1. System context

One deployment serves one hospital. There are two applications — a React single-page app and an
Express API — one MongoDB database, and an outbound SMTP service used only for OTP and
notification e-mail. Patients do not log in; their data is entered by staff.

```mermaid
flowchart TB
    subgraph Staff["Staff users — the only people who log in"]
        A["Admin"]
        R["Receptionist"]
        D["Doctor"]
        P["Pharmacist"]
        L["Lab Technician"]
    end

    subgraph Public["Public visitors"]
        V["Website visitor<br/>(no account)"]
    end

    SPA["React SPA<br/>Vite + React Router + Tailwind<br/>frontend/"]
    API["Express REST API<br/>/api/v1/*<br/>backend/"]
    DB[("MongoDB<br/>14 Mongoose models")]
    MAIL["SMTP / Nodemailer<br/>OTP + notification e-mail"]
    CLOUD["Cloudinary<br/>image + file upload"]

    A & R & D & P & L -->|"role dashboard"| SPA
    V -->|"home, services, doctors, contact"| SPA
    SPA -->|"fetch with httpOnly cookies<br/>credentials: include"| API
    API --> DB
    API --> MAIL
    SPA -.->|"direct upload"| CLOUD

    PT(["Patient<br/>a record, not a user"])
    R -.->|"registers / updates"| PT
    PT -.-> DB
```

**Read this diagram as:** everything a patient has in the system is created on their behalf by a
receptionist or doctor. There is no patient portal, no appointment booking and no telemedicine in
the code — see [05-gaps-and-roadmap.md](05-gaps-and-roadmap.md).

---

## 2. Request lifecycle

Every authenticated call passes through the same chain. The session lives in two httpOnly cookies
(`accessToken`, 1 day; `refreshToken`, 7 days) — the browser never holds a token in JavaScript, so
the frontend only knows *"am I logged in"* by calling `GET /users/profile` on boot.

```mermaid
sequenceDiagram
    autonumber
    participant U as User (browser)
    participant RT as Router.jsx +<br/>ProtectedRoute
    participant CTX as AuthContext
    participant EX as Express<br/>security stack
    participant AU as authenticate
    participant AZ as authorize(...roles)
    participant ZV as Zod validator
    participant C as Controller
    participant M as Mongoose model
    participant DB as MongoDB

    U->>RT: open /doctor/dashboard/patients
    RT->>CTX: read { token, role, isLoading }
    alt no session yet
        CTX->>EX: GET /api/v1/users/profile (cookies)
        EX-->>CTX: { role, name, email } or 401
    end
    alt role not in allowedRoles
        RT-->>U: redirect to /auth/login
    end
    RT-->>U: render dashboard shell

    U->>EX: GET /api/v1/patients (credentials: include)
    EX->>EX: cors · helmet · xss-clean · mongo-sanitize · hpp · rate-limit
    EX->>AU: cookie accessToken
    alt missing or expired
        AU-->>U: 401 Unauthorized
        U->>EX: POST /api/v1/auth/refresh-token
        EX-->>U: new accessToken cookie
        U->>EX: retry original request
    end
    AU->>AZ: req.userId, req.role
    alt role not allowed for this route
        AZ-->>U: 403 Not authorized with your role
    end
    AZ->>ZV: validate body / params / query
    alt invalid
        ZV-->>U: 400 with field errors
    end
    ZV->>C: typed request
    C->>M: query / write
    M->>DB: BSON
    DB-->>M: documents
    M-->>C: documents
    C-->>U: sendSuccess / sendError JSON
```

**Key files**

| Step | File |
|---|---|
| Security stack, route mounting | `backend/src/index.js` |
| Cookie auth + role gate | `backend/src/middleware/auth/authMiddleware.js` |
| Zod wrappers | `backend/src/middleware/validations/zodValidator.js` |
| Token signing | `backend/src/utils/token.js` |
| Cookie writing | `backend/src/utils/setAuth.js` |
| Frontend route guard | `frontend/src/routes/ProtectedRoute.jsx` |
| Session state | `frontend/src/context/AuthContext.jsx` |

---

## 3. Authentication flows

Four flows are implemented, all in `backend/src/controllers/authController.js` with screens under
`frontend/src/pages/Auth/`. OTPs are 6 digits, bcrypt-hashed in the `Auth` document, and valid for
**10 minutes**.

### 3a. Staff onboarding — invitation, then registration

**Registration is invite-only.** There is no open sign-up: an admin invites an e-mail address,
the backend signs a 1-hour JWT carrying that e-mail and role, and mails a link to
`FRONTEND_URL/auth/register?token=…`. The sign-up screen refuses to render a usable form without a
valid token, and the e-mail and role fields come pre-filled from the token and cannot be chosen
freely.

```mermaid
flowchart TD
    A(["Admin → Users → Add User"]) --> B["POST /admin/addUser<br/>{ email, role }"]
    B --> C{"E-mail already<br/>in Auth?"}
    C -->|yes| C1["400 — user already exists"] --> A
    C -->|no| D["Sign invite JWT { email, role }<br/>expires in 1 hour"]
    D --> E["Mail registrationInvite.html with<br/>FRONTEND_URL/auth/register?token=…"]
    E --> F(["Invitee opens the link"])
    F --> G{"Token present<br/>and not expired?"}
    G -->|no| G1["Sign-up refused —<br/>no invitation, no account"] --> F
    G -->|yes| H["jwtDecode on the client<br/>pre-fills e-mail + role"]
    H --> I["Invitee fills name, password,<br/>phone, gender, photo"]
    I --> J["POST /auth/register"]
    J --> K{"E-mail or phone<br/>already used?"}
    K -->|yes| K1["409 — already exists"] --> I
    K -->|no| L["Create Auth (bcrypt password)<br/>+ User (role)<br/>isVerified = false"]
    L --> M["Mail a 6-digit OTP<br/>otpRegistration.html"]
    M --> N(["/auth/confirm-registration"])
    N --> O{"OTP valid and<br/>within 10 minutes?"}
    O -->|no| O1["400 — invalid / expired OTP"] --> N
    O -->|yes| P["isVerified = true<br/>otpVerified = true"]
    P --> Q["Mail successRegistration.html"] --> R(["/auth/login"])
    P -.->|"admin can also toggle this"| S["PATCH /admin/user/:id/verify"]
```

> An account that is not verified cannot log in — `login` returns
> *403 User not verified, contact support*. The admin can flip verification at any time from
> the user's profile, which is also how an account is blocked.

### 3b. Password login

```mermaid
flowchart TD
    S(["/auth/login"]) --> P["POST /auth/login<br/>e-mail + password"]
    P --> F{"Auth record found?"}
    F -->|no| E1["404 — user not found"] --> S
    F -->|yes| VER{"isVerified?"}
    VER -->|no| E2["403 — not verified, contact support"] --> S
    VER -->|yes| PW{"bcrypt password match?"}
    PW -->|no| E3["400 — invalid credentials"] --> S
    PW -->|yes| T["Sign accessToken (1d) + refreshToken (7d)<br/>set httpOnly cookies"]
    T --> RESP["200 — { role }"]
    RESP --> NAV{"role"}
    NAV -->|admin| DA["/admin/dashboard"]
    NAV -->|doctor| DD["/doctor/dashboard"]
    NAV -->|receptionist| DR["/receptionist/dashboard"]
    NAV -->|pharmacist| DP["/pharmacist/dashboard"]
    NAV -->|labtechnician| DL["/labtechnician/dashboard"]
```

### 3c. Passwordless login with OTP

```mermaid
flowchart TD
    S(["/auth/login-with-otp"]) --> R["POST /auth/request-login-otp"]
    R --> C{"Verified user?"}
    C -->|no| E1["404 — not found / not verified"] --> S
    C -->|yes| W{"Unexpired OTP<br/>already sent?"}
    W -->|yes| E2["429 — wait before requesting again"]
    W -->|no| M["Hash + store OTP, e-mail it"]
    E2 --> RS["POST /auth/resend-login-otp"] --> M
    M --> V(["/auth/verify-login-otp"])
    V --> P["POST /auth/verify-login-otp"]
    P --> OK{"OTP valid?"}
    OK -->|no| E3["400 — invalid / expired"] --> V
    OK -->|yes| T["Set auth cookies"] --> D["Role dashboard"]
```

### 3d. Forgot / reset password

```mermaid
flowchart LR
    A(["/auth/forgot-password"]) --> B["POST /auth/forgot-password<br/>e-mail OTP"]
    B --> C(["/auth/verify-reset-password-otp"])
    C --> D["POST /auth/verify-reset-password-otp<br/>otpVerified = true"]
    D --> E(["/auth/reset-password"])
    E --> F["POST /auth/reset-password<br/>bcrypt new password"]
    F --> G["Confirmation e-mail"] --> H(["/auth/login"])
    B -.->|"no e-mail received"| R["POST /auth/resend-reset-password-otp"] -.-> C
```

**Logout** — `POST /auth/logout` clears both cookies; the sidebar asks for confirmation first
(`frontend/src/components/Dashboard/Layout/Sidebar.jsx`).

---

## 4. The patient journey (the spine of the system)

This is the flow that ties all five roles together. Note step 4: the payment row is created by the
**visit** endpoint, not by any payment endpoint.

```mermaid
sequenceDiagram
    autonumber
    participant PT as Patient (walks in)
    participant RC as Receptionist
    participant SYS as System
    participant DR as Doctor
    participant LT as Lab Technician
    participant PH as Pharmacist

    PT->>RC: arrives at reception
    RC->>SYS: POST /patients/add<br/>name, phone, gender, dob, address, blood group
    Note over SYS: phoneNumber is unique —<br/>a returning patient is found, not re-created

    RC->>SYS: POST /patients/addVisit?patientId&visitType&paymentMethod
    SYS->>SYS: read FeeConfig for visitType<br/>(fallback 100)
    SYS->>SYS: create Visit
    SYS->>SYS: create Payment { amount, method, visitId }
    Note over RC,SYS: the method picked on screen is sent in the body<br/>but read from the query — every payment is stored as Cash
    SYS-->>RC: visit created, fee collected

    RC->>SYS: PATCH /patients/assign?doctorId&visitId
    Note over SYS: the doctor is pushed onto visit.doctors[] —<br/>assignment belongs to the VISIT, not the patient
    SYS-->>DR: the visit now carries this doctor

    DR->>SYS: GET /patients/details — history, past diagnoses
    DR->>SYS: POST /patients/diagnosis/add<br/>visitId, symptoms, diagnosis, prescription, labTests[]
    Note over SYS: diagnosis is a subdocument of the Visit —<br/>labTests[] is a list of test NAMES, created as Pending

    alt lab tests were ordered
        LT->>SYS: GET /patients/getVisit/:visitId
        LT->>SYS: record result / upload report file
        Note over LT,SYS: labTest.status Pending → Completed<br/>(no dedicated endpoint yet — see gaps)
        LT-->>DR: report available on the visit
    end

    PH->>SYS: GET /patients — read prescription for the visit
    PH->>SYS: GET /products, /batches — check stock and expiry
    PH-->>PT: dispense medicine
    Note over PH,SYS: prescribedMedicines[].isFulfilled exists on the schema<br/>but has no endpoint or screen yet

    RC->>SYS: GET /payments, /patients/stats/date — day close
```

### The same journey as a state flow

```mermaid
flowchart LR
    N(["New patient"]) --> REG["Registered<br/>Patient document"]
    REG --> VIS["Visit open<br/>+ Payment created"]
    VIS --> ASG["Doctor assigned to the visit"]
    ASG --> DIA["Diagnosis recorded<br/>symptoms · prescription"]
    DIA --> LAB{"Lab tests<br/>ordered?"}
    LAB -->|yes| LP["Lab test: Pending"]
    LP --> LC["Lab test: Completed<br/>report attached"]
    LC --> RX["Prescription ready"]
    LAB -->|no| RX
    RX --> DISP["Medicine dispensed"]
    DISP --> CLOSE(["Visit complete<br/>in patient history"])
    CLOSE -.->|"returns later"| VIS
```

---

## 5. Visit and payment

A visit has one of five types, and the type decides the fee and whether a validity window applies.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> TypeChosen: receptionist opens a visit

    state TypeChosen {
        [*] --> Registration
        Registration: Registration — first-time patient
        Renewal: Renewal — sets validUntil = +3 months
        Checkup: Checkup — routine consultation
        FollowUp: Follow-up — review of an earlier visit
        Emergency: Emergency — urgent care
    }

    TypeChosen --> FeeLookup: read FeeConfig by visitType
    FeeLookup --> Priced: amount found
    FeeLookup --> Fallback: no FeeConfig row
    Fallback --> Priced: default 100
    Priced --> PaymentCreated: Payment { amount, method, paidAt }
    PaymentCreated --> Clinical: visit ready for the doctor
    Clinical --> [*]
```

**Rules that live in the code**

| Rule | Where |
|---|---|
| Fee per visit type is admin-configurable | `FeeConfig` model + `PUT /admin/fees` |
| Missing fee configuration falls back to `100` | `patientController.js` → `addVisit` |
| `Renewal` sets `validUntil` to +3 months | `visitSchema.pre('save')` |
| Payment methods | `Cash`, `Card`, `UPI`, `Insurance`, `Check` |
| Deleting a patient also deletes their visits and payments | `patientController.js` → `deletePatient` |
| Payments can only be read, never created or edited via the API | `paymentRoute.js` (4 GET routes only) |

---

## 6. Procurement and stock

The newer stock chain is **Supplier → Purchase → Batch → Product**. A product is the catalogue
entry; a batch is the physical stock of that product with its own expiry, MRP and quantity.

```mermaid
flowchart TD
    SUP["Supplier<br/>name · GSTIN · contact"] --> PO
    PROD["Product (catalogue)<br/>SKU · UOM · GST% · minLevel<br/>type: medicine / consumable / equipment"] --> PO

    PO["Purchase invoice<br/>invoiceNo · invoiceDate · items[]"]
    PO --> ST{"status"}
    ST -->|draft| DR["Draft — editable"]
    ST -->|posted| POST["Posted — stock accepted"]
    ST -->|cancelled| CAN["Cancelled"]
    DR --> POST
    DR --> CAN
    POST --> BATCH["Batch<br/>batchNo · serialNo · mfgDate<br/>expiryDate · qty · purchaseRate · mrpPerUom"]

    BATCH --> STOCK["Stock on hand<br/>per product per store"]
    STOCK --> LOW{"qty below<br/>product.minLevel?"}
    LOW -->|yes| ALERT["Low-stock list<br/>GET /batches/low-stock"]
    STOCK --> EXP{"expiryDate near?"}
    EXP -->|yes| EALERT["Expiry watch<br/>batch metrics"]
    STOCK --> DISPENSE["Dispensed against<br/>a prescription"]

    PO --> TOT["subtotal = Σ qty × purchaseRate<br/>grandTotal = subtotal − discount<br/>(computed pre-validate)"]
    TOT --> ANALYTICS["Purchase analytics<br/>/purchases/analytics · /stats · /dashboard"]
```

### How stock is actually entered — the three-step wizard

`Products → Add Item` (`frontend/src/pages/Dashboard/Common/ProductTab/AddItem.jsx`) is the only
screen that brings stock in. It is a single wizard that writes to three different endpoints in turn.

```mermaid
flowchart LR
    S(["Products → Add Item"]) --> P1["Step 1 — Product<br/>ProductForm"]
    P1 --> P1a{"Product already<br/>in the catalogue?"}
    P1a -->|"search finds it"| P2
    P1a -->|no| P1b["POST /products/add<br/>SKU · name · type · UOM · GST · minLevel"]
    P1b --> P2["Step 2 — Batch<br/>BatchForm"]
    P2 --> P2a["POST /batches/add<br/>batchNo · serialNo · mfg · expiry<br/>qty · purchaseRate · mrpPerUom · storeCode"]
    P2a --> P3["Step 3 — Purchase<br/>PurchaseForm"]
    P3 --> P3a{"Supplier exists?"}
    P3a -->|no| P3b["POST /suppliers/add"]
    P3a -->|yes| P3c
    P3b --> P3c["POST /purchases/add<br/>invoiceNo · invoiceDate · items[] · discount"]
    P3c --> D(["Stock on hand, with an invoice behind it"])
```

> Reachable for **admin** and **lab technician** only. The pharmacist's Products screen shows the
> same *Add Item* and *Stats* buttons, but `/pharmacist/dashboard/products/add` is not a route in
> `PharmacistRoutes.jsx`, so the click lands on the (blank) pharmacist dashboard.

> **Two stock systems exist.** Alongside the chain above there is an older flat `Inventory`
> collection (`/api/v1/inventory`), and the **Expenses** module reports on that `Inventory`
> collection rather than on purchases. The legacy API is live but has **no reachable screen** — the
> only component that writes to it, `AddProduct.jsx`, is imported by no page. See
> [05-gaps-and-roadmap.md](05-gaps-and-roadmap.md).

---

## 7. Issue lifecycle

An internal ticket tracker for staff: anything from a broken machine to a patient complaint.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Open: any logged-in user<br/>POST /issues/add
    Open --> InProgress: picked up
    InProgress --> Resolved: fix recorded<br/>resolvedBy + resolvedAt
    Open --> Resolved: fixed immediately
    Resolved --> Closed: confirmed
    Resolved --> InProgress: reopened
    Closed --> [*]

    note right of Open
        category: Technical, HR, Facility,
        Patient Complaint, Security, Billing,
        Laboratory, Pharmacy, Reception, Ward,
        Administration, Finance, Insurance, …
        priority: Low | Medium | High | Critical
    end note
```

```mermaid
flowchart TD
    C["Create issue<br/>title · description · category · priority"] --> VIS{"Who can see it?"}
    VIS -->|"role = admin"| ALL["All issues in the hospital"]
    VIS -->|"any other role"| OWN["Only issues where<br/>createdBy = me"]
    ALL --> ASSIGN["PUT /issues/:id/assign<br/>assign to a user"]
    ALL --> UPD["PUT /issues/:id<br/>status · priority · comments"]
    OWN --> UPD
    UPD --> ATT["POST /issues/:id/attachment<br/>file URL"]
    UPD --> DEL["DELETE /issues/:id"]
```

> The issue routes are the only ones mounted with `authenticate` but **no** `authorize()` call —
> every logged-in role reaches the same endpoints, and the admin/own-issues split is enforced inside
> `getAllIssues` instead. Recorded in [05-gaps-and-roadmap.md](05-gaps-and-roadmap.md).
