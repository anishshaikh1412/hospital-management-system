import mongoose from "mongoose";

const IssueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },

    category: {
      type: String,
      enum: [
        "Technical",
        "HR",
        "Facility",
        "Patient Complaint",
        "Security",
        "Other",
        "Administration",
        "Finance",
        "LabInventory",
        "PharmacyInventory",
        "OtherInventory",
        "Laboratory",
        "Doctor",
        "Pharmacy",
        "OtherDepartment",
        "Reception",
        "Nurse",
        "Ward",
        "Billing",
        "Insurance",
        "Pharmacy",
        "OtherDepartment",
      ],
      required: true,
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Low",
    },

    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved", "Closed"],
      default: "Open",
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: undefined, // Assigned user who will handle the issue
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    comments: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        message: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],

    isResolved: { type: Boolean, default: false },
    resolvedAt: { type: Date, default: undefined },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: undefined,
    },

    attachments: [{ type: String }], // Store file URLs (optional)

    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

const Issue = mongoose.model("Issue", IssueSchema);
export default Issue;
