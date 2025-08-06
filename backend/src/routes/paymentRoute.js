import express from "express";

import {
  getAllPayments,
  getPaymentById,
  getPaymentsByDateRange,
  getMonthlyPaymentSummaryByYear,
} from "../controllers/paymentController.js";
import { authenticate, authorize } from "../middleware/auth/authMiddleware.js";
import {
  paymentIdParamSchema,
  dateRangeQuerySchema,
  yearQuerySchema,
  paymentQuerySchema,
} from "../middleware/validations/paymentValidation.js";
import {
  validateParams,
  validateQuery,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  authorize("admin", "receptionist"),
  validateQuery(paymentQuerySchema),
  getAllPayments,
);

router.get(
  "/by-year",
  authenticate,
  authorize("admin", "receptionist"),
  validateQuery(yearQuerySchema),
  getMonthlyPaymentSummaryByYear,
);

router.get(
  "/by-date",
  authenticate,
  authorize("admin", "receptionist"),
  validateQuery(dateRangeQuerySchema),
  getPaymentsByDateRange,
);

router.get(
  "/:id",
  authenticate,
  authorize("admin", "receptionist"),
  validateParams(paymentIdParamSchema),
  getPaymentById,
);
export default router;
