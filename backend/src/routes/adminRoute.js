import express from "express";

import {
  addUser,
  updateUser,
  deleteUser,
  getAllUsers,
  getUser,
  updateUserVerification,
  getUserStats,
  getFees,
  getFeeByVisitType,
  upsertFee,
} from "../controllers/adminController.js";
import {
  getExpensesGraph,
  getInventoryGraph,
  getPatientsGraph,
  getPaymentsGraph,
} from "../controllers/adminGraphController.js";
import { authenticate, authorize } from "../middleware/auth/authMiddleware.js";
import {
  addUserBodySchema,
  userIdParamSchema,
  getAllUsersQuerySchema,
  updateUserVerificationParamsSchema,
  getUserStatsQuerySchema,
  getFeesQuerySchema,
  getFeeByVisitTypeParamsSchema,
  upsertFeeBodySchema,
  adminGraphQuerySchema,
  adminInventoryGraphQuerySchema,
} from "../middleware/validations/adminValidation.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();

router.use(authenticate, authorize("admin"));

// Add user
router.post(
  "/addUser",
  validateBody(addUserBodySchema, { errorMessage: "Invalid user data" }),
  addUser,
);

// Update user
router.put(
  "/user/:id",
  validateParams(userIdParamSchema, { errorMessage: "Invalid user ID" }),
  updateUser,
);

// Delete user
router.delete(
  "/user/:id",
  validateParams(userIdParamSchema, { errorMessage: "Invalid user ID" }),
  deleteUser,
);

// Get user by ID
router.get(
  "/user/:id",
  validateParams(userIdParamSchema, { errorMessage: "Invalid user ID" }),
  getUser,
);

// Get all users
router.get(
  "/users",
  validateQuery(getAllUsersQuerySchema, {
    errorMessage: "Invalid query parameters",
  }),
  getAllUsers,
);

// Update user verification
router.patch(
  "/user/:id/verify",
  validateParams(updateUserVerificationParamsSchema, {
    errorMessage: "Invalid user ID",
  }),
  updateUserVerification,
);

// Get user stats
router.get(
  "/users/stats",
  validateQuery(getUserStatsQuerySchema, { optional: true }),
  getUserStats,
);

// Get all fees
router.get(
  "/fees",
  validateQuery(getFeesQuerySchema, { optional: true }),
  getFees,
);

// Get fee by visit type
router.get(
  "/fees/:visitType",
  validateParams(getFeeByVisitTypeParamsSchema, {
    errorMessage: "Invalid visit type",
  }),
  getFeeByVisitType,
);

// Upsert fee configuration
router.put(
  "/fees",
  validateBody(upsertFeeBodySchema, {
    errorMessage: "Invalid fee configuration",
  }),
  upsertFee,
);

// Dashboard graphs
router.get(
  "/graphs/payments",
  validateQuery(adminGraphQuerySchema, {
    errorMessage: "Invalid graph query parameters",
  }),
  getPaymentsGraph,
);

router.get(
  "/graphs/expenses",
  validateQuery(adminGraphQuerySchema, {
    errorMessage: "Invalid graph query parameters",
  }),
  getExpensesGraph,
);

router.get(
  "/graphs/patients",
  validateQuery(adminGraphQuerySchema, {
    errorMessage: "Invalid graph query parameters",
  }),
  getPatientsGraph,
);

router.get(
  "/graphs/inventory",
  validateQuery(adminInventoryGraphQuerySchema, {
    errorMessage: "Invalid inventory graph query parameters",
  }),
  getInventoryGraph,
);

export default router;
