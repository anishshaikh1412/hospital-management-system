import mongoose from "mongoose";

const feeConfigSchema = new mongoose.Schema({
    visitType: {
        type: String,
        enum: ["Registration", "Renewal", "Checkup", "Follow-up", "Emergency"],
        required: true,
        unique: true
    },
    amount: {
        type: Number,
        required: true
    },
    lastUpdatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    lastUpdatedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

export default mongoose.model("FeeConfig", feeConfigSchema);
