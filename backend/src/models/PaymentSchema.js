import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Patient",
        required: true,
        index: true
    },
    visitId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Visit",
        required: true,
    },
    amount: {
        type: Number,
        required: true,
    },
    method: {
        type: String,
        enum: ["Cash", "Card", "UPI", "Insurance", "Check"],
        default: "cash",
        required: true,
    },
    paidAt: {
        type: Date,
        default: Date.now,
    }
}, {
    timestamps: true,
}
);

export default mongoose.model("Payment", paymentSchema);
