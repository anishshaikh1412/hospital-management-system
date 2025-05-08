import { z } from "zod";

// Body: Create Issue
export const createIssueSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().min(5, "Description is required"),
  category: z.string().min(1, "Category is required"),
  priority: z.string().min(1, "Priority is required"),
});

// Body: Update Issue
export const updateIssueSchema = z.object({
  status: z.string().optional(),
  // assignedTo: z.string().optional(),
  comment: z.string().optional(),
  resolved: z.boolean().optional(),
});

// Body: Assign Issue
export const assignIssueSchema = z.object({
  assignedTo: z.string().optional(),
  assignedEmail: z.string().email().optional(),
  assignedRole: z.string().optional(),
});

// Params: Issue ID
export const issueIdParamSchema = z.object({
  id: z.string().length(24, "Invalid issue ID format"),
});
