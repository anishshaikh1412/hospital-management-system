import mongoose from "mongoose";

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phoneNumber: { type: String, required: true, unique: true },
  gender: { type: String, enum: ["male", "female", "other"], required: true },
  dob: { type: Date, required: true },
  address: { type: String },
  village: { type: String },
  city: { type: String },
  district: { type: String },
  state: { type: String },
  pinCode: { type: Number, required: true },
  bloodGroup: {
    type: String,
    enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "NA"],
  },
  assignedDoctor: [
    {
      doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      assignedAt: { type: Date, default: Date.now },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Patient", patientSchema);
