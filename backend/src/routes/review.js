import express from "express";
import {
  getAllReviews,
  createReview,
  getDoctorReviews,
} from "../controllers/reviewController.js";
import { authenticate, restrict } from "../middleware/auth/authMiddleware.js";

const router = express.Router({ mergeParams: true }); // mergeParams is used for accessing doctorsId from parameters from parent route

router.get("/", getAllReviews);
router.post("/create", authenticate, restrict(["patient"]), createReview);
router.get("/:doctorId", authenticate, restrict(["patient", "doctor"]), getDoctorReviews);

export default router;
