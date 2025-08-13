import { z } from "zod";

const purchaseItemSchema = z.object({
  productId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID"),
  batchId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid batch ID")
    .optional(),
  storeCode: z.string().trim().min(1, "Store code is required"),
  qty: z.number().min(1, "Quantity must be at least 1"),
  purchaseRate: z.number().min(0, "Purchase rate must be non-negative"),
});

export const purchaseSchema = z
  .object({
    invoiceNo: z.string().trim().min(1, "Invoice number is required"),
    invoiceDate: z.string().datetime(),
    invoiceUrl: z.string().trim().optional(),
    supplierId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid supplier ID")
      .optional(),
    items: z.array(purchaseItemSchema).min(1, "At least one item is required"),
    discount: z.number().min(0, "Discount must be non-negative").default(0),
    status: z.enum(["draft", "posted", "cancelled"]).default("draft"),
  })
  .refine(
    (data) => {
      const subtotal = data.items.reduce(
        (acc, item) => acc + item.qty * item.purchaseRate,
        0,
      );
      return subtotal >= data.discount;
    },
    { message: "Discount cannot exceed subtotal" },
  );

export const purchaseIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid purchase ID"),
});

export const purchaseStatusSchema = z.object({
  status: z.enum(["draft", "posted", "cancelled"]),
});

export const purchaseSearchQuerySchema = z.object({
  storeCode: z.string().trim().optional(),
  status: z.enum(["draft", "posted", "cancelled"]).optional(),
  page: z.string().regex(/^\d+$/).transform(Number).default("1"),
  limit: z.string().regex(/^\d+$/).transform(Number).default("20"),
  sortBy: z.string().default("updatedAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
