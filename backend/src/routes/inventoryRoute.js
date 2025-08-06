import express from "express";

import {
  addInventoryItem,
  getInventoryItem,
  getAllInventory,
  updateInventoryItem,
  deleteInventoryItem,
  getLowStockItems,
  getInventoryStats,
} from "../controllers/inventoryController.js";
import { authenticate, authorize } from "../middleware/auth/authMiddleware.js";
import {
  inventoryIdParamSchema,
  updateInventorySchema,
  addInventorySchema,
} from "../middleware/validations/inventoryValidation.js";
import {
  validateBody,
  validateParams,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();

router.get(
  "/",
  authenticate,
  authorize("admin", "receptionist", "doctor", "pharmacist"),
  getAllInventory,
);
router.get(
  "/low-stock",
  authenticate,
  authorize("admin", "receptionist", "doctor", "pharmacist"),
  getLowStockItems,
);
router.get(
  "/stats",
  authenticate,
  authorize("admin", "receptionist", "doctor", "pharmacist"),
  getInventoryStats,
);
router.get(
  "/:id",
  authenticate,
  authorize("admin", "receptionist", "doctor", "pharmacist"),
  validateParams(inventoryIdParamSchema),
  getInventoryItem,
);
router.post(
  "/add",
  authenticate,
  authorize("admin", "receptionist", "doctor", "pharmacist"),
  validateBody(addInventorySchema),
  addInventoryItem,
);
router.patch(
  "/:id",
  authenticate,
  authorize("admin", "receptionist", "doctor", "pharmacist"),
  validateParams(inventoryIdParamSchema),
  validateBody(updateInventorySchema),
  updateInventoryItem,
);
router.delete(
  "/:id",
  authenticate,
  authorize("admin", "receptionist", "doctor", "pharmacist"),
  validateParams(inventoryIdParamSchema),
  deleteInventoryItem,
);

export default router;
