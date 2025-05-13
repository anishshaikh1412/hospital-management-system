import express from "express";

import {
  addUser,
  deleteUser,
  getAllUsers,
  getUser,
  updateUserVerification,
  getUserStats,
  getFees,
  getFeeByVisitType,
  upsertFee,
} from "../controllers/adminController.js";
import { authenticate, restrict } from "../middleware/auth/authMiddleware.js";
import {
  addUserSchema,
  userIdParamSchema,
  upsertFeeSchema,
} from "../middleware/validations/adminSchemas.js";
import {
  validateBody,
  validateParams,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();

router.post(
  "/addUser",
  authenticate,
  restrict("admin"),
  validateBody(addUserSchema),
  addUser,
);

router.delete(
  "/user/:id",
  authenticate,
  restrict("admin"),
  validateParams(userIdParamSchema),
  deleteUser,
);
router.get(
  "/user/:id",
  authenticate,
  restrict("admin"),
  validateParams(userIdParamSchema),
  getUser,
);

router.get("/users", authenticate, restrict("admin"), getAllUsers);

router.patch(
  "/user/:id/verify",
  authenticate,
  restrict("admin"),
  validateParams(userIdParamSchema),
  updateUserVerification,
);

router.get("/users/stats", authenticate, restrict("admin"), getUserStats);

router.get("/fees", authenticate, restrict("admin"), getFees);
router.get(
  "/fees/:visitType",
  authenticate,
  restrict("admin"),
  getFeeByVisitType,
);

router.put(
  "/fees",
  authenticate,
  restrict("admin"),
  validateBody(upsertFeeSchema),
  upsertFee,
);

export default router;
