import { z } from "zod";

export const UOM = [
  "tablet",
  "capsule",
  "ml",
  "g",
  "box",
  "piece",
  "unit",
  "bottle",
];
export const ProductType = ["medicine", "consumable", "equipment"];

// Base product validation schema
const baseProductSchema = z.object({
  sku: z.string().trim().min(1, "SKU is required"),
  name: z.string().trim().min(1, "Name is required"),
  productType: z.enum(ProductType, {
    errorMap: () => ({ message: "Invalid product type" }),
  }),
  uom: z.enum(UOM, {
    errorMap: () => ({ message: "Invalid UOM" }),
  }),
  gstPct: z
    .number()
    .min(0)
    .max(100, "GST percentage must be between 0 and 100")
    .optional(),
  brand: z.string().trim().optional(),
  manufacturer: z.string().trim().optional(),
  minLevel: z.number().min(0, "Minimum level must be non-negative").default(0),
  isActive: z.boolean().default(true),
});

// Medicine-specific validation schema
const medicineSchema = baseProductSchema.extend({
  genericName: z.string().trim().optional(),
  form: z.string().trim().optional(),
  strength: z.string().trim().optional(),
  rxOnly: z.boolean().default(false),
  schedule: z.string().trim().optional(),
  refrigeration: z.boolean().default(false),
});

// Discriminator-based validation
export const productSchema = z.discriminatedUnion("productType", [
  baseProductSchema.extend({ productType: z.literal("consumable") }),
  baseProductSchema.extend({ productType: z.literal("equipment") }),
  medicineSchema.extend({ productType: z.literal("medicine") }),
]);

// Validation for partial updates (allow optional fields)
export const productUpdateSchema = z.object({
  sku: z.string().trim().optional(),
  name: z.string().trim().optional(),
  uom: z.enum(UOM).optional(),
  gstPct: z.number().min(0).max(100).optional(),
  brand: z.string().optional(),
  manufacturer: z.string().optional(),
  minLevel: z.number().min(0).optional(),
  isActive: z.boolean().optional(),
  genericName: z.string().optional(),
  form: z.string().optional(),
  strength: z.string().optional(),
  rxOnly: z.boolean().optional(),
  schedule: z.string().optional(),
  refrigeration: z.boolean().optional(),
});

// ID parameter validation
export const productIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID"),
});

// Search query validation
export const productSearchQuerySchema = z.object({
  search: z.string().trim().optional(),
  productType: z.enum(ProductType).optional(),
  isActive: z
    .enum(["true", "false"])
    .transform((val) => val === "true")
    .optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  page: z.string().trim().optional(),
  limit: z.string().trim().optional(),
});
