import { z } from "zod";

export const addInventorySchema = z.object({
  name: z.string().min(1, "Item name is required"),
  type: z.enum(["medicine", "equipment", "utility", "consumable", "other"]),
  brand: z.string().optional(),
  stock: z.number().int().min(0, "Stock must be 0 or more"),
  unit: z
    .enum(["tablet", "capsule", "ml", "mg", "box", "piece", "bottle", "syrup"])
    .optional(),
  expiryDate: z.string().optional(),
  pricePerUnit: z.number().min(0, "Price must be 0 or more"),
  MRPPerUnit: z.number().min(0, "MRP must be 0 or more"),
  supplier: z.string().optional(),
  purchaseDate: z.string().optional(),
});

export const updateInventorySchema = z.object({
  name: z.string().optional(),
  type: z
    .enum(["medicine", "equipment", "utility", "consumable", "other"])
    .optional(),
  brand: z.string().optional(),
  stock: z.number().int().min(0, "Stock must be 0 or more").optional(),
  unit: z
    .enum(["tablet", "capsule", "ml", "mg", "box", "piece", "bottle", "syrup"])
    .optional(),
  expiryDate: z.string().optional(),
  pricePerUnit: z.number().min(0, "Price must be 0 or more").optional(),
  MRPPerUnit: z.number().min(0, "MRP must be 0 or more").optional(),
  supplier: z.string().optional(),
  purchaseDate: z.string().optional(),
});

export const inventoryIdParamSchema = z.object({
  id: z.string().length(24, "Invalid inventory ID"),
});
