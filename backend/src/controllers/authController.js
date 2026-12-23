import crypto from "node:crypto";

import bcrypt from "bcryptjs";

import Auth from "../models/authSchema.js";
import User from "../models/userSchema.js";
import {
  sendOtpEmail,
  sendRegistrationSuccessEmail,
  sendResetPasswordEmail,
  sendResetPasswordSuccessEmail,
  sendLoginOtpEmail,
} from "../services/emailService.js";
import { sendError, sendSuccess } from "../utils/sendResponse.js";
import setAuthCookies from "../utils/setAuth.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/token.js";

const normalizeEmail = (email) => (email || "").trim().toLowerCase();

const generateOtp = async (saltRounds = 10) => {
  const otp = crypto.randomInt(100000, 999999).toString();
  const salt = await bcrypt.genSalt(saltRounds);
  const hashedOtp = await bcrypt.hash(otp, salt);
  const otpExpires = Date.now() + 10 * 60 * 1000;
  return { otp, hashedOtp, otpExpires };
};

export const register = async (req, res) => {
  try {
    const {
      email,
      password,
      name,
      role,
      phoneNumber,
      gender,
      dob,
      specialization,
      department,
    } = req.body;

    const emailNorm = normalizeEmail(email);

    const existingAuth = await Auth.findOne({ email: emailNorm }).lean();
    if (existingAuth) {
      return sendError(res, 409, "Email address already exists");
    }

    if (phoneNumber) {
      const existingUser = await User.findOne({ phoneNumber }).lean();
      if (existingUser) {
        return sendError(res, 409, "Mobile number already exists");
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const { otp, hashedOtp, otpExpires } = await generateOtp();

    const savedAuth = await Auth.create({
      email: emailNorm,
      password: hashedPassword,
      otp: hashedOtp,
      otpExpires,
      otpVerified: false,
      isVerified: false,
    });

    try {
      await User.create({
        authId: savedAuth._id,
        email: emailNorm,
        phoneNumber,
        name,
        role,
        gender,
        dob: new Date(`${dob}T00:00:00.000Z`),
        specialization,
        department,
      });
    } catch (userError) {
      await Auth.findByIdAndDelete(savedAuth._id);
      throw userError;
    }

    await sendOtpEmail(emailNorm, "Confirm Your Registration", otp);

    return sendSuccess(res, 201, "User registered successfully");
  } catch (error) {
    return sendError(res, 500, "Failed to register user", error);
  }
};

export const confirmRegistration = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { otp } = req.body;

    const authUser = await Auth.findOne({ email });
    if (!authUser) return sendError(res, 404, "User not found");

    if (
      !authUser.otp ||
      !authUser.otpExpires ||
      authUser.otpExpires < Date.now()
    ) {
      return sendError(res, 400, "OTP has expired");
    }

    const isOtpValid = await bcrypt.compare(otp, authUser.otp);
    if (!isOtpValid) return sendError(res, 400, "Invalid OTP");

    authUser.otp = undefined;
    authUser.otpExpires = undefined;
    authUser.otpVerified = true;
    authUser.isVerified = true;
    await authUser.save();

    await sendRegistrationSuccessEmail(
      email,
      "Registration Successful for The One Healthcare",
      "Your registration has been successfully verified. Welcome to The One Healthcare!",
    );

    return sendSuccess(res, 200, "Registration confirmed successfully");
  } catch (error) {
    return sendError(res, 500, "Failed to confirm registration", error);
  }
};

export const login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    const authUser = await Auth.findOne({ email }).select("+password").lean();
    if (!authUser) return sendError(res, 404, "User not found");

    if (!authUser.isVerified) {
      return sendError(res, 403, "User not verified, contact support");
    }

    const isPasswordMatch = await bcrypt.compare(password, authUser.password);
    if (!isPasswordMatch) return sendError(res, 400, "Invalid credentials");

    const user = await User.findOne({ authId: authUser._id }).lean();
    if (!user)
      return sendError(res, 500, "User profile missing, contact support");

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    setAuthCookies(res, accessToken, refreshToken);

    return sendSuccess(res, 200, `${user.role} login successful`, {
      role: user.role,
    });
  } catch (error) {
    return sendError(res, 500, "Failed to login", error);
  }
};

export const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.cookies || {};
    if (!refreshToken) return sendError(res, 401, "Refresh token missing");

    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded)
      return sendError(res, 403, "Invalid refresh token. Please login again.");

    const user = await User.findById(decoded.id).lean();
    if (!user) return sendError(res, 404, "User not found");

    const auth = await Auth.findById(user.authId).lean();
    if (!auth) return sendError(res, 404, "Auth record not found");

    const newAccessToken = generateAccessToken(user);
    setAuthCookies(res, newAccessToken, refreshToken);

    return sendSuccess(res, 200, `${user.role} token refreshed`);
  } catch (error) {
    return sendError(res, 500, "Failed to refresh token", error);
  }
};

export const requestLoginOtp = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    const user = await Auth.findOne({ email });
    if (!user || !user.isVerified) {
      return sendError(res, 404, "User not found or not verified");
    }

    if (user.otpExpires && user.otpExpires > Date.now()) {
      return sendError(
        res,
        429,
        "OTP already sent. Please wait before requesting a new one.",
      );
    }

    const { otp, hashedOtp, otpExpires } = await generateOtp();
    user.otp = hashedOtp;
    user.otpExpires = otpExpires;
    await user.save();

    await sendLoginOtpEmail(email, otp);
    return sendSuccess(res, 200, "OTP sent successfully");
  } catch (error) {
    return sendError(res, 500, "Failed to send login OTP", error);
  }
};

export const resendLoginOtp = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    const user = await Auth.findOne({ email });
    if (!user || !user.isVerified) {
      return sendError(res, 404, "User not found or not verified");
    }

    const { otp, hashedOtp, otpExpires } = await generateOtp();
    user.otp = hashedOtp;
    user.otpExpires = otpExpires;
    await user.save();

    await sendLoginOtpEmail(email, otp);
    return sendSuccess(res, 200, "OTP resent successfully");
  } catch (error) {
    return sendError(res, 500, "Failed to resend login OTP", error);
  }
};

export const verifyLoginOtp = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { otp } = req.body;

    const auth = await Auth.findOne({ email });
    if (!auth) return sendError(res, 404, "User not found");

    if (!auth.otpExpires || auth.otpExpires < Date.now()) {
      return sendError(res, 400, "OTP has expired. Please request a new one.");
    }

    const isOtpValid = await bcrypt.compare(otp, auth.otp);
    if (!isOtpValid) return sendError(res, 400, "Invalid OTP");

    auth.otp = undefined;
    auth.otpExpires = undefined;
    auth.otpVerified = true;
    await auth.save();

    const userProfile = await User.findOne({ authId: auth._id }).lean();
    if (!userProfile)
      return sendError(res, 500, "User profile missing, contact support");

    const accessToken = generateAccessToken(userProfile);
    const refreshToken = generateRefreshToken(userProfile);
    setAuthCookies(res, accessToken, refreshToken);

    return sendSuccess(res, 200, `${userProfile.role} login successful`, {
      role: userProfile.role,
    });
  } catch (error) {
    return sendError(res, 500, "Failed to verify login OTP", error);
  }
};

export const logout = (req, res) => {
  try {
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
    });
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "Strict",
    });
    return sendSuccess(res, 200, "Logged out successfully");
  } catch (error) {
    return sendError(res, 500, "Failed to logout", error);
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    const authUser = await Auth.findOne({ email });
    if (!authUser) return sendError(res, 404, "User not found");

    const { otp, hashedOtp, otpExpires } = await generateOtp();
    // Extend reset OTP to 15 minutes (10 + 5)
    authUser.otp = hashedOtp;
    authUser.otpExpires = otpExpires + 5 * 60 * 1000;
    await authUser.save();

    await sendResetPasswordEmail(
      email,
      otp,
      "Reset Your Password for The One Healthcare",
    );

    return sendSuccess(res, 200, "OTP sent for password reset");
  } catch (error) {
    return sendError(res, 500, "Failed to start password reset", error);
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { otp } = req.body;

    const authUser = await Auth.findOne({ email });
    if (!authUser) return sendError(res, 404, "User not found");

    if (!authUser.otpExpires || authUser.otpExpires < Date.now()) {
      return sendError(res, 400, "OTP has expired. Please request a new one.");
    }

    const isOtpValid = await bcrypt.compare(otp, authUser.otp);
    if (!isOtpValid) return sendError(res, 400, "Invalid OTP");

    authUser.otp = undefined;
    authUser.otpExpires = undefined;
    authUser.otpVerified = true;
    await authUser.save();

    return sendSuccess(res, 200, "OTP verified successfully");
  } catch (error) {
    return sendError(res, 500, "Failed to verify OTP", error);
  }
};

export const resendOtp = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    const authUser = await Auth.findOne({ email });
    if (!authUser) return sendError(res, 404, "User not found");

    const { otp, hashedOtp, otpExpires } = await generateOtp();
    authUser.otp = hashedOtp;
    authUser.otpExpires = otpExpires;
    await authUser.save();

    await sendResetPasswordEmail(
      email,
      otp,
      "Reset Your Password for The One Healthcare",
    );

    return sendSuccess(res, 200, "OTP resent successfully");
  } catch (error) {
    return sendError(res, 500, "Failed to resend OTP", error);
  }
};

export const resetPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    const authUser = await Auth.findOne({ email });
    if (!authUser) return sendError(res, 404, "User not found");

    if (!authUser.otpVerified) {
      return sendError(
        res,
        400,
        "OTP verification is required before resetting password",
      );
    }

    const salt = await bcrypt.genSalt(10);
    authUser.password = await bcrypt.hash(password, salt);
    authUser.otpVerified = false;
    await authUser.save();

    await sendResetPasswordSuccessEmail(
      email,
      "Password Changed Successfully for The One Healthcare",
      "Your password has been successfully changed. If this was not you, please contact support immediately.",
    );

    return sendSuccess(res, 200, "Password reset successfully");
  } catch (error) {
    return sendError(res, 500, "Failed to reset password", error);
  }
};
