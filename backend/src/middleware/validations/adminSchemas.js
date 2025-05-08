import { z } from 'zod';

// Add user 
export const addUserSchema = z.object({
    email: z.string().email("Invalid email"),
    role: z.string().min(1, "Role is required")
})

// Id params (for delete/get/update)
export const userIdParamSchema = z.object({
    id: z.string().min(1, "User Id is required")
})

// upsertFees Config
export const upsertFeeSchema = z.object({
    visitType: z.string().min(1, "Visit Type is required"),
    amount: z.number().min(1, "Amount is required").nonnegative({ required_error: "Amount is required" }),
})