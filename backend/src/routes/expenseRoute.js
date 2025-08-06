import express from "express";

import {
  getExpenseByDate,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseStats,
} from "../controllers/expenseController.js";
import { authenticate, authorize } from "../middleware/auth/authMiddleware.js";
import {
  getExpenseByDateQuerySchema,
  getExpenseByIdParamsSchema,
  updateExpenseParamsSchema,
  updateExpenseBodySchema,
  deleteExpenseParamsSchema,
  getExpenseStatsQuerySchema,
} from "../middleware/validations/expenseValidation.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();

router.get(
  "/date",
  authenticate,
  authorize("admin", "pharmacist"),
  validateQuery(getExpenseByDateQuerySchema),
  getExpenseByDate,
);
router.get(
  "/stats",
  authenticate,
  authorize("admin", "pharmacist"),
  validateQuery(getExpenseStatsQuerySchema),
  getExpenseStats,
);
router.get(
  "/:id",
  authenticate,
  authorize("admin", "pharmacist"),
  validateParams(getExpenseByIdParamsSchema),
  getExpenseById,
);
router.put(
  "/:id",
  authenticate,
  authorize("admin", "pharmacist"),
  validateParams(updateExpenseParamsSchema),
  validateBody(updateExpenseBodySchema),
  updateExpense,
);
router.delete(
  "/:id",
  authenticate,
  authorize("admin", "pharmacist"),
  validateParams(deleteExpenseParamsSchema),
  deleteExpense,
);

export default router;
