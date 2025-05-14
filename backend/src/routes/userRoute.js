import express from "express";

import {
  getMyProfile,
  getFullProfile,
  updateProfile,
} from "../controllers/userController.js";
import { authenticate } from "../middleware/auth/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimit/rateLimiter.js";
import {
  updateUserProfileSchema,
  userIdSchema,
} from "../middleware/validations/userValidation.js";
import {
  validateBody,
  validateMulti,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();
router.use(authLimiter);

router.get(
  "/profile",
  authenticate,
  validateMulti({ userId: userIdSchema }, { errorMessage: "Invalid user ID" }),
  getMyProfile,
);

router.get(
  "/profile/full",
  authenticate,
  validateMulti(
    { userId: userIdSchema },
    { errorMessage: "InvalidRated user ID" },
  ),
  getFullProfile,
);

router.patch(
  "/profile",
  authenticate,
  validateMulti({ userId: userIdSchema }, { errorMessage: "Invalid user ID" }),
  validateBody(updateUserProfileSchema, {
    errorMessage: "Invalid profile update data",
  }),
  updateProfile,
);

export default router;
