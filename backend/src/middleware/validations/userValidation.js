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
 * Common validator for phone number
 * @type {z.ZodString}
 */
const phoneNumberSchema = z
  .string()
  .regex(/^\d{10}$/, "Phone number must be exactly 10 digits")
  .transform((val) => val.trim());

/**
 * Common validator for pin code
 * @type {z.ZodString}
 */
const pinCodeSchema = z
  .string()
  .regex(/^\d{6}$/, "Pin code must be exactly 6 digits")
  .transform((val) => val.trim());

/**
 * Common validator for date (ISO 8601)
 * @type {z.ZodString}
 */
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date" });

/**
 * Common string validator for text fields
 * @param {string} fieldName - Name of the field
 * @param {number} maxLength - Maximum length
 * @returns {z.ZodString}
 */
const stringFieldSchema = (fieldName, maxLength = 100) =>
  z
    .string()
    .min(1, `${fieldName} must not be empty`)
    .max(maxLength, `${fieldName} must be at most ${maxLength} characters`)
    .transform((val) => val.trim());

/**
 * Validator for photo URL
 * @type {z.ZodString}
 */
const photoSchema = z
  .string()
  .url("Photo must be a valid URL")
  .max(255, "Photo URL must be at most 255 characters")
  .transform((val) => val.trim());

/**
 * Validator for education entries
 * @type {z.ZodObject}
 */
const educationSchema = z.object({
  college: stringFieldSchema("College", 255),
  degree: stringFieldSchema("Degree", 100),
  university: stringFieldSchema("University", 255),
  passingYear: z
    .number()
    .int()
    .min(1900, "Passing year must be after 1900")
    .max(new Date().getFullYear(), "Passing year cannot be in the future"),
});

/**
 * Validator for experience entries
 * @type {z.ZodObject}
 */
const experienceSchema = z.object({
  position: stringFieldSchema("Position", 100),
  company: stringFieldSchema("Company", 255),
  location: stringFieldSchema("Location", 255),
  startDate: dateSchema,
  endDate: dateSchema.optional(),
  description: stringFieldSchema("Description", 500).optional(),
});

/**
 * Schema for updating user profile (req.body)
 * @type {z.ZodObject}
 */
export const updateUserProfileSchema = z
  .object({
    // User fields
    name: stringFieldSchema("Name", 100).optional(),
    phoneNumber: phoneNumberSchema.optional(),
    specialization: stringFieldSchema("Specialization", 100).optional(),
    department: stringFieldSchema("Department", 100).optional(),
    photo: photoSchema.optional(),
    // UserDetails fields
    dob: dateSchema.optional(),
    address: stringFieldSchema("Address", 255).optional(),
    city: stringFieldSchema("City", 100).optional(),
    state: stringFieldSchema("State", 100).optional(),
    district: stringFieldSchema("District", 100).optional(),
    bio: stringFieldSchema("Bio", 500).optional(),
    education: z
      .array(educationSchema)
      .max(5, "You can add up to 5 education records")
      .optional(),
    experiences: z
      .array(experienceSchema)
      .max(5, "You can add up to 5 experience records")
      .optional(),
    pinCode: pinCodeSchema.optional(),
  })
  .strict({ message: "Unknown fields are not allowed" });

/**
 * Schema for userId (req.userId)
 * @type {z.ZodObject}
 */
export const userIdSchema = objectIdSchema;
