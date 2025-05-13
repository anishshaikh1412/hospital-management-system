import express from "express";

import {
  getAllPayments,
  getPaymentById,
  getPaymentsByDateRange,
  getMonthlyPaymentSummaryByYear,
} from "../controllers/paymentController.js";
import { authenticate, restrict } from "../middleware/auth/authMiddleware.js";
import {
  paymentIdParamSchema,
  dateRangeQuerySchema,
  yearQuerySchema,
  paymentQuerySchema,
} from "../middleware/validations/paymentSchemas.js";
import {
  validateParams,
  validateQuery,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();

// All Payments (with optional query filters)
router.get(
  "/",
  authenticate,
  restrict("admin", "receptionist"),
  validateQuery(paymentQuerySchema),
  getAllPayments,
);

// Payment by ID
router.get(
  "/id/:id",
  authenticate,
  restrict("admin", "receptionist"),
  validateParams(paymentIdParamSchema),
  getPaymentById,
);

// Payments by year
router.get(
  "/by-year",
  authenticate,
  restrict("admin", "receptionist"),
  validateQuery(yearQuerySchema),
  getMonthlyPaymentSummaryByYear,
);

// Payments by date range
router.get(
  "/by-date",
  authenticate,
  restrict("admin", "receptionist"),
  validateQuery(dateRangeQuerySchema),
  getPaymentsByDateRange,
);

export default router;
