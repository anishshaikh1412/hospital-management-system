import { Types } from "mongoose";
import { z } from "zod";

const objectIdSchema = z
  .string()
  .refine((val) => Types.ObjectId.isValid(val), {
    message: "Invalid MongoDB ObjectId",
  });

const dateSchema = z
  .string()
  .regex(/^\d{2}-\d{2}-\d{4}$/, "Date must be in DD-MM-YYYY format")
  .refine(
    (val) => {
      const [day, month, year] = val.split("-").map(Number);
      const date = new Date(year, month - 1, day);
      return (
        date.getDate() === day &&
        date.getMonth() === month - 1 &&
        date.getFullYear() === year
      );
    },
    { message: "Invalid date" },
  );

export const paymentIdParamSchema = z
  .object({
    id: objectIdSchema,
  })
  .strict({ message: "Unknown parameters are not allowed" });

export const dateRangeQuerySchema = z
  .object({
    startDate: dateSchema,
    endDate: dateSchema,
  })
  .refine(
    (data) => {
      const [startDay, startMonth, startYear] = data.startDate
        .split("-")
        .map(Number);
      const [endDay, endMonth, endYear] = data.endDate.split("-").map(Number);
      const start = new Date(startYear, startMonth - 1, startDay);
      const end = new Date(endYear, endMonth - 1, endDay);
      return end >= start;
    },
    { message: "endDate must be on or after startDate" },
  )
  .strict({ message: "Unknown query parameters are not allowed" });

export const yearQuerySchema = z
  .object({
    year: z
      .string()
      .regex(/^\d{4}$/, "Year must be a 4-digit number")
      .transform((val) => parseInt(val, 10))
      .refine((val) => val >= 1900 && val <= new Date().getFullYear(), {
        message: "Year must be between 1900 and current year",
      }),
  })
  .strict({ message: "Unknown query parameters are not allowed" });

export const paymentQuerySchema = z
  .object({
    patientId: objectIdSchema.optional(),
    visitId: objectIdSchema.optional(),
    method: z
      .enum(["Cash", "Card", "UPI", "Insurance", "Check"], {
        message: "Method must be one of: Cash, Card, UPI, Insurance, Check",
      })
      .transform((val) => val.trim())
      .optional(),
    sortBy: z
      .enum(["paidAt", "amount", "method"], {
        message: "SortBy must be one of: paidAt, amount, method",
      })
      .optional()
      .default("paidAt"),
    order: z
      .enum(["asc", "desc"], { message: "Order must be asc or desc" })
      .optional()
      .default("desc"),
    page: z
      .string()
      .regex(/^\d+$/, "Page must be a positive integer")
      .transform((val) => parseInt(val, 10))
      .refine((val) => val >= 1, { message: "Page must be at least 1" })
      .optional()
      .default("1"),
    limit: z
      .string()
      .regex(/^\d+$/, "Limit must be a positive integer")
      .transform((val) => parseInt(val, 10))
      .refine((val) => val >= 1 && val <= 100, {
        message: "Limit must be between 1 and 100",
      })
      .optional()
      .default("20"),
  })
  .strict({ message: "Unknown query parameters are not allowed" });
