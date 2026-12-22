# One Healthcare | Module flows

Reviewed against the current working tree on **21 December 2026**. 29 journeys cover public/auth, all five workspaces, users, patients, visits, diagnoses, prescriptions, payments, inventory, purchases, issues, reporting and shared modal recovery.

[Reading guide](README.md) · [PDF](pdf/05-module-flows.pdf) · [HTML](html/05-module-flows.html) · [Validation](tools/module-flow-validation.json)

## Navigation, dismissal and saved state

| Surface                         | Forward path                                        | Dismissal and durable effects                                                              |
| ------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Generic UI Modal                | Explicit callback buttons                           | X/Escape/outside click call onClose; no shared busy guard                                  |
| Patient/visit/diagnosis modals  | Component-specific save and nested detail callbacks | Individual handlers; closing does not cancel a submitted API call                          |
| Visit wizard                    | Local selections, previous/next, final create       | Previous revisits selections; unsent close loses them; created visit/payment stay          |
| Hard delete confirmation        | Explicit confirm invokes delete                     | Cancel before request does nothing; successful delete has no Back undo                     |
| Lists, reports and charts       | Query filters and selected detail                   | Back/filtering are reads; failures require reload rather than repeated business writes     |
| Transaction-backed stock writes | Validate, write, commit/abort                       | Modal dismissal is not an abort signal; inspect current purchase/batches after uncertainty |

There are five fixed staff roles and no patient login. Authorization lists vary by endpoint; admin is not a universal super-role. Placeholder routes and missing APIs are identified rather than drawn as completed workflows.

Each numbered journey includes entry, decisions, forward and backward paths, error recovery and durable effects. The diagrams summarize transitions; the accompanying conditions define their limits. A saved operation is not undone by closing its screen. On an uncertain response, read current server state before repeating a mutation.

## 1. Public website, contact paths and protected entry

**Entry and forward path.** Visitors browse public routes and choose staff login at /auth/login. The SPA then enters the role workspace after authentication; there is no patient account portal in the implemented roles.

```mermaid
flowchart TD
A[Public page or protected link] --> B{Protected route?}
B -->|No| C[Public presentation]
B -->|Yes| D{Loaded valid token and role?}
D -->|No| E[Login with return context]
E --> D
D -->|Yes| F[Allowed workspace]
C -->|Back| A
```

**Conditions and alternate paths.** ProtectedRoute waits for auth loading, requires token and allowed role, and redirects denied entry to login with state.from. The doctor directory API is authenticated for admin/receptionist, so public page presence does not prove anonymous doctor data loading.

**Back, Cancel, backdrop and retry.** Back among public pages is read-only. Returning to a protected URL rechecks access. An expired/denied request needs login or refreshed session, not repeated page navigation.

**Saved effects.** Browsing stores no patient, visit or payment. Public presentation is separate from authenticated operational APIs.

**Source:** [frontend/src/routes/Router.jsx](../frontend/src/routes/Router.jsx) · [frontend/src/routes/ProtectedRoute.jsx](../frontend/src/routes/ProtectedRoute.jsx) · [backend/src/routes/doctorRoute.js](../backend/src/routes/doctorRoute.js)

## 2. Admin invitation, registration and verification

**Entry and forward path.** Admin adds/invites a user with one of five fixed roles. The invitation email carries a one-hour registration JWT to /auth/register?token=. Registration and confirm-registration complete the OTP verification journey.

```mermaid
flowchart TD
A[Admin invitation] --> B{Valid account and fixed role?}
B -->|No| A
B -->|Yes| C[Registration email token]
C --> D{Token valid within one hour?}
D -->|No| E[Invitation recovery]
D -->|Yes| F[Register and confirm OTP]
F --> G[Verified staff account]
C -->|Close| H[Issued invitation remains]
```

**Conditions and alternate paths.** Invalid/expired invitation, duplicate or invalid account data and wrong/expired OTP prevent completion. Auth routes are rate-limited. This is invite-based staff onboarding, not open patient registration or creation of arbitrary dynamic roles.

**Back, Cancel, backdrop and retry.** Cancel before Add sends no invite. Closing after Add does not retract the email or account effects. Back from verification does not bypass OTP; recover through the current invitation/verification state.

**Saved effects.** User/Auth/UserDetails and verification records/email effects survive closing. Their writes and external email delivery should not be described as one guaranteed atomic transaction.

**Source:** [backend/src/controllers/adminController.js](../backend/src/controllers/adminController.js) · [backend/src/controllers/authController.js](../backend/src/controllers/authController.js) · [backend/src/routes/authRoute.js](../backend/src/routes/authRoute.js)

## 3. Password login, OTP login, refresh and logout

**Entry and forward path.** Staff use password login or request-login-otp, verify the OTP and enter the fixed role dashboard. Refresh-token renews access under the auth implementation; logout clears its session/token state.

```mermaid
flowchart TD
A[Login choice] --> B{Password or OTP?}
B -->|Password| C[Validate credentials and verification]
B -->|OTP| D[Request, resend under cooldown and verify]
C --> E[Issue token and role workspace]
D --> E
E --> F{Refresh or logout?}
F -->|Refresh valid| E
F -->|Logout| A
```

**Conditions and alternate paths.** Invalid credentials/token/OTP, verification requirements and rate limits return errors. Resend-login-otp follows cooldown rules. A role cached in a JWT can remain until renewed; editing the user role is not proof of immediate revocation of every token.

**Back, Cancel, backdrop and retry.** Back to login does not log out an existing token by itself. Closing the OTP page does not confirm or cancel the challenge. Retry correct credentials or request/resend an eligible OTP; protected navigation still rechecks role.

**Saved effects.** Authentication records/tokens are separate from operational data. Logout does not delete patients or user history.

**Source:** [backend/src/controllers/authController.js](../backend/src/controllers/authController.js) · [backend/src/routes/authRoute.js](../backend/src/routes/authRoute.js) · [frontend/src/routes/ProtectedRoute.jsx](../frontend/src/routes/ProtectedRoute.jsx)

## 4. Forgot-password, OTP verification and reset

**Entry and forward path.** Forgot-password requests a reset OTP, optional resend-reset-password-otp obtains another under cooldown, verify-reset-password-otp establishes reset eligibility, and reset-password saves the new credential.

```mermaid
flowchart TD
N0["Forgot-password request"]
N1["Validate OTP and reset eligibility"]
N2["Submit valid new password"]
N3["Return to login"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Wrong, expired or invalid challenge/state blocks reset. A successful email request is not a completed password reset. Shared auth rate limits apply throughout.

**Back, Cancel, backdrop and retry.** Back/Cancel before final reset leaves the old password in effect. An issued OTP is not canceled by closing the screen. Restart or resend through the current server challenge when recovery fails.

**Saved effects.** Challenge/verification state and the final password update persist at their explicit steps.

**Source:** [backend/src/controllers/authController.js](../backend/src/controllers/authController.js) · [backend/src/routes/authRoute.js](../backend/src/routes/authRoute.js)

## 5. Role routing, dashboard shell and placeholders

**Entry and forward path.** The five workspaces are admin, doctor, receptionist, pharmacist and labtechnician. Each router wraps DashboardLayout in an exact-role guard and exposes its own patient/product/profile/issue or admin views.

```mermaid
flowchart TD
A[Dashboard route] --> B{Exact role allowed?}
B -->|No| C[Login or access denial]
B -->|Yes| D{Implemented route?}
D -->|Yes| E[Module view and API-specific guards]
D -->|No| F[Placeholder or wildcard home]
F -->|Back to supported module| A
E -->|Sidebar or Back| A
```

**Conditions and alternate paths.** Admin is not an automatic super-role for every API. UI route availability and API authorization differ. Doctor appointments/prescriptions/settings, pharmacist prescriptions/settings, and lab tests/settings include placeholder div routes. Wildcard dashboard routes fall back to their dashboard component rather than implementing the missing feature.

**Back, Cancel, backdrop and retry.** Sidebar/Back changes routes, not records. Returning to a placeholder cannot complete a business workflow. A role-denied API response must be treated as denial even if the shared UI rendered a button.

**Saved effects.** Navigation itself persists no operational changes. Doctor dashboard is implemented in the current uncommitted working tree, superseding older blanket blank-home descriptions.

**Source:** [frontend/src/routes/AdminRoutes.jsx](../frontend/src/routes/AdminRoutes.jsx) · [frontend/src/routes/DoctorRoutes.jsx](../frontend/src/routes/DoctorRoutes.jsx) · [frontend/src/routes/ReceptionistRoutes.jsx](../frontend/src/routes/ReceptionistRoutes.jsx) · [frontend/src/routes/PharmacistRoutes.jsx](../frontend/src/routes/PharmacistRoutes.jsx) · [frontend/src/routes/LabTechnicianRoutes.jsx](../frontend/src/routes/LabTechnicianRoutes.jsx)

## 6. Own profile, details and edit

**Entry and forward path.** Authenticated users read /profile or /profile/full and PATCH allowed profile fields. Basic user fields and extended UserDetails fields are separated; details can be upserted and linked.

```mermaid
flowchart TD
N0["Own profile"]
N1["Validate allowed fields and identity"]
N2["Save basic or extended details"]
N3["Reload full profile"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Validate user identity and body. Allowed fields include name/contact/specialization/department/photo and extended address/bio/education/experience fields. No valid update fields returns an error. This endpoint does not grant role changes.

**Back, Cancel, backdrop and retry.** Cancel before save leaves the profile unchanged. Back after save keeps it. On partial/error response reread full profile, because related UserDetails/User writes are not advertised as a single transaction.

**Saved effects.** User and linked UserDetails changes persist independently from session role and patient data.

**Source:** [backend/src/controllers/userController.js](../backend/src/controllers/userController.js) · [backend/src/routes/userRoute.js](../backend/src/routes/userRoute.js)

## 7. Admin user directory, edit, verification and deletion

**Entry and forward path.** Admin lists/searches users, opens details, edits permitted user information/role or verification status, and explicitly confirms deletion.

```mermaid
flowchart TD
N0["Admin user list"]
N1["Validate selected user and proposed action"]
N2["Save edit or confirm hard deletion"]
N3["Refresh directory and token-aware access"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Admin middleware and ID/query validators guard the routes. Deletion removes associated Auth/UserDetails/User documents sequentially. There is no documented recycle-bin restore or universal last-admin protection in this implementation.

**Back, Cancel, backdrop and retry.** Edit Cancel/X/Escape/backdrop closes local UI according to that modal handler. Closing after a submitted request does not cancel a server update. Read current user after an uncertain response. Delete confirmation cancellation does nothing; successful hard delete has no Back undo.

**Saved effects.** Saved role/verification changes and hard deletion persist. Existing JWT role claims may need renewal before reflecting a changed role.

**Source:** [backend/src/controllers/adminController.js](../backend/src/controllers/adminController.js) · [backend/src/routes/adminRoute.js](../backend/src/routes/adminRoute.js) · [frontend/src/pages/Dashboard/Admin/UserManagement/Components/UserEditModal.jsx](../frontend/src/pages/Dashboard/Admin/UserManagement/Components/UserEditModal.jsx)

## 8. Fee configuration and visit-type lookup

**Entry and forward path.** Admin settings reads fees, selects a visit type and upserts fee configuration. Visit creation later resolves the configured amount for that type.

```mermaid
flowchart TD
N0["Admin fee settings"]
N1["Validate type and amount"]
N2["Upsert fee"]
N3["Future visit reads configured amount"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Admin-only API validates type/body. A missing configuration can fall back to 100 in addVisit; changing a fee does not imply rewriting previously created payment records. Fee APIs are not a payment gateway.

**Back, Cancel, backdrop and retry.** Back before Save loses edits only. Closing after save keeps the new fee. Invalid values return to the form; reload before retrying an uncertain save.

**Saved effects.** Fee records persist and affect subsequent visit creation. Existing visit/payment data has its own saved amounts.

**Source:** [backend/src/controllers/adminController.js](../backend/src/controllers/adminController.js) · [backend/src/routes/adminRoute.js](../backend/src/routes/adminRoute.js) · [frontend/src/pages/Dashboard/Admin/Settings/Components/FeeManagement.jsx](../frontend/src/pages/Dashboard/Admin/Settings/Components/FeeManagement.jsx)

## 9. Patient search, registration and profile edit

**Entry and forward path.** All five roles can read patient list/details. Doctor/receptionist add or update a patient, then navigate to profile/history. Registration creates the patient profile only; visit creation is a separate action.

```mermaid
flowchart TD
A[Patient list or registration] --> B{Read or mutate?}
B -->|Read with any staff role| C[Patient details]
B -->|Doctor or receptionist mutation| D{Valid fields and unique phone?}
D -->|No| E[Correct errors or find duplicate]
E --> A
D -->|Yes| F[Saved patient profile only]
F --> C
C --> G[Separate visit action]
```

**Conditions and alternate paths.** Phone uniqueness and body/ID validation apply; duplicate phone errors stop creation. Admin can read/delete but is not included in add/update authorization. Other roles cannot turn shared profile UI visibility into mutation permission.

**Back, Cancel, backdrop and retry.** Cancel/X/Escape/backdrop in the editor follows its close handler and discards unsent fields. Saved profile remains after Back. On failed or uncertain add, search current phone/profile before creating again.

**Saved effects.** Patient details persist. Add patient does not automatically create visit, payment or doctor assignment.

**Source:** [backend/src/controllers/patientController.js](../backend/src/controllers/patientController.js) · [backend/src/routes/patientRoute.js](../backend/src/routes/patientRoute.js) · [frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/PatientEditModal.jsx](../frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/PatientEditModal.jsx)

## 10. Visit wizard, payment selection and creation gap

**Entry and forward path.** Doctor/receptionist opens Schedule visit from patient profile, selects type/payment information, reviews and submits. Server creates Visit, creates its Payment, then updates patient.activeVisitId.

```mermaid
flowchart TD
A[Visit wizard local choices] --> B{Type and form valid?}
B -->|No or Previous| A
B -->|Yes| C[Server fee and Cash fallback]
C --> D[Save Visit]
D --> E[Save Payment]
E --> F[Update activeVisitId]
F --> G[Refresh history]
D -->|Later write fails| H[Inspect partial state before retry]
E -->|Later write fails| H
A -->|Close before submit| I[Discard local choices]
```

**Conditions and alternate paths.** Patient ID and allowed visit type are validated. Fee is configured amount or fallback 100. Important current mismatch: UI sends paymentMethod in body, controller reads query; validated query retains patientId/visitType only, so method falls back to Cash. Do not document selected non-Cash as reliably saved. Visit/Payment/patient writes are sequential and can partially succeed.

**Back, Cancel, backdrop and retry.** Wizard Back revisits local choices; close discards unsent selection. Closing after submission cannot undo created records. On error, inspect profile/history/payment before retry, because an earlier write may have succeeded.

**Saved effects.** Visit, payment and active-visit pointer persist in separate writes. Initial doctorIds payload does not itself establish assignments in the schema doctors array.

**Source:** [backend/src/controllers/patientController.js](../backend/src/controllers/patientController.js) · [backend/src/middleware/validations/patientValidation.js](../backend/src/middleware/validations/patientValidation.js) · [frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/ScheduleVisitModal.jsx](../frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/ScheduleVisitModal.jsx)

## 11. Visit history, details and renewal validity

**Entry and forward path.** Patient profile lists visits; open a visit to read its details and associated Payment. All five staff roles can read visit details under route authorization.

```mermaid
flowchart TD
N0["Patient visit history"]
N1["Read selected existing visit and payment"]
N2["Inspect details or nested diagnosis"]
N3["Close to patient context"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Visit types include Checkup, Emergency, Follow-up, Registration and Renewal. Renewal pre-save sets validUntil to three months from creation. The model contains doctors, diagnoses, lab-test and prescribed-medicine fields; field presence alone does not prove separate end-to-end write modules.

**Back, Cancel, backdrop and retry.** Closing visit details returns to the patient context. Back between historical visits is read-only. Missing/deleted visit requires refreshing history rather than assuming the active pointer is valid.

**Saved effects.** Viewing does not alter validity, payment, diagnoses or stock. Subsequent saved actions have their own role checks.

**Source:** [backend/src/controllers/patientController.js](../backend/src/controllers/patientController.js) · [backend/src/models/visitSchema.js](../backend/src/models/visitSchema.js) · [frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/VisitDetailsModal.jsx](../frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/VisitDetailsModal.jsx)

## 12. Receptionist doctor directory and visit assignment

**Entry and forward path.** Admin/receptionist can load the authenticated doctor directory. Receptionist selects a doctor and visit to assign or unassign through the patient assignment endpoints.

```mermaid
flowchart TD
A[Visit assignment context] --> B{Receptionist and valid doctor/visit?}
B -->|No| C[Denied or validation error]
B -->|Yes| D{Assign or unassign?}
D -->|Assign| E[Append only if not already present]
D -->|Unassign| F[Remove matching doctor entry]
E --> G[Refresh current doctors]
F --> G
A -->|Cancel| H[No assignment change]
```

**Conditions and alternate paths.** Assignment is receptionist-only, not admin/doctor by inheritance. Doctor role/existence and visit IDs are validated. Assigning an existing doctor avoids duplicate array entries. Unassign implementation has inconsistent presence checking, so reread doctors rather than depending on a particular not-assigned error.

**Back, Cancel, backdrop and retry.** Cancel/X/Escape/backdrop before action leaves assignments unchanged. After save close returns to profile/details; refresh current list. A saved unassign is not reversed by Back.

**Saved effects.** Visit doctors entries persist; they are separate from diagnosis authorship and from the current doctor dashboard mine scope.

**Source:** [backend/src/controllers/doctorController.js](../backend/src/controllers/doctorController.js) · [backend/src/routes/doctorRoute.js](../backend/src/routes/doctorRoute.js) · [backend/src/controllers/patientController.js](../backend/src/controllers/patientController.js) · [frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/AssignDoctorModal.jsx](../frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/AssignDoctorModal.jsx)

## 13. Doctor diagnosis creation and lab requests

**Entry and forward path.** Doctor opens an existing visit and submits symptoms, diagnosis, prescription text, notes and optional lab-test names. Server resolves the authenticated doctor and appends an authored diagnosis.

```mermaid
flowchart TD
A[Existing visit diagnosis form] --> B{Authenticated doctor and valid fields?}
B -->|No| A
B -->|Yes| C[Append authored diagnosis]
C --> D[Store prescription text and pending test names]
D --> E[Refresh visit]
A -->|Cancel before submit| F[No new diagnosis]
C -->|Uncertain response| G[Read visit before repeating]
```

**Conditions and alternate paths.** Doctor-only route validates payload and visit. Creation checks existing visit/user but does not enforce that the doctor was previously assigned to the visit. Lab-test names are recorded with pending status. Prescription is a string, not a stock fulfillment operation.

**Back, Cancel, backdrop and retry.** Cancel before submit adds nothing. Closing after submit does not remove the diagnosis. Read visit before retrying uncertain creation to avoid duplicate authored entries.

**Saved effects.** Diagnosis author and clinical text/lab requests persist in Visit. This documents software behaviour, not clinical guidance.

**Source:** [backend/src/controllers/patientController.js](../backend/src/controllers/patientController.js) · [backend/src/middleware/validations/patientValidation.js](../backend/src/middleware/validations/patientValidation.js) · [backend/src/models/visitSchema.js](../backend/src/models/visitSchema.js)

## 14. Diagnosis detail, author-only editing and deletion

**Entry and forward path.** Visit detail opens diagnosis detail; nested edit/delete/prescription views use selected diagnosis context. Author doctor can update or confirm deletion.

```mermaid
flowchart TD
A[Diagnosis detail] --> B{Edit, delete or prescription?}
B -->|Edit| C{Author doctor?}
C -->|No| D[Deny mutation]
C -->|Yes| E[Save changes]
B -->|Delete| F[Author check and explicit confirmation]
F --> G[Remove diagnosis]
B -->|Prescription| H[Preview or PDF only]
E --> A
H -->|Close| A
F -->|Cancel| A
```

**Conditions and alternate paths.** Update/delete match diagnosis ID and authenticated doctorId; another doctor is denied. Updating labTests replaces supplied pending entries, not a generic report-upload workflow. Delete removes the diagnosis; there is no soft-delete recovery contract.

**Back, Cancel, backdrop and retry.** Cancel edit/delete returns to diagnosis context without submitting. Nested modals have individual Escape/backdrop listeners, not one guaranteed global busy lock. A successful update/delete refreshes source data; closing cannot undo it.

**Saved effects.** Updated text/test entries or removed diagnosis persist inside Visit. Reload before repeating an uncertain deletion.

**Source:** [backend/src/controllers/patientController.js](../backend/src/controllers/patientController.js) · [frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/DiagnosisModal.jsx](../frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/DiagnosisModal.jsx) · [frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/EditDiagnosisModal.jsx](../frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/EditDiagnosisModal.jsx) · [frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/DeleteDiagnosisModal.jsx](../frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/DeleteDiagnosisModal.jsx)

## 15. Prescription preview, print and PDF

**Entry and forward path.** Open prescription from diagnosis context; parse saved prescription text and generate a browser PDF with jsPDF/AutoTable for preview/download.

```mermaid
flowchart TD
N0["Saved diagnosis prescription"]
N1["Parse text and build PDF template"]
N2["Preview, print or download"]
N3["Close to diagnosis without stock change"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** The source is diagnosis prescription text rather than structured dispensing transactions. The template includes hardcoded demonstration hospital details; generated output is not proof of verified institutional configuration. A prescribedMedicines model field does not establish inventory fulfillment.

**Back, Cancel, backdrop and retry.** Close/X/Escape/backdrop returns to the selected clinical context under the component handler. Canceling print/download does not erase the diagnosis. Reopen to regenerate; no stock mutation is undone because this export does not post stock.

**Saved effects.** PDF download is a local artifact. Prescription preview does not decrement batches, mark medicines fulfilled or charge a pharmacy payment.

**Source:** [frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/PrescriptionModal.jsx](../frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/PrescriptionModal.jsx) · [backend/src/models/visitSchema.js](../backend/src/models/visitSchema.js)

## 16. Visit and patient hard deletion

**Entry and forward path.** Doctor/receptionist can delete a visit. Doctor/receptionist/admin can delete a patient. Confirmed visit deletion removes Visit then related payments; patient deletion removes Patient, visits and payments sequentially.

```mermaid
flowchart TD
A[Patient or visit delete confirmation] --> B{Confirm and authorized?}
B -->|Cancel| C[Keep records]
B -->|Yes| D[Sequential hard deletion]
D --> E{All writes succeed?}
E -->|No| F[Inspect partial remaining state]
E -->|Yes| G[Refresh remaining history]
G --> H[No Back restore or payment refund]
G --> I[Visit delete may leave stale activeVisitId]
```

**Conditions and alternate paths.** Route roles and existing IDs govern access. These sequences are not transactional or refund operations. Visit deletion does not reset patient.activeVisitId, so the pointer may become stale. A failure can leave partial deletion.

**Back, Cancel, backdrop and retry.** Cancel confirmation performs no delete. X/Escape/backdrop can close applicable confirmation UI; server work already submitted continues. After error inspect remaining patient/visit/payment records before retrying. Back has no restore mechanism.

**Saved effects.** Hard deletion persists; removed payments do not mean money was refunded. There is no implemented recycle-bin/undo path.

**Source:** [backend/src/controllers/patientController.js](../backend/src/controllers/patientController.js) · [backend/src/routes/patientRoute.js](../backend/src/routes/patientRoute.js)

## 17. Payments list, detail and date/year reports

**Entry and forward path.** Admin/receptionist reads payment list, detail and date/year aggregates. Visit creation is the implemented automatic source of visit payments.

```mermaid
flowchart TD
N0["Payment report filters"]
N1["Check admin or receptionist access"]
N2["Read ledger detail and aggregates"]
N3["Return to list without mutation"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Payment routes are GET-only for these roles. This module does not implement online checkout, payment capture confirmation, manual settlement editing or refunds. Saved method follows the visit-creation mismatch described earlier.

**Back, Cancel, backdrop and retry.** Filters, chart period and Back are read-only. Failed loading offers refresh/retry; do not create a new visit merely to repair report loading. Closing detail retains payment.

**Saved effects.** Reads persist no financial changes. A saved payment record represents this application ledger entry, not verified gateway settlement.

**Source:** [backend/src/controllers/paymentController.js](../backend/src/controllers/paymentController.js) · [backend/src/routes/paymentRoute.js](../backend/src/routes/paymentRoute.js) · [backend/src/controllers/patientController.js](../backend/src/controllers/patientController.js)

## 18. Suppliers, search, edit and guarded delete

**Entry and forward path.** Authorized inventory staff create/search suppliers, inspect detail, update information and request deletion. Shared product/purchase family permits admin, pharmacist, doctor and labtechnician.

```mermaid
flowchart TD
A[Supplier action] --> B{Save or delete?}
B -->|Save valid| C[Persist supplier]
B -->|Delete| D{Referenced by purchases?}
D -->|Yes| E[Block deletion]
D -->|No| F[Hard delete]
C --> G[Refresh list]
F --> G
A -->|Cancel| H[Existing supplier unchanged]
```

**Conditions and alternate paths.** Required fields/IDs and supplier existence are validated. Delete is blocked when purchases reference the supplier; otherwise it hard-deletes. Receptionist is not included in this newer inventory-family role list.

**Back, Cancel, backdrop and retry.** Cancel editor keeps existing data. Delete cancellation leaves supplier intact; a blocked delete returns to detail and requires resolving valid dependencies rather than pretending the close button removed them.

**Saved effects.** Supplier records/edits persist. Hard deletion has no automatic restore and does not delete referenced purchases.

**Source:** [backend/src/controllers/supplierController.js](../backend/src/controllers/supplierController.js) · [backend/src/routes/supplierRoute.js](../backend/src/routes/supplierRoute.js)

## 19. Products, detail, search and stock metrics

**Entry and forward path.** Authorized product-family roles browse/search products, create/edit master information and inspect product details and batch-derived stock metrics.

```mermaid
flowchart TD
N0["Product list or editor"]
N1["Validate product fields and role"]
N2["Save master record or read detail"]
N3["Inspect separate batch stock metrics"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Admin/pharmacist/doctor/labtechnician are authorized; receptionist is excluded. Product definition and Batch inventory are separate records. Product metrics are not the same as legacy Inventory expense totals or a dispensing ledger.

**Back, Cancel, backdrop and retry.** Cancel/X/Escape/backdrop closes edit under its component handler. Save errors keep correction possible; refresh current product before retrying uncertain writes. Back from detail/search changes the view only.

**Saved effects.** Saved product changes persist. Read-only stock metrics do not dispense, reserve or refund inventory.

**Source:** [backend/src/controllers/productController.js](../backend/src/controllers/productController.js) · [backend/src/routes/productRoute.js](../backend/src/routes/productRoute.js) · [frontend/src/components/Dashboard/Components/ProductManagement/ProductEditModal.jsx](../frontend/src/components/Dashboard/Components/ProductManagement/ProductEditModal.jsx)

## 20. Batch creation, quantity edits and detail

**Entry and forward path.** Open a product batch, create a batch for an existing product or edit permitted batch information/quantity. Direct creation uses a Mongo session transaction.

```mermaid
flowchart TD
N0["Product batch detail"]
N1["Validate product, model and transaction support"]
N2["Create batch or save allowed edit"]
N3["Refresh quantity and batch metrics"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Product must exist; transaction-backed creation needs replica-set-capable MongoDB. Update route body validation is commented out, while model runValidators still applies; do not claim uniform Zod validation on all batch edits. Direct quantity changes are not prescription fulfillment.

**Back, Cancel, backdrop and retry.** Cancel/close before save changes nothing. Transaction failure aborts its writes; after uncertain response reread stock/batch. Closing a successful quantity edit does not restore old stock.

**Saved effects.** Batch values and product linkage persist independently from legacy Inventory. No universal stock audit/reversal is supplied by modal dismissal.

**Source:** [backend/src/controllers/batchController.js](../backend/src/controllers/batchController.js) · [backend/src/routes/batchRoute.js](../backend/src/routes/batchRoute.js) · [frontend/src/components/Dashboard/Components/ProductManagement/EditBatchModal.jsx](../frontend/src/components/Dashboard/Components/ProductManagement/EditBatchModal.jsx) · [frontend/src/components/Dashboard/Components/ProductManagement/BatchDetailsModal.jsx](../frontend/src/components/Dashboard/Components/ProductManagement/BatchDetailsModal.jsx)

## 21. Purchase draft, invoice items and editing

**Entry and forward path.** Authorized product-family roles create purchase records with invoice/supplier/item values. Create validates each product inside a transaction and saves the purchase; stock posting is a separate action.

```mermaid
flowchart TD
A[Purchase form] --> B{Existing purchase posted?}
B -->|Yes| C[Block ordinary update or delete]
B -->|No| D[Validate products and invoice fields]
D --> E[Save draft transaction]
E --> F[No Batch rows until separate posting]
A -->|Cancel before submit| G[No new purchase]
E -->|Close| H[Saved draft remains]
```

**Conditions and alternate paths.** Purchase schema defines draft/posted/cancelled states; some analytics still count a pending state not present in this enum. Posted purchase update/delete is blocked. Do not assume a newly saved draft has created inventory. Update/delete guards and status endpoint are separate code paths.

**Back, Cancel, backdrop and retry.** Edit Back/Cancel discards unsent changes. Saved draft remains after closing. A posted edit error returns to read-only inspection; it is not permission to force an unsupported reversal.

**Saved effects.** Purchase/invoice/items persist. Creation itself does not generate Batch rows; status posting does.

**Source:** [backend/src/controllers/purchaseController.js](../backend/src/controllers/purchaseController.js) · [backend/src/models/purchaseSchema.js](../backend/src/models/purchaseSchema.js) · [frontend/src/components/Dashboard/Components/PurchaseManagement/PurchaseEditModal.jsx](../frontend/src/components/Dashboard/Components/PurchaseManagement/PurchaseEditModal.jsx)

## 22. Purchase posting, cancellation and missing reversal guard

**Entry and forward path.** Status posting starts a Mongo transaction, creates one Batch for each purchase item, links batch IDs, sets purchase status and commits. Failure aborts transaction changes; replica-set support is required.

```mermaid
flowchart TD
A[Purchase status request] --> B{Current cancelled or reposting posted?}
B -->|Yes| C[Reject]
B -->|No| D{Target posted?}
D -->|Yes| E[Transaction creates and links batches]
E --> F{Commit succeeds?}
F -->|No| G[Abort transaction writes]
F -->|Yes| H[Purchase and stock committed]
D -->|No| I[Save status without reversing stock]
I --> J[Posted-to-other guard gap; no safe reversal]
```

**Conditions and alternate paths.** Already posted to posted is rejected; any status change from cancelled is rejected. Important gap: the status handler does not generally forbid posted to another status. That change does not reverse existing stock; later reposting could create duplicate batches. Do not describe this as a safe unpost/reversal flow.

**Back, Cancel, backdrop and retry.** Cancel before posting creates no batches. Closing after submit cannot abort server work. After uncertain result inspect purchase status and linked batches before retry. There is no documented compensating stock reversal from Back or cancellation.

**Saved effects.** Posted Batch rows and purchase links persist together in the transaction. Canceling a status is not a financial refund or stock rollback.

**Source:** [backend/src/controllers/purchaseController.js](../backend/src/controllers/purchaseController.js) · [backend/src/routes/purchaseRoute.js](../backend/src/routes/purchaseRoute.js) · [backend/src/models/batchSchema.js](../backend/src/models/batchSchema.js)

## 23. Purchase analytics and inventory dashboards

**Entry and forward path.** Authorized staff use date/store/status filters for purchase search, analytics, statistics and dashboard summaries; product dashboards read current batch stock.

```mermaid
flowchart TD
N0["Purchase or stock dashboard"]
N1["Validate role and period filters"]
N2["Aggregate matching purchase or batch records"]
N3["Read trends and return to list"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Purchase analytics aggregate invoice/status values. Different statuses and date ranges affect totals; they are not interchangeable with legacy expense totals. A rendered chart does not prove stock was posted or payment settled.

**Back, Cancel, backdrop and retry.** Back, period switches and close are read-only. Failed queries require refresh/correct filters, not replaying purchase creation or posting.

**Saved effects.** Reporting does not mutate purchases or inventory. Saved purchase/batch changes from earlier actions remain.

**Source:** [backend/src/controllers/purchaseController.js](../backend/src/controllers/purchaseController.js) · [backend/src/controllers/productController.js](../backend/src/controllers/productController.js) · [backend/src/routes/purchaseRoute.js](../backend/src/routes/purchaseRoute.js)

## 24. Legacy inventory and expense reporting boundary

**Entry and forward path.** Legacy Inventory CRUD exists separately from Product/Batch/Purchase. Its route roles include admin/receptionist/doctor/pharmacist, excluding labtechnician. Expense reports read legacy Inventory purchaseDate/totalCost aggregates.

```mermaid
flowchart TD
N0["Legacy inventory or expense view"]
N1["Validate legacy role and query"]
N2["Mutate legacy record or read its cost aggregates"]
N3["Keep separate from new purchase and batch ledger"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Do not join this into a claimed single stock/expense ledger: posting a new Purchase creates Batch, not legacy Inventory expense records. Some expense UI intentions do not have matching create/update/delete expense APIs.

**Back, Cancel, backdrop and retry.** Reporting Back/filtering saves nothing. Cancel before legacy mutation leaves it unchanged; saved CRUD persists. An empty expense report is not proof of zero newer purchase spend.

**Saved effects.** Legacy inventory writes persist in their own model; expense aggregate reads do not create expenses or synchronize Batch stock.

**Source:** [backend/src/controllers/inventoryController.js](../backend/src/controllers/inventoryController.js) · [backend/src/routes/inventoryRoute.js](../backend/src/routes/inventoryRoute.js) · [backend/src/controllers/expenseController.js](../backend/src/controllers/expenseController.js) · [backend/src/routes/expenseRoute.js](../backend/src/routes/expenseRoute.js)

## 25. Issue creation, scoped list, comments and attachments

**Entry and forward path.** Authenticated staff create an issue. Admin lists all; other users list their own created issues. Detail/update also allows assigned user. Comments append to an issue; owner/admin may attach uploaded content.

```mermaid
flowchart TD
A[Issue list or detail] --> B{Admin, creator or assigned access?}
B -->|No| C[Denied]
B -->|Yes| D[Read or update allowed fields and comments]
D --> E{Attachment?}
E -->|Owner or admin with file| F[Append stored attachment]
E -->|Assignee only| C
D --> G[Refresh with resolved versus isResolved caveat]
F --> G
A -->|Back| H[Posted content remains]
```

**Conditions and alternate paths.** Attachment requires a file and stores base64 content/metadata. Controller update accepts status/assignedTo/comment/resolved; it writes resolved while list/schema use isResolved, so resolution display is inconsistent. Do not claim a uniform completed resolution transition.

**Back, Cancel, backdrop and retry.** Cancel form sends nothing. Back after posting comment/attachment does not remove it. On update error read current issue before retrying; creator-list scoping can hide an assigned issue even when detail access is allowed.

**Saved effects.** Issue, comments and attachment data persist. Upload is separate from merely selecting a local file.

**Source:** [backend/src/controllers/issueController.js](../backend/src/controllers/issueController.js) · [backend/src/routes/issueRoute.js](../backend/src/routes/issueRoute.js) · [backend/src/models/issueSchema.js](../backend/src/models/issueSchema.js)

## 26. Issue assignment and deletion

**Entry and forward path.** Admin uses dedicated assign endpoint to select user ID, email or role; resolution preference is ID, then email, then first user matching role. Owner/admin may delete an issue.

```mermaid
flowchart TD
A[Issue action] --> B{Dedicated assign or delete?}
B -->|Assign| C{Admin?}
C -->|No| D[Deny]
C -->|Yes| E[Resolve user by ID, email then first role match]
B -->|Delete| F{Owner or admin confirms?}
F -->|No| G[Keep issue or deny]
F -->|Yes| H[Hard delete]
E --> I[Save assignment and refresh scope]
I --> J[Generic update has broader assignedTo permission]
```

**Conditions and alternate paths.** Assignment endpoint enforces admin. However generic update also accepts assignedTo for creator/assignee/admin; do not claim all assignment changes are admin-only. Assignee-only access does not authorize deletion/attachment, which require owner/admin.

**Back, Cancel, backdrop and retry.** Cancel confirmation preserves issue. Saved reassignment remains after close; refresh permissions/list. Successful delete is hard deletion without Back restore.

**Saved effects.** Assignment or hard deletion persists. Role-target assignment is one found user, not automatic assignment to every member of that role.

**Source:** [backend/src/controllers/issueController.js](../backend/src/controllers/issueController.js) · [backend/src/routes/issueRoute.js](../backend/src/routes/issueRoute.js)

## 27. Doctor dashboard mine/clinic and date trends

**Entry and forward path.** The current working tree includes an implemented doctor dashboard with Mine/Clinic scope, overview KPIs, daily/weekly/monthly trends, visit-type breakdown and refresh/error states.

```mermaid
flowchart TD
A[Doctor dashboard] --> B[Choose Mine or Clinic and period]
B --> C{Query and doctor access valid?}
C -->|No| D[Recoverable error]
C -->|Yes| E[Overview, trends and visit-type requests]
E --> F{Requests succeed?}
F -->|No| D
D -->|Refresh| B
F -->|Yes| G[Read-only KPIs and charts]
G -->|Change filter| B
```

**Conditions and alternate paths.** Doctor-only stats endpoints validate query/date/scope. Mine includes visits assigned to or diagnosed by the current doctor; Clinic provides the implemented broader aggregate scope. These metrics do not establish per-patient ownership checks for every other endpoint.

**Back, Cancel, backdrop and retry.** Switch scope/date and refresh rereads metrics. Back changes navigation only; failure retains a recoverable error/retry state. An empty data series is not a diagnosis or a new clinical record.

**Saved effects.** Dashboard reads do not mutate visits. Older documentation calling every home blank is stale for this uncommitted dashboard implementation; its tests were not rerun for this guide.

**Source:** [frontend/src/pages/Dashboard/Doctor/DoctorDashboard.jsx](../frontend/src/pages/Dashboard/Doctor/DoctorDashboard.jsx) · [backend/src/controllers/doctorStatsController.js](../backend/src/controllers/doctorStatsController.js) · [backend/src/services/doctorStatsService.js](../backend/src/services/doctorStatsService.js) · [backend/src/routes/doctorRoute.js](../backend/src/routes/doctorRoute.js)

## 28. Patient summaries and role-specific home limits

**Entry and forward path.** Admin/receptionist may read patient date/year summary endpoints. Role home components and links must be distinguished from fully implemented analytics.

```mermaid
flowchart TD
N0["Role home or summary route"]
N1["Check specific stats authorization"]
N2["Read supported aggregate or identify placeholder"]
N3["Return to implemented module"]
N0 --> N1
N1 --> N2
N2 --> N3
N1 -->|Invalid or unavailable| R["Correct fields, scope or dependency"]
R --> N0
N0 -->|Back or Cancel before action| X["Return without submitting"]
N3 -->|Back or refresh| Y["Saved state remains; reload current record"]
```

**Conditions and alternate paths.** Stats authorization is explicit. Doctor stats is a separate doctor-only implementation. Pharmacist prescriptions, lab tests and several settings/appointment pages remain placeholders; model fields and sidebar entries do not create completed operational flows.

**Back, Cancel, backdrop and retry.** Summary date changes and Back are read-only. For a placeholder, return to an implemented list/detail route; there is no hidden submit/approve flow to describe.

**Saved effects.** Aggregates save no new patient/visit. The absence of lab-result upload/dispensing APIs remains a documented gap.

**Source:** [backend/src/controllers/patientSummaryController.js](../backend/src/controllers/patientSummaryController.js) · [backend/src/routes/patientRoute.js](../backend/src/routes/patientRoute.js) · [frontend/src/routes/AdminRoutes.jsx](../frontend/src/routes/AdminRoutes.jsx) · [frontend/src/routes/ReceptionistRoutes.jsx](../frontend/src/routes/ReceptionistRoutes.jsx)

## 29. Modal stack, error recovery and integration boundaries

**Entry and forward path.** Generic UI Modal opens a dialog overlay, initially focuses Cancel and invokes onClose for X, Escape or a click outside its panel. Domain modals and nested diagnosis/edit/prescription dialogs have separate handlers.

```mermaid
flowchart TD
A[Open domain or nested modal] --> B{Submit or dismiss?}
B -->|Cancel, X, Escape or backdrop handler| C[Close local view]
B -->|Submit| D[Server action in flight]
D --> E{Response known?}
E -->|Yes| F[Handle result and refresh]
E -->|No or modal closed| G[Server may still finish]
G --> H[Refetch current record before retry]
C --> I[Saved effects are not undone]
```

**Conditions and alternate paths.** Button disabled/loading props do not create a global busy guard for X/Escape/backdrop. Closing during a request may hide the UI while the server completes. There is no global transaction rollback, unsaved-change prompt or modal-stack cancellation guarantee.

**Back, Cancel, backdrop and retry.** Cancel before action is safe navigation. After action starts, reopen/refetch current record on uncertain outcome. For sequential patient/visit/user writes, inspect partial state. For transactional batch/purchase writes, inspect committed status and dependencies before retry.

**Saved effects.** Email delivery, downloaded PDFs, database writes and storage effects are distinct boundaries. This guide documents code paths without claiming deployed end-to-end verification.

**Source:** [frontend/src/components/UI/Modal.jsx](../frontend/src/components/UI/Modal.jsx) · [frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/DiagnosisModal.jsx](../frontend/src/components/Dashboard/Components/PatientManagement/PatientProfile/DiagnosisModal.jsx) · [backend/src/routes/authRoute.js](../backend/src/routes/authRoute.js)

## Review scope and reproducibility

The module flows describe source behaviour, including existing uncommitted code. This documentation addition does not change application code. Application tests, live storage/scanner/email services, payment providers and deployed jobs were not exercised for this addition. Earlier documents and their exports are preserved as historical review records; their test counts are not new evidence. The generated validation record covers this guide, diagram rendering, local links, HTML overflow and PDF text bounds. Visual PDF review is recorded there separately.

See [architecture](01-system-architecture.md), [system flow](02-system-flow.md), [features](03-modules-and-features.md), [roles](04-roles-and-ownership.md) and [export instructions](tools/README.md). Current source-linked conditions here take precedence over an older narrative where working-tree behaviour has changed.
