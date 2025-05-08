import mongoose from "mongoose";

const authSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    otp: { type: String }, // Store hashed OTP
    otpExpires: { type: Date }, // Expiry time for OTP
    otpVerified: { type: Boolean, default: false }, // Track if OTP is verified
    isVerified: { type: Boolean, default: false }, // Track if account is verified
    createdAt: { type: Date, default: Date.now }
});

// Middleware to remove password & OTP data when sending user data
authSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    delete obj.otp;
    delete obj.otpExpires;
    return obj;
};

const Auth = mongoose.model("Auth", authSchema);

export default Auth;