import express from "express";

import {
  createIssue,
  getAllIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
  addAttachment,
  assignIssue,
} from "../controllers/issueController.js";
import { authenticate } from "../middleware/auth/authMiddleware.js";
import {
  createIssueSchema,
  updateIssueSchema,
  assignIssueSchema,
  issueIdParamSchema,
} from "../middleware/validations/issueValidation.js";
import {
  validateBody,
  validateParams,
} from "../middleware/validations/zodValidator.js";

const router = express.Router();

// Create Issue
router.post("/", authenticate, validateBody(createIssueSchema), createIssue);

// Get All Issues
router.get("/", authenticate, getAllIssues);

// Get Issue by ID
router.get(
  "/:id",
  authenticate,
  validateParams(issueIdParamSchema),
  getIssueById,
);

// Update Issue by ID
router.put(
  "/:id",
  authenticate,
  validateParams(issueIdParamSchema),
  validateBody(updateIssueSchema),
  updateIssue,
);

// Add Attachment to Issue
router.post(
  "/:id/attachment",
  authenticate,
  validateParams(issueIdParamSchema),
  addAttachment,
);

// Delete Issue
router.delete(
  "/:id",
  authenticate,
  validateParams(issueIdParamSchema),
  deleteIssue,
);

// Assign Issue
router.put(
  "/:id/assign",
  authenticate,
  validateParams(issueIdParamSchema),
  validateBody(assignIssueSchema),
  assignIssue,
);

export default router;
