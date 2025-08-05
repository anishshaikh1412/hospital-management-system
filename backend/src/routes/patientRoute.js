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
import { authenticate, restrict } from "../middleware/auth/authMiddleware.js";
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
  restrict("doctor", "receptionist"),
  validateBody(registerPatientSchema),
  registerPatient,
);

router.post(
  "/renew",
  authenticate,
  restrict("doctor", "receptionist"),
  validateBody(renewPatientSchema),
  renewPatient,
);

router.delete(
  "/delete/:id",
  authenticate,
  restrict("doctor", "receptionist", "admin"),
  validateParams(idParamSchema),
  deletePatient,
);

router.post(
  "/addVisit",
  authenticate,
  restrict("doctor", "receptionist"),
  validateQuery(addVisitQuerySchema),
  addVisit,
);

router.delete(
  "/deleteVisit/:visitId",
  authenticate,
  restrict("doctor", "receptionist"),
  deleteVisit,
);

router.get(
  "/details",
  authenticate,
  restrict("doctor", "receptionist", "labtechnician", "admin", "pharmacist"),
  getPatientDetails,
);
router.get(
  "/",
  authenticate,
  restrict("doctor", "receptionist", "labtechnician", "admin", "pharmacist"),
  getAllPatients,
);

router.patch(
  "/update/:id",
  authenticate,
  restrict("doctor", "receptionist"),
  validateParams(idParamSchema),
  validateBody(updatePatientSchema),
  updatePatientDetails,
);

router.post(
  "/diagnosis",
  authenticate,
  restrict("doctor"),
  validateBody(addDiagnosisSchema),
  addDiagnosis,
);

router.patch(
  "/diagnosis",
  authenticate,
  restrict("doctor"),
  validateQuery(updateDiagnosisQuerySchema),
  validateBody(updateDiagnosisSchema),
  updateDiagnosis,
);

router.delete(
  "/diagnosis",
  authenticate,
  restrict("doctor"),
  validateQuery(updateDiagnosisQuerySchema),
  deleteDiagnosis,
);

router.patch(
  "/assign",
  authenticate,
  restrict("receptionist"),
  validateQuery(doctorAssignQuerySchema),
  assignDoctorToPatient,
);
router.patch(
  "/unassign",
  authenticate,
  restrict("receptionist"),
  validateQuery(doctorAssignQuerySchema),
  unassignDoctorFromPatient,
);

router.get(
  "/stats/date",
  authenticate,
  restrict("admin", "receptionist"),
  getStatsByDate,
);
router.get(
  "/stats/year",
  authenticate,
  restrict("admin", "receptionist"),
  getStatsByYear,
);

export default router;
