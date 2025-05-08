import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.string(),
  phoneNumber: z.string().min(10, "Phone number must be of 10 digits"),
  gender: z.string("Gender is required"),
  specialization: z.string().optional(),
  department: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(4, "Password must be at least 6 characters"),
});

export const emailOnlySchema = z.object({
  email: z.string().email("Invalid email"),
});

export const otpSchema = z.object({
  email: z.string().email("Invalid email"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Invalid email"),  
  password: z.string().min(6, "Password must be at least 6 characters"),
});
