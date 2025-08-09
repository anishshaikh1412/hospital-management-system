import { z } from "zod";

export const UOM = [
  "tablet",
  "capsule",
  "ml",
  "mg",
  "g",
  "l",
  "box",
  "piece",
  "bottle",
  "vial",
  "ampoule",
  "sachet",
  "strip",
  "kit",
  "unit",
];

export const ProductType = [
  "medicine",
  "consumable",
  "equipment",
  "implant",
  "reagent",
  "utility",
  "other",
];

export const productSchema = z
  .object({
    sku: z.string().trim().min(1, "SKU is required"),
    name: z.string().trim().min(1, "Name is required"),
    genericName: z.string().trim().optional(),
    productType: z.enum(ProductType, {
      errorMap: () => ({ message: "Invalid product type" }),
    }),
    uom: z.object({
      primary: z.enum(UOM, {
        errorMap: () => ({ message: "Invalid primary UOM" }),
      }),
      dispense: z
        .enum(UOM, { errorMap: () => ({ message: "Invalid dispense UOM" }) })
        .optional(),
      multiplier: z
        .number()
        .min(0, "Multiplier must be non-negative")
        .optional(),
    }),
    codes: z
      .object({
        HSN: z.string().trim().optional(),
        GTIN: z.array(z.string().trim()).optional(),
        UDI: z.string().trim().optional(),
        custom: z
          .array(
            z.object({ system: z.string().trim(), code: z.string().trim() }),
          )
          .optional(),
      })
      .optional(),
    gstPct: z
      .number()
      .min(0)
      .max(100, "GST percentage must be between 0 and 100")
      .optional(),
    brand: z.string().trim().optional(),
    manufacturer: z.string().trim().optional(),
    drug: z
      .object({
        form: z.string().trim().optional(),
        strength: z.string().trim().optional(),
        rxOnly: z.boolean().default(false),
        schedule: z.string().trim().optional(),
        refrigeration: z.boolean().default(false),
      })
      .optional(),
    minLevel: z
      .number()
      .min(0, "Minimum level must be non-negative")
      .default(0),
    isActive: z.boolean().default(true),
  })
  .strict();

export const productIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID"),
});

export const productSearchQuerySchema = z
  .object({
    search: z.string().trim().optional(),
    productType: z.enum(ProductType).optional(),
    isActive: z
      .enum(["true", "false"])
      .transform((val) => val === "true")
      .optional(),
    page: z.string().regex(/^\d+$/).transform(Number).default("1"),
    limit: z.string().regex(/^\d+$/).transform(Number).default("10"),
  })
  .strict();
