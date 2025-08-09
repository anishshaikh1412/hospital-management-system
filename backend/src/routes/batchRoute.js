import express from "express";

import {
  createBatch,
  getBatch,
  updateBatch,
  deleteBatch,
  searchBatch,
} from "../controllers/batchController.js";
import { authorize, authenticate } from "../middleware/auth/authMiddleware.js";
import {
  batchSchema,
  batchIdParamSchema,
  batchSearchQuerySchema,
} from "../middleware/validations/batchValidation.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();

router.use(authenticate, authorize("admin", "pharmacist"));

// Batch Routes
router.post("/add", validateBody(batchSchema), createBatch);

router.put(
  "/:id",
  validateParams(batchIdParamSchema),
  validateBody(batchSchema.partial()),
  updateBatch,
);

router.delete("/:id", validateParams(batchIdParamSchema), deleteBatch);

router.get("/", validateQuery(batchSearchQuerySchema), searchBatch);

router.get("/:id", validateParams(batchIdParamSchema), getBatch);

export default router;
