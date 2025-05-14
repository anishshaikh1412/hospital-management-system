import { z } from 'zod';

const stringFieldSchema = (fieldName, maxLength = 100) =>
  z
    .string()
    .min(1, `${fieldName} must not be empty`)
    .max(maxLength, `${fieldName} must be at most ${maxLength} characters`)
    .transform((val) => val.trim());

const phoneNumberSchema = z
  .string()
  .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits')
  .transform((val) => val.trim());

export const getAllDoctorsQuerySchema = z
  .object({
    page: z
      .string()
      .regex(/^\d+$/, 'Page must be a positive integer')
      .transform((val) => parseInt(val, 10))
      .refine((val) => val >= 1, { message: 'Page must be at least 1' })
      .optional()
      .default('1'),
    limit: z
      .string()
      .regex(/^\d+$/, 'Limit must be a positive integer')
      .transform((val) => parseInt(val, 10))
      .refine((val) => val >= 1 && val <= 100, {
        message: 'Limit must be between 1 and 100',
      })
      .optional()
      .default('10'),
    sortBy: z
      .enum(['createdAt', 'name', 'email'], {
        message: 'SortBy must be one of: createdAt, name, email',
      })
      .optional()
      .default('createdAt'),
    order: z
      .enum(['asc', 'desc'], { message: 'Order must be asc or desc' })
      .optional()
      .default('asc'),
    name: stringFieldSchema('Name', 100).optional(),
    email: z
      .string()
      .email('Invalid email format')
      .max(255, 'Email must be at most 255 characters')
      .transform((val) => val.trim().toLowerCase())
      .optional(),
    phoneNumber: phoneNumberSchema.optional(),
    specialization: stringFieldSchema('Specialization', 100).optional(),
    department: stringFieldSchema('Department', 100).optional(),
  })
  .strict({ message: 'Unknown query parameters are not allowed' });