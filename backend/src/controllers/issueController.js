import Issue from "../models/IssueSchema.js";
import User from "../models/UserSchema.js";

export const createIssue = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).message("No user found");

    const { title, description, category, priority } = req.body;

    const issue = new Issue({
      title,
      description,
      category,
      priority,
      createdBy: userId,
      isResolved: false,
    });

    await issue.save();
    res.status(201).json({
      success: true,
      message: "Issue created successfully",
      data: issue,
    });
  } catch (error) {
    console.error("Error creating issue:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create issue",
      error: error.message,
    });
  }
};

export const getAllIssues = async (req, res) => {
  try {
    const userId = req.userId;
    const userRole = req.role;

    if (!userId) return res.status(401).message("No user found");

    const {
      status,
      category,
      priority,
      resolve,
      search,
      page = 1,
      limit = 10,
    } = req.query;
    const filter = userRole === "admin" ? {} : { createdBy: userId };

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (search) filter.title = new RegExp(search, "i");
    if (resolve !== undefined) filter.isResolved = resolve;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Fetch paginated issues
    const issues = await Issue.find(filter)
      .populate("createdBy assignedTo", "name role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Fetch count of resolved and unresolved issues
    const resolvedCount = await Issue.countDocuments({
      ...filter,
      isResolved: true,
    });
    const unresolvedCount = await Issue.countDocuments({
      ...filter,
      isResolved: false,
    });

    // Fetch total count of issues with applied filters
    const total = await Issue.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: issues,
      statistics: {
        totalIssues: total,
        resolved: resolvedCount,
        unresolved: unresolvedCount,
      },
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching issues:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch issues",
      error: error.message,
    });
  }
};

export const getIssueById = async (req, res) => {
  try {
    const userId = req.userId;
    const userRole = req.role;
    if (!userId) return res.status(401).message("No user found");

    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid issue ID format" });
    }

    const issue = await Issue.findById(req.params.id)
      .populate("createdBy", "name role email")
      .populate("assignedTo", "name role email")
      .populate("comments.user", "name role");

    if (!issue)
      return res
        .status(404)
        .json({ success: false, message: "Issue not found" });

    if (
      userRole !== "admin" &&
      issue.createdBy._id.toString() !== userId &&
      (!issue.assignedTo || issue.assignedTo._id.toString() !== userId)
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized to view this issue" });
    }

    res.status(200).json({ success: true, data: issue });
  } catch (error) {
    console.error("Error fetching issue:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch issue",
      error: error.message,
    });
  }
};

export const updateIssue = async (req, res) => {
  try {
    const userId = req.userId;
    const userRole = req.role;
    if (!userId) return res.status(401).message("No user found");

    const issue = await Issue.findById(req.params.id);
    if (!issue)
      return res
        .status(404)
        .json({ success: false, message: "Issue not found" });

    if (
      userRole !== "admin" &&
      issue.createdBy.toString() !== userId &&
      (!issue.assignedTo || issue.assignedTo.toString() !== userId)
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this issue",
      });
    }

    const { status, assignedTo, comment, resolved } = req.body;
    const updateFields = {};

    if (status) updateFields.status = status;
    if (assignedTo) updateFields.assignedTo = assignedTo;
    if (comment)
      updateFields.$push = {
        comments: { user: userId, message: comment, timestamp: new Date() },
      };
    if (resolved) {
      updateFields.resolved = resolved;
      updateFields.resolvedAt = new Date();
      updateFields.resolvedBy = userId;
    }

    const updatedIssue = await Issue.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true },
    );

    res.status(200).json({
      success: true,
      message: "Issue updated successfully",
      data: updatedIssue,
    });
  } catch (error) {
    console.error("Error updating issue:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update issue",
      error: error.message,
    });
  }
};

export const deleteIssue = async (req, res) => {
  const { id } = req.params;
  try {
    const userId = req.userId;
    const userRole = req.role;
    if (!userId) return res.status(401).message("No user found");

    const issue = await Issue.findById(id);
    if (!issue)
      return res
        .status(404)
        .json({ success: false, message: "Issue not found" });

    if (userRole !== "admin" && issue.createdBy.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this issue",
      });
    }

    await Issue.findByIdAndDelete(id);
    res
      .status(200)
      .json({ success: true, message: "Issue deleted successfully" });
  } catch (error) {
    console.error("Error deleting issue:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete issue",
      error: error.message,
    });
  }
};

export const addAttachment = async (req, res) => {
  try {
    const userId = req.userId;
    const userRole = req.role;
    if (!userId) return res.status(401).message("No user found");

    const issue = await Issue.findById(req.params.id);
    if (!issue)
      return res
        .status(404)
        .json({ success: false, message: "Issue not found" });

    if (userRole !== "admin" && issue.createdBy.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to add attachment to this issue",
      });
    }

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    }

    const attachment = {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
      data: req.file.buffer.toString("base64"),
      size: req.file.size,
    };

    issue.attachments.push(attachment);
    await issue.save();

    res.status(200).json({
      success: true,
      message: "Attachment added successfully",
      data: issue,
    });
  } catch (error) {
    console.error("Error adding attachment:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add attachment",
      error: error.message,
    });
  }
};

export const assignIssue = async (req, res) => {
  try {
    const userId = req.userId;
    const userRole = req.role;
    if (!userId) return res.status(401).message("No user found");

    if (userRole !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized to assign issues" });
    }

    const { issueId } = req.params;
    const { assignedTo, assignedRole, assignedEmail } = req.body;

    if (!issueId || (!assignedTo && !assignedEmail && !assignedRole)) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    let assignedUser = undefined;

    if (assignedTo) {
      assignedUser = await User.findById(assignedTo);
    }

    if (assignedEmail && !assignedUser) {
      assignedUser = await User.findOne({ email: assignedEmail });
    }

    if (assignedRole && !assignedUser) {
      assignedUser = await User.findOne({ role: assignedRole });
    }

    if (!assignedUser) {
      return res
        .status(404)
        .json({ success: false, message: "Assigned user not found" });
    }

    const updatedIssue = await Issue.findByIdAndUpdate(
      issueId,
      { assignedTo: assignedUser._id, updatedAt: new Date() },
      { new: true },
    ).populate("assignedTo", "name email role");

    if (!updatedIssue) {
      return res
        .status(404)
        .json({ success: false, message: "Issue not found" });
    }

    res.status(200).json({
      success: true,
      message: `Issue assigned to ${assignedUser.name} (${assignedUser.role}) successfully.`,
      data: updatedIssue,
    });
  } catch (error) {
    console.error("Error assigning issue:", error);
    res.status(500).json({
      success: false,
      message: "Failed to assign issue",
      error: error.message,
    });
  }
};
