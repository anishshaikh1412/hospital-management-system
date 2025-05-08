import express from "express";
import {
  getMyProfile,
  getFullProfile,
  updateProfile,
} from "../controllers/userController.js";

import { authenticate } from "../middleware/auth/authMiddleware.js";
import { validateBody } from "../middleware/validations/zodValidator.js";
import { updateUserProfileSchema } from "../middleware/validations/userSchemas.js";

const router = express.Router();

router.get("/me", authenticate, getMyProfile);
router.get("/me/full", authenticate, getFullProfile);
router.patch("/me", authenticate, validateBody(updateUserProfileSchema), updateProfile);

export default router;
