import { z } from "zod";

// Params
export const idParamSchema = z.object({
  id: z.string().length(24, "Invalid ID format"),
});

// Query
export const addVisitQuerySchema = z.object({
  patientId: z.string().length(24, "Invalid patient ID"),
  visitType: z.string().min(1, "Visit type is required"),
});

export const updateDiagnosisQuerySchema = z.object({
  visitId: z.string().length(24, "Invalid visit ID"),
  diagnosisId: z.string().length(24, "Invalid diagnosis ID"),
});

export const doctorAssignQuerySchema = z.object({
  visitId: z.string().length(24, "Invalid visit ID"),
  doctorId: z.string().length(24, "Invalid doctor ID"),
});

// Body
export const registerPatientSchema = z.object({
  name: z.string().min(1),
  phoneNumber: z.string().min(10),
  gender: z.string(),
  dob: z.string().optional(),
  address: z.string().min(1),
  city: z.string().optional(),
  district: z.string().optional(),
  state: z.string().optional(),
  pinCode: z.string().min(4),
  bloodGroup: z.string().min(1),
});

export const renewPatientSchema = z.object({
  patientId: z.string().length(24),
  doctorIds: z.array(z.string().length(24)),
});

export const updatePatientSchema = z.object({
  name: z.string().optional(),
  gender: z.string().optional(),
  dob: z.string().optional(),
  phoneNumber: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  district: z.string().optional(),
  state: z.string().optional(),
  pinCode: z.number().optional(),
  bloodGroup: z.string().optional(),
});

export const addDiagnosisSchema = z.object({
  visitId: z.string().length(24),
  symptoms: z.string().optional(),
  diagnosis: z.string().optional(),
  prescription: z.string().min(1),
  notes: z.string().optional(),
});

export const updateDiagnosisSchema = z.object({
  symptoms: z.string().optional(),
  diagnosis: z.string().optional(),
  prescription: z.string().optional(),
  notes: z.string().optional(),
});