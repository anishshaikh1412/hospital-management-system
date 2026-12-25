import express from "express";

import { getAllDoctors } from "../controllers/doctorController.js";
import {
  getDailyTrends,
  getMonthlyTrends,
  getOverviewStats,
  getVisitTypeBreakdown,
  getWeeklyTrends,
} from "../controllers/doctorStatsController.js";
import { authenticate, authorize } from "../middleware/auth/authMiddleware.js";
import {
  doctorDailyStatsQuerySchema,
  doctorMonthlyStatsQuerySchema,
  doctorOverviewQuerySchema,
  doctorVisitTypesQuerySchema,
  doctorWeeklyStatsQuerySchema,
  getAllDoctorsQuerySchema,
} from "../middleware/validations/doctorValidation.js";
import { validateQuery } from "../middleware/validations/zodValidator.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  authorize("admin", "receptionist"),
  validateQuery(getAllDoctorsQuerySchema, {
    optional: true,
    errorMessage: "Invalid query parameters",
  }),
  getAllDoctors,
);

router.get(
  "/stats/overview",
  authenticate,
  authorize("doctor"),
  validateQuery(doctorOverviewQuerySchema, {
    errorMessage: "Invalid overview query parameters",
  }),
  getOverviewStats,
);

router.get(
  "/stats/daily",
  authenticate,
  authorize("doctor"),
  validateQuery(doctorDailyStatsQuerySchema, {
    errorMessage: "Invalid daily trends query parameters",
  }),
  getDailyTrends,
);

router.get(
  "/stats/weekly",
  authenticate,
  authorize("doctor"),
  validateQuery(doctorWeeklyStatsQuerySchema, {
    errorMessage: "Invalid weekly trends query parameters",
  }),
  getWeeklyTrends,
);

router.get(
  "/stats/monthly",
  authenticate,
  authorize("doctor"),
  validateQuery(doctorMonthlyStatsQuerySchema, {
    errorMessage: "Invalid monthly trends query parameters",
  }),
  getMonthlyTrends,
);

router.get(
  "/stats/visit-types",
  authenticate,
  authorize("doctor"),
  validateQuery(doctorVisitTypesQuerySchema, {
    errorMessage: "Invalid visit type query parameters",
  }),
  getVisitTypeBreakdown,
);

export default router;
