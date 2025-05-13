import express from "express";

import { getAllDoctors } from "../controllers/doctorController.js";
import { authenticate, restrict } from "../middleware/auth/authMiddleware.js";
import { doctorLimiter } from "../middleware/rateLimit/rateLimiter.js";

const router = express.Router();

router.use(doctorLimiter);

router.get(
  "/",
  authenticate,
  restrict("admin", "receptionist", "doctor", "labtechnician", "pharmacist"),
  getAllDoctors,
);

export default router;
