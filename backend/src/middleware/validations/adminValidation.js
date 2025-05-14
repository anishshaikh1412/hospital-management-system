import { Types } from "mongoose";
import { z } from "zod";

/**
 * Common validator for MongoDB ObjectId
 * @type {z.ZodString}
 */
const objectIdSchema = z
  .string()
  .refine((val) => Types.ObjectId.isValid(val), {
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
 * Common validator for regex-based search (name, email)
 * @type {z.ZodString}
 */
const searchStringSchema = z
  .string()
  .min(1, "Search term must not be empty")
  .max(100, "Search term must be at most 100 characters")
  .regex(/^[a-zA-Z0-9@.\-_ ]*$/, "Search term contains invalid characters")
  .optional();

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

/**
 * Schema for getAllUsers query parameters (req.query)
 * @type {z.ZodObject}
 */
export const getAllUsersQuerySchema = z
  .object({
    ...paginationSchema.shape,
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
    name: searchStringSchema,
    email: searchStringSchema,
    role: roleEnum.optional(),
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for updating user verification (req.params)
 * @type {z.ZodObject}
 */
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
