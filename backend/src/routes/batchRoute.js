import express from "express";

import {
  createBatch,
  getBatch,
  updateBatch,
  deleteBatch,
  getAllBatches,
  getAllBatchesOfProduct,
  getBatchMetrics,
  getLowStockBatches,
  getInventorySummary,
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

router.use(
  authenticate,
  authorize("admin", "pharmacist", "doctor", "labtechnician"),
);

// Batch Routes
router.post("/add", validateBody(batchSchema), createBatch);

router.put(
  "/:id",
  validateParams(batchIdParamSchema),
  // validateBody(batchSchema),
  updateBatch,
);

router.delete("/:id", validateParams(batchIdParamSchema), deleteBatch);

router.get("/", validateQuery(batchSearchQuerySchema), getAllBatches);

router.get(
  "/product/:id",
  validateParams(batchIdParamSchema),
  getAllBatchesOfProduct,
);

router.get("/metrics", getBatchMetrics);

router.get("/low-stock", getLowStockBatches);

router.get("/inventory-summary", getInventorySummary);

router.get("/:id", validateParams(batchIdParamSchema), getBatch);

export default router;
