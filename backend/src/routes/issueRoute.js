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

router.use(authenticate);

// Create Issue
router.post("/", validateBody(createIssueSchema), createIssue);

// Get All Issues
router.get("/", getAllIssues);

// Get Issue by ID
router.get(
  "/:id",

  validateParams(issueIdParamSchema),
  getIssueById,
);

// Update Issue by ID
router.put(
  "/:id",

  validateParams(issueIdParamSchema),
  validateBody(updateIssueSchema),
  updateIssue,
);

// Add Attachment to Issue
router.post(
  "/:id/attachment",

  validateParams(issueIdParamSchema),
  addAttachment,
);

// Delete Issue
router.delete(
  "/:id",

  validateParams(issueIdParamSchema),
  deleteIssue,
);

// Assign Issue
router.put(
  "/:id/assign",

  validateParams(issueIdParamSchema),
  validateBody(assignIssueSchema),
  assignIssue,
);

export default router;
