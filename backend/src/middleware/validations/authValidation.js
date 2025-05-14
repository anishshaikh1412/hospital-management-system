import { z } from "zod";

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
 * Common validator for password
 * @type {z.ZodString}
 */
const passwordSchema = z
  .string()
  .min(4, "Password must be at least 4 characters")
  .max(100, "Password must be at most 100 characters");

/**
 * Common validator for phone number
 * @type {z.ZodString}
 */
const phoneNumberSchema = z
  .string()
  .regex(/^\d{10}$/, "Phone number must be exactly 10 digits")
  .transform((val) => val.trim());

/**
 * Common validator for OTP
 * @type {z.ZodString}
 */
const otpSchema = z
  .string()
  .length(6, "OTP must be exactly 6 digits")
  .regex(/^\d{6}$/, "OTP must be numeric");

/**
 * Common role enum
 * @type {z.ZodEnum}
 */
const roleEnum = z.enum(
  ["admin", "doctor", "receptionist", "pharmacist", "labtechnician"],
  {
    message:
      "Role must be one of: admin, doctor, receptionist, pharmacist, labtechnician",
  },
);

/**
 * Common gender enum
 * @type {z.ZodEnum}
 */
const genderEnum = z.enum(["male", "female", "other"], {
  message: "Gender must be one of: male, female, other",
});

/**
 * Common string validator for name, specialization, department
 * @type {z.ZodString}
 */
const stringFieldSchema = (fieldName) =>
  z
    .string()
    .min(1, `${fieldName} is required`)
    .max(100, `${fieldName} must be at most 100 characters`)
    .transform((val) => val.trim());

/**
 * Schema for registration (req.body)
 * @type {z.ZodObject}
 */
export const registerSchema = z
  .object({
    name: stringFieldSchema("Name"),
    email: emailSchema,
    password: passwordSchema,
    role: roleEnum,
    phoneNumber: phoneNumberSchema,
    gender: genderEnum,
    specialization: stringFieldSchema("Specialization").optional(),
    department: stringFieldSchema("Department").optional(),
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for login (req.body)
 * @type {z.ZodObject}
 */
export const loginSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for email-only requests (req.body)
 * @type {z.ZodObject}
 */
export const emailOnlySchema = z
  .object({
    email: emailSchema,
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for OTP verification (req.body)
 * @type {z.ZodObject}
 */
export const otpVerificationSchema = z
  .object({
    email: emailSchema,
    otp: otpSchema,
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for reset password (req.body)
 * @type {z.ZodObject}
 */
export const resetPasswordSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for refresh token (req.cookies)
 * @type {z.ZodObject}
 */
export const refreshTokenSchema = z
  .object({
    refreshToken: z.string().min(1, "Refresh token is required"),
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for logout (req.cookies)
 * @type {z.ZodObject}
 */
export const logoutSchema = z
  .object({
    refreshToken: z.string().optional(),
    accessToken: z.string().optional(),
  })
  .strict({ message: "Unknown fields are not allowed" });
