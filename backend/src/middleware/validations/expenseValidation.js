import { Types } from "mongoose";
import { z } from "zod";

// Custom validator for MongoDB ObjectId
const objectIdSchema = z
  .string()
  .refine((val) => Types.ObjectId.isValid(val), {
    message: "Invalid MongoDB ObjectId",
  });

// Common date string validator
const dateStringSchema = z
  .string()
  .refine((val) => !isNaN(new Date(val).getTime()), {
    message: "Invalid date format",
  });

// Schema for getExpenseByDate query parameters
export const getExpenseByDateQuerySchema = z
  .object({
    date: dateStringSchema.optional(),
    startDate: dateStringSchema.optional(),
    endDate: dateStringSchema.optional(),
    page: z.coerce.number().min(1, "Page must be at least 1").default(1),
    limit: z.coerce
      .number()
      .min(1, "Limit must be at least 1")
      .max(100, "Limit cannot exceed 100")
      .default(20),
  })
  .refine(
    (data) =>
      data.date
        ? !data.startDate && !data.endDate
        : data.startDate && data.endDate,
    {
      message: "Provide either a date or both startDate and endDate",
      path: ["date", "startDate", "endDate"],
    },
  )
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.startDate) <= new Date(data.endDate);
      }
      return true;
    },
    {
      message: "startDate cannot be after endDate",
      path: ["startDate", "endDate"],
    },
  );

// Schema for getExpenseById parameters
export const getExpenseByIdParamsSchema = z.object({
  id: objectIdSchema,
});

// Schema for updateExpense parameters and body
export const updateExpenseParamsSchema = z.object({
  id: objectIdSchema,
});

export const updateExpenseBodySchema = z
  .object({
    stock: z.number().positive("Stock must be positive").optional(),
    pricePerUnit: z
      .number()
      .positive("Price per unit must be positive")
      .optional(),
    type: z.string().min(1, "Type cannot be empty").optional(),
    purchaseDate: dateStringSchema.optional(),
    totalCost: z.number().positive("Total cost must be positive").optional(),
    // Add other fields as needed based on InventorySchema
  })
  .refine(
    (data) => {
      if (data.stock && data.pricePerUnit && data.totalCost) {
        return data.totalCost === data.stock * data.pricePerUnit;
      }
      return true;
    },
    {
      message: "totalCost must equal stock * pricePerUnit if all are provided",
      path: ["totalCost"],
    },
  );

// Schema for deleteExpense parameters
export const deleteExpenseParamsSchema = z.object({
  id: objectIdSchema,
});

// Schema for getExpenseStats (no parameters, included for consistency)
export const getExpenseStatsQuerySchema = z.object({});
