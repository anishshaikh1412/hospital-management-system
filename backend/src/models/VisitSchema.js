import mongoose from "mongoose";

const diagnosisSchema = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  symptoms: { type: String, required: true },
  diagnosis: { type: String },
  prescription: { type: String },
  notes: { type: String },
  diagnosedAt: { type: Date, default: Date.now },
});

const prescribedMedicineSchema = new mongoose.Schema({
  medicineId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Medicine",
    required: true,
  },
  dosage: { type: String, required: true }, // e.g., 1 tablet twice daily
  quantity: { type: Number, required: true }, // number of units
  duration: { type: String }, // e.g., "5 days"
  instructions: { type: String }, // e.g., "After meal"
  isFulfilled: { type: Boolean, default: false }, // pharmacist fulfillment
  fulfilledAt: { type: Date }, // timestamp of fulfillment
  payment: {
    method: {
      type: String,
      enum: ["Cash", "Card", "UPI", "Insurance"],
      default: "Cash",
      index: true,
    },
    amount: { type: Number },
  },
});

const visitSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },
    doctors: [
      {
        doctorId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        doctorName: { type: String, required: true },
      },
    ],
    visitType: {
      type: String,
      enum: ["Checkup", "Emergency", "Follow-up", "Registration", "Renewal"],
      required: true,
    },
    visitDate: { type: Date, default: Date.now, index: true },
    validUntil: { type: Date },
    diagnoses: [diagnosisSchema],
    prescribedMedicines: [prescribedMedicineSchema],
  },
  { timestamps: true },
);

visitSchema.pre("save", async function (next) {
  if (this.visitType === "Renewal") {
    const sixMonthsLater = new Date();
    sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);
    this.validUntil = sixMonthsLater;
  }
  next();
});

// Patient visit history with chronological order
visitSchema.index({ patientId: 1, visitDate: -1 });

// Doctor's appointments/visits
visitSchema.index({ "doctors.doctorId": 1, visitDate: -1 });

// Visit type with date for analytics
visitSchema.index({ visitType: 1, visitDate: -1 });

visitSchema.index({
  "diagnoses.symptoms": "text",
  "diagnoses.diagnosis": "text",
  "diagnoses.notes": "text",
});

export default mongoose.model("Visit", visitSchema);
