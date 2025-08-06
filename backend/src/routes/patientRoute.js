import express from "express";

import {
  registerPatient,
  renewPatient,
  deletePatient,
  getPatientDetails,
  getAllPatients,
  updatePatientDetails,
  addDiagnosis,
  updateDiagnosis,
  deleteDiagnosis,
  assignDoctorToPatient,
  unassignDoctorFromPatient,
  addVisit,
  deleteVisit,
} from "../controllers/patientController.js";
import {
  getStatsByDate,
  getStatsByYear,
} from "../controllers/patientSummaryController.js";
import { authenticate, authorize } from "../middleware/auth/authMiddleware.js";
import {
  registerPatientSchema,
  renewPatientSchema,
  addVisitQuerySchema,
  addDiagnosisSchema,
  updateDiagnosisSchema,
  updateDiagnosisQuerySchema,
  doctorAssignQuerySchema,
  updatePatientSchema,
  idParamSchema,
} from "../middleware/validations/patientValidation.js";
import {
  validateBody,
  validateQuery,
  validateParams,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();

router.post(
  "/register",
  authenticate,
  authorize("doctor", "receptionist"),
  validateBody(registerPatientSchema),
  registerPatient,
);

router.post(
  "/renew",
  authenticate,
  authorize("doctor", "receptionist"),
  validateBody(renewPatientSchema),
  renewPatient,
);

router.delete(
  "/delete/:id",
  authenticate,
  authorize("doctor", "receptionist", "admin"),
  validateParams(idParamSchema),
  deletePatient,
);

router.post(
  "/addVisit",
  authenticate,
  authorize("doctor", "receptionist"),
  validateQuery(addVisitQuerySchema),
  addVisit,
);

router.delete(
  "/deleteVisit/:visitId",
  authenticate,
  authorize("doctor", "receptionist"),
  deleteVisit,
);

router.get(
  "/details",
  authenticate,
  authorize("doctor", "receptionist", "labtechnician", "admin", "pharmacist"),
  getPatientDetails,
);
router.get(
  "/",
  authenticate,
  authorize("doctor", "receptionist", "labtechnician", "admin", "pharmacist"),
  getAllPatients,
);

router.patch(
  "/update/:id",
  authenticate,
  authorize("doctor", "receptionist"),
  validateParams(idParamSchema),
  validateBody(updatePatientSchema),
  updatePatientDetails,
);

router.post(
  "/diagnosis",
  authenticate,
  authorize("doctor"),
  validateBody(addDiagnosisSchema),
  addDiagnosis,
);

router.patch(
  "/diagnosis",
  authenticate,
  authorize("doctor"),
  validateQuery(updateDiagnosisQuerySchema),
  validateBody(updateDiagnosisSchema),
  updateDiagnosis,
);

router.delete(
  "/diagnosis",
  authenticate,
  authorize("doctor"),
  validateQuery(updateDiagnosisQuerySchema),
  deleteDiagnosis,
);

router.patch(
  "/assign",
  authenticate,
  authorize("receptionist"),
  validateQuery(doctorAssignQuerySchema),
  assignDoctorToPatient,
);
router.patch(
  "/unassign",
  authenticate,
  authorize("receptionist"),
  validateQuery(doctorAssignQuerySchema),
  unassignDoctorFromPatient,
);

router.get(
  "/stats/date",
  authenticate,
  authorize("admin", "receptionist"),
  getStatsByDate,
);
router.get(
  "/stats/year",
  authenticate,
  authorize("admin", "receptionist"),
  getStatsByYear,
);

export default router;
