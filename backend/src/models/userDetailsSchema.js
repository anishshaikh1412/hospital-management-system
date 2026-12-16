import mongoose from "mongoose";

const userDetailsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  // Personal Information
  dob: { type: Date },
  address: { type: String },
  state: { type: String },
  city: { type: String },
  district: { type: String },
  pinCode: { type: Number },
  bio: { type: String },

  // Education - Supports multiple entries
  education: [
    {
      college: { type: String },
      degree: { type: String },
      university: { type: String },
      passingYear: { type: Number },
    },
  ],

  // Work Experience - Supports multiple entries
  experiences: [
    {
      position: { type: String },
      company: { type: String },
      location: { type: String },
      startDate: { type: Date },
      endDate: { type: Date },
      description: { type: String },
    },
  ],

  createdAt: { type: Date, default: Date.now },
});

userDetailsSchema.index({ userId: 1, city: 1, state: 1, dob: 1 });

export default mongoose.model("UserDetails", userDetailsSchema);
