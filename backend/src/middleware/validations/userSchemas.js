import { z } from "zod";

export const updateUserProfileSchema = z
  .object({
    // User fields
    name: z.string().min(1).optional(),
    phoneNumber: z.string().min(10).optional(),
    specialization: z.string().optional(),
    department: z.string().optional(),

    // UserDetails fields
    dob: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    district: z.string().optional(),
    bio: z.string().optional(),
    education: z.string().optional(),
    experience: z.string().optional(),
    pinCode: z.string().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
  });
