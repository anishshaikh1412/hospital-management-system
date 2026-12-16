# 04 — Architecture Reference

Technical reference for the system as built: stack, layers, folders, data model, security and the
full API surface.

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router v6, Tailwind CSS, React Context + `useReducer`, `react-hot-toast`, `react-icons`, `chart.js` + `react-chartjs-2` for graphs, `jspdf` + `jspdf-autotable` for printable prescriptions, `react-calendar`, `react-datepicker`, `swiper`, `styled-components` |
| Backend | Node.js, Express 4 (ESM), Mongoose |
| Database | MongoDB |
| Auth | JWT in httpOnly cookies — access 1 day, refresh 7 days (`jsonwebtoken`, `bcryptjs`) |
| Validation | Zod, via `validateBody` / `validateParams` / `validateQuery` / `validateCookies` / `validateMulti` |
| Security | helmet, cors (allow-list), xss-clean, express-mongo-sanitize, hpp, express-rate-limit, compression |
| Mail | Nodemailer over SMTP, 6 HTML templates, sent from `"The One Healthcare" <no-reply@theonebranding.com>` |
| Uploads | Cloudinary, called from the browser (`frontend/src/utils/uploadCloudinary.js`) |
| Tooling | ESLint, Prettier, Husky hooks; standards in `CODING-STANDARD.md` and `GIT-STANDARD.md` |

---

## Layered architecture

```mermaid
flowchart TB
    subgraph CLIENT["Client — frontend/src"]
        PG["pages/ — route screens"]
        CMP["components/ — tables, modals, forms, graphs"]
        LAY["layout/ — Layout, DashboardLayout"]
        RTE["routes/ — Router + per-role route files + ProtectedRoute"]
        CTX["context/AuthContext.jsx — session state"]
        HK["hooks/useFetchData.jsx"]
        UTL["utils/ — date, time, Cloudinary upload"]
        CFG["config.js — VITE_BACKEND_URL"]
    end

    subgraph SERVER["Server — backend/src"]
        IDX["index.js — app bootstrap, security stack, route mounting"]
        RT["routes/ — 13 Express routers"]
        MW["middleware/<br/>auth · validations · rateLimit · error"]
        CT["controllers/ — 14 controllers, business logic"]
        MD["models/ — 14 Mongoose schemas"]
        SV["services/ — emailService, sendEmail, templates"]
        UT["utils/ — token, setAuth, sendResponse, pagination"]
        CF["config/ — db.js, corsOptions.js"]
    end

    DB[("MongoDB")]
    SMTP["SMTP"]

    PG --> CMP
    RTE --> LAY --> PG
    CTX --> RTE
    PG --> HK -->|"fetch, credentials: include"| IDX
    IDX --> MW --> RT --> CT
    CT --> MD --> DB
    CT --> SV --> SMTP
    CT --> UT
    CF --> DB
```

---

## Folder map

```
One-healthcare/
├── backend/
│   ├── src/
│   │   ├── index.js                 app bootstrap, middleware stack, route mounting, listen
│   │   ├── config/
│   │   │   ├── db.js                MongoDB connection
│   │   │   └── corsOptions.js       CORS allow-list
│   │   ├── routes/                  13 routers — authRoute, userRoute, adminRoute, doctorRoute,
│   │   │                            patientRoute, paymentRoute, expenseRoute, inventoryRoute,
│   │   │                            productRoute, batchRoute, supplierRoute, purchaseRoute,
│   │   │                            issueRoute
│   │   ├── controllers/             14 controllers (patientSummaryController is the extra one)
│   │   ├── models/                  14 Mongoose schemas
│   │   ├── middleware/
│   │   │   ├── auth/                authenticate, authorize
│   │   │   ├── validations/         zodValidator + one *Validation.js per module
│   │   │   ├── rateLimit/           limiter (global), authLimiter
│   │   │   └── error/               errorHandler, notFound
│   │   ├── services/                emailService, sendEmail, templates/
│   │   └── utils/                   token, setAuth, sendResponse, pagination
│   └── package.json
└── frontend/
    ├── src/
    │   ├── routes/                  Router.jsx, ProtectedRoute.jsx, 5 per-role route files
    │   ├── layout/                  Layout.jsx (public), DashboardLayout.jsx (staff)
    │   ├── context/AuthContext.jsx  session state and logout
    │   ├── pages/
    │   │   ├── Auth/                8 auth screens
    │   │   ├── Dashboard/
    │   │   │   ├── Admin/           AdminDashboard, UserManagement, Settings
    │   │   │   ├── Doctor/          DoctorDashboard
    │   │   │   ├── Pharmacist/      PharmacistDashboard (empty)
    │   │   │   ├── LabTechnician/   LabTechnicianDashboard (empty)
    │   │   │   ├── Receptionist/    ReceptionistDashboard, DoctorTab
    │   │   │   └── Common/          PatientTab, PaymentTab, ProductTab, PurchaseTab,
    │   │   │                        IssueTab, ProfileTab — shared by several roles
    │   │   ├── Doctors/             public doctor pages
    │   │   └── Home, Services, Contact, 404
    │   ├── components/Dashboard/
    │   │   ├── Layout/              Sidebar (role menus), Header, ProfileDropdown,
    │   │   │                        BreadcrumbNavigation, SearchBar, ContextualInfoCard
    │   │   └── Components/          PatientManagement, PaymentManagement, ProductManagement,
    │   │                            PurchaseManagement, IssueManagement
    │   ├── hooks/useFetchData.jsx
    │   ├── utils/                   convertTime, formateDate, uploadCloudinary
    │   └── config.js
    └── package.json
```

---

## Data model

14 Mongoose models. Identity is split across two documents: `Auth` holds credentials, `User` holds
identity and role, `UserDetails` holds the extended profile.

```mermaid
erDiagram
    AUTH ||--|| USER : "authId (unique)"
    USER ||--o| USERDETAILS : "userDetailsId"
    USER ||--o{ ISSUE : "createdBy / assignedTo / resolvedBy"
    USER ||--o{ BATCH : createdBy
    USER ||--o{ PURCHASE : createdBy
    USER ||--o{ SUPPLIER : createdBy
    USER ||--o{ INVENTORY : addedBy
    USER ||--o{ FEECONFIG : lastUpdatedBy
    USER }o--o{ PATIENT : "assignedDoctor[].doctorId"
    USER }o--o{ VISIT : "doctors[].doctorId"

    PATIENT ||--o{ VISIT : patientId
    PATIENT ||--o{ PAYMENT : patientId
    VISIT ||--|| PAYMENT : visitId
    VISIT ||--o{ DIAGNOSIS : "diagnoses[] (subdoc)"
    DIAGNOSIS ||--o{ LABTEST : "labTests[] (subdoc)"
    VISIT ||--o{ PRESCRIBEDMEDICINE : "prescribedMedicines[] (subdoc)"

    PRODUCT ||--o{ BATCH : productId
    PRODUCT ||--o{ PURCHASEITEM : productId
    BATCH ||--o{ PURCHASEITEM : batchId
    SUPPLIER ||--o{ PURCHASE : supplierId
    PURCHASE ||--|{ PURCHASEITEM : "items[] (subdoc)"
    FEECONFIG ||..|| VISIT : "prices visitType"

    AUTH {
        string email UK
        string password "bcrypt"
        string otp "bcrypt hash"
        date otpExpires "10 min"
        bool otpVerified
        bool isVerified
    }
    USER {
        objectId authId UK
        string name
        string email UK
        string phoneNumber UK
        string role "admin|doctor|pharmacist|labtechnician|receptionist"
        string gender
        date dob
        string photo
    }
    USERDETAILS {
        objectId userId UK
        date dob
        string address_city_district_state
        number pinCode
        string bio
        array education
        array experiences
    }
    PATIENT {
        string name
        string phoneNumber UK
        string gender
        date dob
        string village_city_district_state
        number pinCode
        string bloodGroup
        array assignedDoctor
    }
    VISIT {
        objectId patientId
        array doctors
        string visitType "Checkup|Emergency|Follow-up|Registration|Renewal"
        date visitDate
        date validUntil "Renewal = +3 months"
    }
    DIAGNOSIS {
        objectId doctorId
        string symptoms
        string diagnosis
        string prescription "required"
        string notes
        date diagnosedAt
    }
    LABTEST {
        string testName
        string status "Pending|Completed"
        string reportFile "URL"
        objectId uploadedBy
        date uploadedAt
    }
    PRESCRIBEDMEDICINE {
        objectId medicineId
        string dosage
        number quantity
        string duration
        string instructions
        bool isFulfilled
        object payment
    }
    PAYMENT {
        objectId patientId
        objectId visitId
        number amount
        string method "Cash|Card|UPI|Insurance|Check"
        date paidAt
    }
    FEECONFIG {
        string visitType UK
        number amount
        objectId lastUpdatedBy
        date lastUpdatedAt
    }
    PRODUCT {
        string sku UK
        string name
        string productType "medicine|consumable|equipment"
        string uom
        number gstPct
        string brand
        string manufacturer
        number minLevel
        bool isActive
    }
    BATCH {
        objectId productId
        string storeCode
        string batchNo
        string serialNo
        date mfgDate
        date expiryDate
        number mrpPerUom
        number purchaseRate
        number qty
    }
    SUPPLIER {
        string name
        object contact
        string gstin UK
        bool isActive
    }
    PURCHASE {
        string invoiceNo UK
        date invoiceDate
        string invoiceUrl
        objectId supplierId
        number subtotal "computed"
        number discount
        number grandTotal "computed"
        string status "draft|posted|cancelled"
    }
    PURCHASEITEM {
        objectId productId
        objectId batchId
        string storeCode
        number qty
        number purchaseRate
    }
    INVENTORY {
        string name
        string type
        string brand
        number stock
        string unit
        date expiryDate
        number pricePerUnit
        number MRPPerUnit
        number totalCost
        string supplier "free text"
    }
    ISSUE {
        string title
        string description
        string category
        string priority "Low|Medium|High|Critical"
        string status "Open|In Progress|Resolved|Closed"
        array comments
        array attachments
        bool isResolved
        date resolvedAt
    }
    DOCTOR {
        string email UK
        string specialization
        array timeSlots
        array appointments
        string isApproved
    }
```

> `DOCTOR` (`models/doctorSchema.js`) is a legacy model from an earlier appointment-based design.
> It is **not** part of the live staff flow — doctors are `User` documents with `role: "doctor"`.

### Indexes worth knowing

| Collection | Index |
|---|---|
| `Visit` | `patientId + visitDate`, `doctors.doctorId + visitDate`, `visitType + visitDate`, text index on symptoms / diagnosis / notes |
| `Batch` | unique on `productId + storeCode + batchNo + serialNo`; `expiryDate`; `storeCode` |
| `Product` | unique `sku`; text on name + SKU |
| `User` | `name + role`; text on name, e-mail, phone |
| `Inventory` | text on name, type, brand |
| `Supplier` | text on name; unique sparse on contact e-mail and phone |
| `Payment` | `patientId` |

---

## Authentication and session

```mermaid
flowchart LR
    LOGIN["Successful login"] --> AT["accessToken<br/>JWT { id, role }<br/>expires 1d"]
    LOGIN --> RT["refreshToken<br/>JWT { id }<br/>expires 7d"]
    AT --> CK1["Cookie: httpOnly, secure, sameSite=none<br/>maxAge 1 day"]
    RT --> CK2["Cookie: httpOnly, secure, sameSite=none<br/>maxAge 7 days"]
    CK1 --> REQ["Every API call"]
    REQ --> VER["authenticate verifies with<br/>ACCESS_SECRET_KEY"]
    VER --> ROLE["req.userId, req.role"]
    CK2 --> REF["POST /auth/refresh-token<br/>verified with REFRESH_SECRET_KEY"]
    REF --> AT
```

| Detail | Value |
|---|---|
| Where the role comes from | the signed access token, never the request body |
| Browser-visible token | none — both cookies are `httpOnly` |
| How the SPA knows it is logged in | `GET /users/profile` on boot (`AuthContext`) |
| Invitation token | a separate 1-hour JWT `{ email, role }`, signed with `ACCESS_SECRET_KEY` and decoded in the browser by `jwt-decode` on the sign-up screen |
| Cookie flags | `secure: true`, `sameSite: "none"` — requires HTTPS in every environment |
| Secrets | `ACCESS_SECRET_KEY`, `REFRESH_SECRET_KEY` from `.env` |
| Password / OTP hashing | bcrypt, 10 salt rounds |
| OTP | 6 digits via `crypto.randomInt`, hashed, 10-minute expiry |

### Security middleware stack (`backend/src/index.js`, in order)

`express.json` → `cors(corsOptions)` → `compression` → `cookieParser` → `helmet` → `xss-clean` →
`express-mongo-sanitize` → `hpp` → `limiter` (500 requests / 15 min per IP) → routers →
`errorHandler` → `notFound`.

`/api/v1/auth` and `/api/v1/users` additionally use `authLimiter` (100 requests / 15 min).

---

## API surface

Base path `/api/v1`. "Roles" is the `authorize()` list on that route; *any* means authenticated but
not role-restricted.

### Auth — `/auth` (public, rate-limited)

| Method | Path | Purpose |
|---|---|---|
| POST | `/register` | create Auth + User, e-mail an OTP |
| POST | `/confirm-registration` | verify the registration OTP |
| POST | `/login` | e-mail + password, sets cookies |
| POST | `/refresh-token` | new access cookie from the refresh cookie |
| POST | `/logout` | clear cookies |
| POST | `/request-login-otp` | start passwordless login |
| POST | `/resend-login-otp` | resend it |
| POST | `/verify-login-otp` | verify and sign in |
| POST | `/forgot-password` | e-mail a reset OTP |
| POST | `/resend-reset-password-otp` | resend it |
| POST | `/verify-reset-password-otp` | verify the reset OTP |
| POST | `/reset-password` | set the new password |

### Users — `/users` (any authenticated role)

| Method | Path | Purpose |
|---|---|---|
| GET | `/profile` | own identity + role |
| GET | `/profile/full` | identity joined with UserDetails |
| PATCH | `/profile` | update own profile |

### Admin — `/admin` (admin only)

| Method | Path | Purpose |
|---|---|---|
| POST | `/addUser` | **invite** a staff member — signs a 1-hour JWT and mails a registration link; creates no record |
| GET | `/users` | list with filters and pagination |
| GET | `/users/stats` | workforce statistics |
| GET | `/user/:id` | one user |
| PUT | `/user/:id` | update |
| DELETE | `/user/:id` | delete |
| PATCH | `/user/:id/verify` | toggle verification (also how an account is blocked) |
| GET | `/fees` | all fee rows |
| GET | `/fees/:visitType` | one fee |
| PUT | `/fees` | create or update a fee |

### Doctors — `/doctors`

| Method | Path | Roles |
|---|---|---|
| GET | `/` | admin, receptionist |

### Patients — `/patients` (all authenticated; role per route)

| Method | Path | Roles |
|---|---|---|
| POST | `/add` | doctor, receptionist |
| PUT | `/:id` | doctor, receptionist |
| DELETE | `/delete/:id` | doctor, receptionist, admin |
| GET | `/` | all five roles |
| GET | `/details` | all five roles |
| POST | `/addVisit` | doctor, receptionist |
| GET | `/getVisit/:visitId` | all five roles |
| DELETE | `/deleteVisit/:visitId` | doctor, receptionist |
| POST | `/diagnosis/add` | **doctor** |
| PUT | `/diagnosis/:diagnosisId` | **doctor** |
| DELETE | `/diagnosis/:diagnosisId` | **doctor** |
| PATCH | `/assign` — *query:* `doctorId`, `visitId` | **receptionist** |
| PATCH | `/unassign` — *query:* `doctorId`, `visitId` | **receptionist** |
| GET | `/stats/date` — `startDate`/`endDate` as **DD-MM-YYYY**, returns new vs old cases | admin, receptionist |
| GET | `/stats/year` — `year`, monthly new vs old cases | admin, receptionist |

### Payments — `/payments` (admin, receptionist — read only)

| Method | Path |
|---|---|
| GET | `/` |
| GET | `/by-year` |
| GET | `/by-date` |
| GET | `/:id` |

### Expenses — `/expenses` (admin, pharmacist)

| Method | Path |
|---|---|
| GET | `/date` |
| GET | `/stats` |
| GET | `/:id` |
| PUT | `/:id` |
| DELETE | `/:id` |

### Inventory — `/inventory` (admin, receptionist, doctor, pharmacist)

| Method | Path |
|---|---|
| POST | `/add` |
| GET | `/` |
| GET | `/low-stock` |
| GET | `/stats` |
| GET | `/:id` |
| PATCH | `/:id` |
| DELETE | `/:id` |

### Products — `/products` (admin, pharmacist, doctor, labtechnician)

| Method | Path |
|---|---|
| POST | `/add` |
| GET | `/` |
| GET | `/:id` |
| PUT | `/:id` |
| DELETE | `/:id` |

### Batches — `/batches` (admin, pharmacist, doctor, labtechnician)

| Method | Path |
|---|---|
| POST | `/add` |
| GET | `/` |
| GET | `/product/:id` |
| GET | `/metrics` |
| GET | `/low-stock` |
| GET | `/inventory-summary` |
| GET | `/:id` |
| PUT | `/:id` |
| DELETE | `/:id` |

### Suppliers — `/suppliers` (admin, pharmacist, doctor, labtechnician)

| Method | Path |
|---|---|
| POST | `/add` |
| GET | `/` |
| GET | `/:id` |
| PUT | `/:id` |
| DELETE | `/:id` |

### Purchases — `/purchases` (admin, pharmacist, doctor, labtechnician)

| Method | Path |
|---|---|
| POST | `/add` |
| GET | `/` |
| GET | `/date-range` |
| GET | `/analytics` |
| GET | `/stats` |
| GET | `/dashboard` |
| GET | `/:id` |
| PUT | `/:id` |
| PATCH | `/:id/status` |
| DELETE | `/:id` |

### Issues — `/issues` (any authenticated role; visibility filtered in the controller)

| Method | Path |
|---|---|
| POST | `/add` |
| GET | `/` |
| GET | `/:id` |
| PUT | `/:id` |
| PUT | `/:id/assign` |
| POST | `/:id/attachment` |
| DELETE | `/:id` |

---

## Response shape

Controllers use `utils/sendResponse.js`:

```json
{ "success": true,  "message": "…", "data": { } }
{ "success": false, "message": "…", "error": "…" }
```

Some older controllers (patients, issues, inventory, admin) respond with `res.status().json()`
directly and use their own field names — `users`, `patients`, `issues`, `fees`, `statistics`,
`totalUsers`, `user` — so the envelope is not uniform across modules. Frontend code has to allow for
both, as `AuthContext.jsx` does with `result.data?.role || result.role`.

## Environment variables

| Variable | Used by |
|---|---|
| `PORT` | backend, defaults to 8000 |
| `MONGO_URL` | MongoDB connection — `config/db.js` |
| `ACCESS_SECRET_KEY` | access-token signing **and** the 1-hour staff invitation token |
| `REFRESH_SECRET_KEY` | refresh-token signing |
| `FRONTEND_URL` | the base of the invitation link mailed by `POST /admin/addUser` |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USERNAME`, `EMAIL_PASSWORD` | SMTP — `services/sendEmail.js` |
| `NODE_ENV` | referenced only in commented-out cookie logic |
| `VITE_BACKEND_URL` | frontend `config.js` → `BASE_URL` |
| `VITE_CLOUD_NAME`, `VITE_UPLOAD_PRESET` | Cloudinary upload — `utils/uploadCloudinary.js` |

### CORS allow-list

`config/corsOptions.js` accepts exactly three origins, with credentials enabled:
`http://localhost:5173`, `https://theone-healthcare.vercel.app` and
`https://onehealthcare.theonebranding.com`. A new deployment domain has to be added here or every
request from it is rejected.
