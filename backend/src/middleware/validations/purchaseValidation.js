import { z } from "zod";

const purchaseItemSchema = z
  .object({
    productId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID"),
    storeCode: z.string().trim().min(1, "Store code is required"),
    batchNo: z.string().trim().optional(),
    serialNo: z.string().trim().optional(),
    mfgDate: z.string().datetime({ offset: true }).optional(),
    expiryDate: z.string().datetime({ offset: true }).optional(),
    qty: z.number().min(1, "Quantity must be at least 1"),
    purchaseRate: z.number().min(0, "Purchase rate must be non-negative"),
    mrpPerUom: z.number().min(0, "MRP per UOM must be non-negative"),
    lineTotal: z.number().min(0, "Line total must be non-negative"),
  })
  .strict();

export const purchaseSchema = z
  .object({
    invoiceNo: z.string().trim().min(1, "Invoice number is required"),
    invoiceDate: z.string().datetime({ offset: true }),
    invoiceUrl: z.string().trim().optional(),
    supplierName: z.string().trim().optional(),
    items: z.array(purchaseItemSchema).min(1, "At least one item is required"),
    subtotal: z.number().min(0, "Subtotal must be non-negative"),
    discount: z.number().min(0, "Discount must be non-negative"),
    grandTotal: z.number().min(0, "Grand total must be non-negative"),
    status: z.enum(["draft", "posted", "cancelled"]).default("draft"),
  })
  .strict();

export const purchaseIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid purchase ID"),
});

export const purchaseSearchQuerySchema = z
  .object({
    storeCode: z.string().trim().optional(),
    status: z.enum(["draft", "posted", "cancelled"]).optional(),
    page: z.string().regex(/^\d+$/).transform(Number).default("1"),
    limit: z.string().regex(/^\d+$/).transform(Number).default("10"),
  })
  .strict();

export const purchaseStatusSchema = z
  .object({
    status: z.enum(["posted", "cancelled"], {
      errorMap: () => ({ message: "Invalid status" }),
    }),
  })
  .strict();
