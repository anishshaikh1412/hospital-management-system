import express from "express";

import {
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct,
  getAllProducts,
} from "../controllers/productController.js";
import { authorize, authenticate } from "../middleware/auth/authMiddleware.js";
import {
  productSchema,
  productIdParamSchema,
  productSearchQuerySchema,
  productUpdateSchema,
} from "../middleware/validations/productValidation.js";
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

// Product Routes
router.post("/add", validateBody(productSchema), createProduct);
router.get("/", validateQuery(productSearchQuerySchema), getAllProducts);
router.put(
  "/:id",
  validateParams(productIdParamSchema),
  validateBody(productUpdateSchema),
  updateProduct,
);
router.delete("/:id", validateParams(productIdParamSchema), deleteProduct);
router.get("/:id", validateParams(productIdParamSchema), getProduct);

export default router;
