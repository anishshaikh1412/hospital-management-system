import { Types } from "mongoose";
import { z } from "zod";

/**
 * Common validator for MongoDB ObjectId
 * @type {z.ZodString}
 */
const objectIdSchema = z.string().refine((val) => Types.ObjectId.isValid(val), {
  message: "Invalid MongoDB ObjectId",
});

/**
 * Common validator for email
 * @type {z.ZodString}
 */
const emailSchema = z
  .string()
  .email("Invalid email format")
  .max(255, "Email must be at most 255 characters")
  .transform((val) => val.trim().toLowerCase());

/**
 * Common validator for pagination
 * @type {z.ZodObject}
 */
const paginationSchema = z.object({
  page: z.coerce.number().min(1, "Page must be at least 1").default(1),
  limit: z.coerce
    .number()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .default(10),
});

/**
 * Common role enum
 * @type {z.ZodEnum}
 */
const roleEnum = z.enum(
  ["admin", "user", "doctor", "receptionist", "pharmacist", "labtechnician"],
  {
    message:
      "Role must be one of: admin, user, doctor, receptionist, pharmacist, labtechnician",
  },
);

/**
 * Common visit type enum
 * @type {z.ZodEnum}
 */
const visitTypeEnum = z.enum(
  ["Registration", "Renewal", "Checkup", "Follow-up", "Emergency"],
  {
    message:
      "Visit type must be one of: consultation, follow-up, emergency, checkup, renewal",
  },
);

/**
 * Schema for adding a user (req.body)
 * @type {z.ZodObject}
 */
export const addUserBodySchema = z
  .object({
    email: emailSchema,
    role: roleEnum,
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for user ID parameter (req.params)
 * @type {z.ZodObject}
 */
export const userIdParamSchema = z
  .object({
    id: objectIdSchema,
  })
  .strict({ message: "Unknown fields are not allowed" });

export const getAllUsersQuerySchema = z
  .object({
    ...paginationSchema.shape, // assumes page, limit validations are in here
    sortBy: z
      .enum(["createdAt", "email", "name", "role"], {
        message: "Sort by must be one of: createdAt, email, name, role",
      })
      .default("createdAt"),
    order: z
      .enum(["asc", "desc"], {
        message: "Order must be one of: asc, desc",
      })
      .default("asc"),
    search: z
      .string()
      .trim()
      .min(1, { message: "Search cannot be empty" })
      .optional(),
    role: roleEnum.optional(),
  })
  .strict({ message: "Unknown fields are not allowed" });

export const updateUserVerificationParamsSchema = z
  .object({
    id: objectIdSchema,
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for getUserStats (req.query, empty)
 * @type {z.ZodObject}
 */
export const getUserStatsQuerySchema = z
  .object({})
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for getFees (req.query, empty)
 * @type {z.ZodObject}
 */
export const getFeesQuerySchema = z
  .object({})
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for getFeeByVisitType (req.params)
 * @type {z.ZodObject}
 */
export const getFeeByVisitTypeParamsSchema = z
  .object({
    visitType: visitTypeEnum,
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for upserting fee configuration (req.body)
 * @type {z.ZodObject}
 */
export const upsertFeeBodySchema = z
  .object({
    visitType: visitTypeEnum,
    amount: z
      .number()
      .positive("Amount must be greater than 0")
      .refine((val) => Number(val.toFixed(2)) === val, {
        message: "Amount must have at most 2 decimal places",
      }),
  })
  .strict({ message: "Unknown fields are not allowed" });

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const isValidIsoDate = (value) => {
  if (!isoDateRegex.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

const isoDateSchema = z
  .string()
  .trim()
  .refine(isValidIsoDate, { message: "Date must be a valid YYYY-MM-DD value" });

const MAX_RANGE_DAYS = 366;

const baseGraphQueryShape = {
  year: z.coerce
    .number()
    .int("Year must be a whole number")
    .min(2000, "Year must be 2000 or later")
    .max(2100, "Year must be 2100 or earlier")
    .optional(),
  startDate: isoDateSchema.optional(),
  endDate: isoDateSchema.optional(),
};

const refineGraphDateRange = (data, ctx) => {
  const hasStart = Boolean(data.startDate);
  const hasEnd = Boolean(data.endDate);

  if (hasStart !== hasEnd) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [hasStart ? "endDate" : "startDate"],
      message: "Both startDate and endDate must be provided together",
    });
    return;
  }

  if (hasStart && hasEnd) {
    const start = new Date(`${data.startDate}T00:00:00.000Z`);
    const end = new Date(`${data.endDate}T00:00:00.000Z`);

    if (start > end) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["startDate"],
        message: "startDate cannot be after endDate",
      });
      return;
    }

    const diffDays = Math.floor((end - start) / (24 * 60 * 60 * 1000)) + 1;
    if (diffDays > MAX_RANGE_DAYS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: `Date range cannot exceed ${MAX_RANGE_DAYS} days`,
      });
    }
  }
};

/**
 * Schema for admin dashboard graph queries (year OR startDate+endDate)
 * @type {z.ZodEffects}
 */
export const adminGraphQuerySchema = z
  .object(baseGraphQueryShape)
  .strict({ message: "Unknown fields are not allowed" })
  .superRefine(refineGraphDateRange);

/**
 * Schema for admin inventory graph query (includes low-stock threshold)
 * @type {z.ZodEffects}
 */
export const adminInventoryGraphQuerySchema = z
  .object({
    ...baseGraphQueryShape,
    threshold: z.coerce
      .number()
      .int("Threshold must be a whole number")
      .min(0, "Threshold cannot be negative")
      .max(10000, "Threshold cannot exceed 10000")
      .default(10),
  })
  .strict({ message: "Unknown fields are not allowed" })
  .superRefine(refineGraphDateRange);
