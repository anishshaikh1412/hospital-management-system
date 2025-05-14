import express from "express";

import { getAllDoctors } from "../controllers/doctorController.js";
import { authenticate, restrict } from "../middleware/auth/authMiddleware.js";
import { getAllDoctorsQuerySchema } from "../middleware/validations/doctorValidation.js";
import { validateQuery } from "../middleware/validations/zodValidator.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  restrict("admin", "receptionist"),
  validateQuery(getAllDoctorsQuerySchema, {
    optional: true,
    errorMessage: "Invalid query parameters",
  }),
  getAllDoctors,
);

export default router;
