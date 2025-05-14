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
import { authenticate, restrict } from "../middleware/auth/authMiddleware.js";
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
  restrict("admin", "receptionist", "doctor", "pharmacist"),
  getAllInventory,
);
router.get(
  "/low-stock",
  authenticate,
  restrict("admin", "receptionist", "doctor", "pharmacist"),
  getLowStockItems,
);
router.get(
  "/stats",
  authenticate,
  restrict("admin", "receptionist", "doctor", "pharmacist"),
  getInventoryStats,
);
router.get(
  "/:id",
  authenticate,
  restrict("admin", "receptionist", "doctor", "pharmacist"),
  validateParams(inventoryIdParamSchema),
  getInventoryItem,
);
router.post(
  "/add",
  authenticate,
  restrict("admin", "receptionist", "doctor", "pharmacist"),
  validateBody(addInventorySchema),
  addInventoryItem,
);
router.patch(
  "/:id",
  authenticate,
  restrict("admin", "receptionist", "doctor", "pharmacist"),
  validateParams(inventoryIdParamSchema),
  validateBody(updateInventorySchema),
  updateInventoryItem,
);
router.delete(
  "/:id",
  authenticate,
  restrict("admin", "receptionist", "doctor", "pharmacist"),
  validateParams(inventoryIdParamSchema),
  deleteInventoryItem,
);

export default router;
