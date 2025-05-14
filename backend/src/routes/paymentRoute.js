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
} from "../middleware/validations/paymentValidation.js";
import {
  validateParams,
  validateQuery,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  restrict(["admin", "receptionist"]),
  validateQuery(paymentQuerySchema),
  getAllPayments,
);

router.get(
  "/:id",
  authenticate,
  restrict(["admin", "receptionist"]),
  validateParams(paymentIdParamSchema),
  getPaymentById,
);

router.get(
  "/summary/year",
  authenticate,
  restrict(["admin", "receptionist"]),
  validateQuery(yearQuerySchema),
  getMonthlyPaymentSummaryByYear,
);

router.get(
  "/by-date",
  authenticate,
  restrict(["admin", "receptionist"]),
  validateQuery(dateRangeQuerySchema),
  getPaymentsByDateRange,
);

export default router;
