import { z } from "zod";

export const batchSchema = z
  .object({
    productId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID"),
    storeCode: z.string().trim().min(1, "Store code is required"),
    batchNo: z.string().trim().optional(),
    serialNo: z.string().trim().optional(),
    mfgDate: z.string().datetime().optional(),
    expiryDate: z.string().datetime().optional(),
    mrpPerUom: z.number().min(0, "MRP per UOM must be non-negative"),
    purchaseRate: z.number().min(0, "Purchase rate must be non-negative"),
    qty: z.number().min(0, "Quantity must be non-negative").default(0),
  })
  .refine(
    (data) =>
      !data.expiryDate ||
      !data.mfgDate ||
      new Date(data.expiryDate) > new Date(data.mfgDate),
    { message: "Expiry date must be after manufacturing date" },
  );

export const batchIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid batch ID"),
});

export const productIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID"),
});

export const batchSearchQuerySchema = z.object({
  productId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID")
    .optional(),
  storeCode: z.string().trim().optional(),
  batchNo: z.string().trim().optional(),
  serialNo: z.string().trim().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).default("1"),
  limit: z.string().regex(/^\d+$/).transform(Number).default("20"),
  sortBy: z.string().default("updatedAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
