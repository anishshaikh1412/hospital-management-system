import { z } from "zod";

const emailSchema = z
  .string()
  .email("Invalid email format")
  .max(255, "Email must be at most 255 characters")
  .transform((val) => val.trim().toLowerCase());

const passwordSchema = z
  .string()
  .min(4, "Password must be at least 4 characters")
  .max(100, "Password must be at most 100 characters");

const phoneNumberSchema = z
  .string()
  .regex(/^\d{10}$/, "Phone number must be exactly 10 digits")
  .transform((val) => val.trim());

const otpSchema = z
  .string()
  .length(6, "OTP must be exactly 6 digits")
  .regex(/^\d{6}$/, "OTP must be numeric");

const roleEnum = z.enum(
  ["admin", "doctor", "receptionist", "pharmacist", "labtechnician"],
  {
    message:
      "Role must be one of: admin, doctor, receptionist, pharmacist, labtechnician",
  },
);

const genderEnum = z.enum(["male", "female", "other"], {
  message: "Gender must be one of: male, female, other",
});

const stringFieldSchema = (fieldName) =>
  z
    .string()
    .min(1, `${fieldName} is required`)
    .max(100, `${fieldName} must be at most 100 characters`)
    .transform((val) => val.trim());

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const dobSchema = z
  .string()
  .trim()
  .refine((val) => {
    if (!isoDateRegex.test(val)) return false;
    const [year, month, day] = val.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    if (
      parsed.getUTCFullYear() !== year ||
      parsed.getUTCMonth() !== month - 1 ||
      parsed.getUTCDate() !== day
    ) {
      return false;
    }
    return parsed <= new Date();
  }, "Date of birth must be a valid past YYYY-MM-DD date");

export const registerSchema = z.object({
  name: stringFieldSchema("Name"),
  email: emailSchema,
  password: passwordSchema,
  role: roleEnum,
  phoneNumber: phoneNumberSchema,
  gender: genderEnum,
  dob: dobSchema,
});

export const loginSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
  })
  .strict({ message: "Unknown fields are not allowed" });

export const emailOnlySchema = z
  .object({
    email: emailSchema,
  })
  .strict({ message: "Unknown fields are not allowed" });

export const otpVerificationSchema = z
  .object({
    email: emailSchema,
    otp: otpSchema,
  })
  .strict({ message: "Unknown fields are not allowed" });

export const resetPasswordSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
  })
  .strict({ message: "Unknown fields are not allowed" });

export const refreshTokenSchema = z
  .object({
    refreshToken: z.string().min(1, "Refresh token is required"),
  })
  .strict({ message: "Unknown fields are not allowed" });

export const logoutSchema = z
  .object({
    refreshToken: z.string().optional(),
    accessToken: z.string().optional(),
  })
  .strict({ message: "Unknown fields are not allowed" });
