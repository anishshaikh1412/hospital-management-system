import { z } from "zod";

const stringFieldSchema = (fieldName, maxLength = 100) =>
  z
    .string()
    .min(1, `${fieldName} must not be empty`)
    .max(maxLength, `${fieldName} must be at most ${maxLength} characters`)
    .transform((val) => val.trim());

const phoneNumberSchema = z
  .string()
  .regex(/^\d{10}$/, "Phone number must be exactly 10 digits")
  .transform((val) => val.trim());

export const getAllDoctorsQuerySchema = z
  .object({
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
      .default("10"),
    sortBy: z
      .enum(["createdAt", "name", "email"], {
        message: "SortBy must be one of: createdAt, name, email",
      })
      .optional()
      .default("createdAt"),
    order: z
      .enum(["asc", "desc"], { message: "Order must be asc or desc" })
      .optional()
      .default("asc"),
    name: stringFieldSchema("Name", 100).optional(),
    email: z
      .string()
      .email("Invalid email format")
      .max(255, "Email must be at most 255 characters")
      .transform((val) => val.trim().toLowerCase())
      .optional(),
    phoneNumber: phoneNumberSchema.optional(),
    specialization: stringFieldSchema("Specialization", 100).optional(),
    department: stringFieldSchema("Department", 100).optional(),
  })
  .strict({ message: "Unknown query parameters are not allowed" });

const scopeSchema = z
  .enum(["mine", "clinic"], {
    message: "Scope must be either 'mine' or 'clinic'",
  })
  .optional()
  .default("mine");

const isValidTimeZone = (tz) => {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

const timezoneSchema = z
  .string()
  .trim()
  .min(1, "Timezone must not be empty")
  .max(64, "Timezone is too long")
  .refine(isValidTimeZone, { message: "Invalid IANA timezone" })
  .optional()
  .default("UTC");

const isValidIsoDate = (val) => {
  const [year, month, day] = val.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() + 1 === month &&
    parsed.getUTCDate() === day
  );
};

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine(isValidIsoDate, {
    message: "Invalid calendar date",
  });

export const doctorOverviewQuerySchema = z
  .object({
    scope: scopeSchema,
    timezone: timezoneSchema,
  })
  .strict({ message: "Unknown query parameters are not allowed" });

export const doctorDailyStatsQuerySchema = z
  .object({
    scope: scopeSchema,
    timezone: timezoneSchema,
    weekStart: isoDateSchema.optional(),
  })
  .strict({ message: "Unknown query parameters are not allowed" });

export const doctorWeeklyStatsQuerySchema = z
  .object({
    scope: scopeSchema,
    timezone: timezoneSchema,
    endDate: isoDateSchema.optional(),
    weeks: z
      .string()
      .regex(/^\d+$/, "Weeks must be a positive integer")
      .transform((val) => parseInt(val, 10))
      .refine((val) => val >= 4 && val <= 24, {
        message: "Weeks must be between 4 and 24",
      })
      .optional()
      .default("12"),
  })
  .strict({ message: "Unknown query parameters are not allowed" });

export const doctorMonthlyStatsQuerySchema = z
  .object({
    scope: scopeSchema,
    timezone: timezoneSchema,
    year: z
      .string()
      .regex(/^\d{4}$/, "Year must be a 4-digit integer")
      .transform((val) => parseInt(val, 10))
      .refine((val) => val >= 2000 && val <= 2100, {
        message: "Year must be between 2000 and 2100",
      })
      .optional(),
  })
  .strict({ message: "Unknown query parameters are not allowed" });

export const doctorVisitTypesQuerySchema = z
  .object({
    scope: scopeSchema,
    timezone: timezoneSchema,
    period: z
      .enum(["week", "month", "year", "all"], {
        message: "Period must be one of: week, month, year, all",
      })
      .optional()
      .default("month"),
  })
  .strict({ message: "Unknown query parameters are not allowed" });
