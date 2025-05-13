import express from "express";

import {
  getExpensesByDate,
  getExpensesByDateRange,
  getExpenseById,
  updateExpense,
  deleteExpense,
  getExpenseStats,
} from "../controllers/expenseController.js";
import { authenticate, restrict } from "../middleware/auth/authMiddleware.js";

const router = express.Router();

router.get(
  "/by-date",
  authenticate,
  restrict("admin", "pharmacist"),
  getExpensesByDate,
);
router.get(
  "/range",
  authenticate,
  restrict("admin", "pharmacist"),
  getExpensesByDateRange,
);
router.get(
  "/stats",
  authenticate,
  restrict("admin", "pharmacist"),
  getExpenseStats,
);
router.get(
  "/:id",
  authenticate,
  restrict("admin", "pharmacist"),
  getExpenseById,
);
router.put(
  "/:id",
  authenticate,
  restrict("admin", "pharmacist"),
  updateExpense,
);
router.delete(
  "/:id",
  authenticate,
  restrict("admin", "pharmacist"),
  deleteExpense,
);

export default router;
