import express from "express";

import {
  createPurchase,
  getPurchase,
  updatePurchase,
  deletePurchase,
  updatePurchaseStatus,
  searchPurchases,
} from "../controllers/purchaseController.js";
import { authenticate, authorize } from "../middleware/auth/authMiddleware.js";
import {
  purchaseSchema,
  purchaseIdParamSchema,
  purchaseSearchQuerySchema,
  purchaseStatusSchema,
} from "../middleware/validations/purchaseValidation.js";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();
router.use(authenticate, authorize("admin", "pharmacist"));

router.post("/add", validateBody(purchaseSchema), createPurchase);
router.put(
  "/:id",
  validateParams(purchaseIdParamSchema),
  // validateBody(purchaseSchema.partial()),
  updatePurchase,
);
router.delete("/:id", validateParams(purchaseIdParamSchema), deletePurchase);
router.patch(
  "/:id/status",
  validateParams(purchaseIdParamSchema),
  validateBody(purchaseStatusSchema),
  updatePurchaseStatus,
);
router.get("/", validateQuery(purchaseSearchQuerySchema), searchPurchases);
router.get("/:id", validateParams(purchaseIdParamSchema), getPurchase);

export default router;
