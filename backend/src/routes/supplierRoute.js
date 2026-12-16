import express from "express";

import {
  createSupplier,
  getSupplier,
  updateSupplier,
  deleteSupplier,
  getAllSuppliers,
} from "../controllers/supplierController.js";
import { authenticate, authorize } from "../middleware/auth/authMiddleware.js";
import {
  supplierSchema,
  supplierIdParamSchema,
  supplierSearchQuerySchema,
} from "../middleware/validations/supplierValidation.js";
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

router.post("/add", validateBody(supplierSchema), createSupplier);
router.get("/", validateQuery(supplierSearchQuerySchema), getAllSuppliers);
router.put(
  "/:id",
  validateParams(supplierIdParamSchema),
  //   validateBody(supplierUpdateSchema),
  updateSupplier,
);
router.delete("/:id", validateParams(supplierIdParamSchema), deleteSupplier);
router.get("/:id", validateParams(supplierIdParamSchema), getSupplier);

export default router;
