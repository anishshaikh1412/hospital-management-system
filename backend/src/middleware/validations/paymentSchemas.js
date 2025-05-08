import { z } from "zod";

// /payments?id=...
export const paymentIdParamSchema = z.object({
  id: z.string().length(24, "Invalid payment ID"),
});

// /payments/by-date?startDate=DD-MM-YYYY&endDate=DD-MM-YYYY
export const dateRangeQuerySchema = z.object({
  startDate: z.string().regex(/^\d{2}-\d{2}-\d{4}$/, "Invalid startDate format"),
  endDate: z.string().regex(/^\d{2}-\d{2}-\d{4}$/, "Invalid endDate format"),
});

// /payments/by-year?year=2024
export const yearQuerySchema = z.object({
  year: z.string().length(4, "Year must be 4 digits"),
});

// /payments?patientId=...&visitId=...&method=...&sortBy=...&order=...
export const paymentQuerySchema = z.object({
  patientId: z.string().length(24, "Invalid patient ID").optional(),
  visitId: z.string().length(24, "Invalid visit ID").optional(),
  method: z.string().optional(),
  sortBy: z.string().optional(),
  order: z.enum(["asc", "desc"]).optional(),
  page: z.string().regex(/^\d+$/).optional(),
  limit: z.string().regex(/^\d+$/).optional(),
});
