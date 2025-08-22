import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  authId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Auth",
    required: true,
    unique: true,
  },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phoneNumber: { type: String, required: true, unique: true },
  role: {
    type: String,
    required: true,
    enum: ["doctor", "pharmacist", "labtechnician", "receptionist", "admin"],
  },
  gender: { type: String, enum: ["male", "female", "other"], required: true },
  photo: { type: String },
  dob: { type: Date, required: true },

  userDetailsId: { type: mongoose.Schema.Types.ObjectId, ref: "UserDetails" },
  createdAt: { type: Date, default: Date.now },
});

userSchema.index({ name: 1, role: 1 });
userSchema.index({ name: "text", email: "text", phoneNumber: "text" });

export default mongoose.model("User", userSchema);
