import { z } from "zod";

export const supplierSchema = z.object({
  name: z.string().trim().min(2).max(100),
  contact: z
    .object({
      email: z.string().email().optional(),
      phoneNumber: z
        .string()
        .regex(/^\+?[1-9]\d{1,14}$/)
        .optional(),
      address: z
        .object({
          street: z.string().trim().optional(),
          city: z.string().trim().optional(),
          state: z.string().trim().optional(),
          country: z.string().trim().optional(),
          postalCode: z.string().trim().optional(),
        })
        .optional(),
    })
    .optional(),
  gstin: z
    .string()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/)
    .optional(),
  isActive: z.boolean().default(true),
});

export const supplierIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid supplier ID"),
});

export const supplierSearchQuerySchema = z.object({
  search: z.string().trim().optional(),
  isActive: z.enum(["true", "false"]).optional(),
  page: z.string().regex(/^\d+$/).default("1"),
  limit: z.string().regex(/^\d+$/).default("10"),
  sortBy: z.enum(["name", "createdAt", "updatedAt"]).default("updatedAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
