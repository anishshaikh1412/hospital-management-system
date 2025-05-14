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
import setAuthCookies from "../utils/setAuth.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/token.js";

/**
 * Generate OTP and hash
 * @param {number} saltRounds - bcrypt salt rounds
 * @returns {Promise<{otp: string, hashedOtp: string, otpExpires: number}>}
 */
const generateOtp = async (saltRounds = 10) => {
  const otp = crypto.randomInt(100000, 999999).toString();
  const salt = await bcrypt.genSalt(saltRounds);
  const hashedOtp = await bcrypt.hash(otp, salt);
  const otpExpires = Date.now() + 10 * 60 * 1000;
  return { otp, hashedOtp, otpExpires };
};

export const register = async (req, res) => {
  const {
    email,
    password,
    name,
    role,
    phoneNumber,
    gender,
    specialization,
    department,
  } = req.body;
  try {
    const existingAuth = await Auth.findOne({ email }).lean();
    if (existingAuth) {
      return res
        .status(400)
        .json({ success: false, message: "Email address already exists" });
    }

    const existingUser = await User.findOne({ phoneNumber }).lean();
    if (existingUser) {
      return res
        .status(400)
        .json({ success: false, message: "Mobile number already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const { otp, hashedOtp, otpExpires } = await generateOtp();

    const newAuth = new Auth({
      email,
      password: hashedPassword,
      otp: hashedOtp,
      otpExpires,
      otpVerified: false,
      isVerified: false,
    });

    const savedAuth = await newAuth.save();

    const newUser = new User({
      authId: savedAuth._id,
      email,
      phoneNumber,
      name,
      role,
      gender,
      specialization,
      department,
    });

    await newUser.save();

    await sendOtpEmail(email, "Confirm Your Registration", otp);

    res
      .status(200)
      .json({ success: true, message: "User registered successfully" });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};

export const confirmRegistration = async (req, res) => {
  const { email, otp } = req.body;
  try {
    const authUser = await Auth.findOne({ email });
    if (!authUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (authUser.otpExpires < Date.now()) {
      return res
        .status(400)
        .json({ success: false, message: "OTP has expired" });
    }

    const isOtpValid = await bcrypt.compare(otp, authUser.otp);
    if (!isOtpValid) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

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

    res
      .status(200)
      .json({ success: true, message: "Registration confirmed successfully" });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const authUser = await Auth.findOne({ email }).select("+password").lean();
    if (!authUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (!authUser.isVerified) {
      return res
        .status(403)
        .json({
          success: false,
          message: "User not verified, contact support",
        });
    }

    const isPasswordMatch = await bcrypt.compare(password, authUser.password);
    if (!isPasswordMatch) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials" });
    }

    const user = await User.findOne({ authId: authUser._id }).lean();
    if (!user) {
      return res
        .status(400)
        .json({
          success: false,
          message: "User profile missing, contact support",
        });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json({
      success: true,
      message: `${user.role} login successful`,
      role: user.role,
    });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};

export const refreshAccessToken = async (req, res) => {
  const { refreshToken } = req.cookies;
  try {
    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res
        .status(403)
        .json({
          success: false,
          message: "Invalid refresh token. Please login again.",
        });
    }

    const user = await User.findById(decoded.id).lean();
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const auth = await Auth.findById(user.authId).lean();
    if (!auth) {
      return res
        .status(404)
        .json({ success: false, message: "Auth record not found" });
    }

    const newAccessToken = generateAccessToken(user);

    setAuthCookies(res, newAccessToken, refreshToken);

    res.status(200).json({
      success: true,
      message: `${user.role} token refreshed`,
    });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};

export const requestLoginOtp = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await Auth.findOne({ email });
    if (!user || !user.isVerified) {
      return res
        .status(404)
        .json({ success: false, message: "User not found or not verified" });
    }

    if (user.otpExpires && user.otpExpires > Date.now()) {
      return res.status(400).json({
        success: false,
        message:
          "OTP already sent. Please wait 10 minutes before requesting a new one.",
      });
    }

    const { otp, hashedOtp, otpExpires } = await generateOtp();
    user.otp = hashedOtp;
    user.otpExpires = otpExpires;
    await user.save();

    await sendLoginOtpEmail(email, otp);

    res.status(200).json({ success: true, message: "OTP sent successfully" });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};

export const resendLoginOtp = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await Auth.findOne({ email });
    if (!user || !user.isVerified) {
      return res
        .status(404)
        .json({ success: false, message: "User not found or not verified" });
    }

    const { otp, hashedOtp, otpExpires } = await generateOtp();
    user.otp = hashedOtp;
    user.otpExpires = otpExpires;
    await user.save();

    await sendLoginOtpEmail(email, otp);

    res.status(200).json({ success: true, message: "OTP resent successfully" });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};

export const verifyLoginOtp = async (req, res) => {
  const { email, otp } = req.body;
  try {
    const user = await Auth.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (!user.otpExpires || user.otpExpires < Date.now()) {
      return res
        .status(400)
        .json({
          success: false,
          message: "OTP has expired. Please request a new one.",
        });
    }

    const isOtpValid = await bcrypt.compare(otp, user.otp);
    if (!isOtpValid) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    user.otp = undefined;
    user.otpExpires = undefined;
    user.otpVerified = true;
    await user.save();

    const userProfile = await User.findOne({ authId: user._id }).lean();
    if (!userProfile) {
      return res
        .status(400)
        .json({
          success: false,
          message: "User profile missing, contact support",
        });
    }

    const accessToken = generateAccessToken(userProfile);
    const refreshToken = generateRefreshToken(userProfile);

    setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json({
      success: true,
      message: `${userProfile.role} login successful`,
    });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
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

    res.status(200).json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const authUser = await Auth.findOne({ email });
    if (!authUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const { otp, hashedOtp, otpExpires } = await generateOtp();
    authUser.otp = hashedOtp;
    authUser.otpExpires = otpExpires + 5 * 60 * 1000; // 15 minutes for password reset
    await authUser.save();

    await sendResetPasswordEmail(
      email,
      otp,
      "Reset Your Password for The One Healthcare",
    );

    res
      .status(200)
      .json({ success: true, message: "OTP sent for password reset" });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};

export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body;
  try {
    const authUser = await Auth.findOne({ email });
    if (!authUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (!authUser.otpExpires || authUser.otpExpires < Date.now()) {
      return res
        .status(400)
        .json({
          success: false,
          message: "OTP has expired. Please request a new one.",
        });
    }

    const isOtpValid = await bcrypt.compare(otp, authUser.otp);
    if (!isOtpValid) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    authUser.otp = undefined;
    authUser.otpExpires = undefined;
    authUser.otpVerified = true;
    await authUser.save();

    res
      .status(200)
      .json({ success: true, message: "OTP verified successfully" });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};

export const resendOtp = async (req, res) => {
  const { email } = req.body;
  try {
    const authUser = await Auth.findOne({ email });
    if (!authUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const { otp, hashedOtp, otpExpires } = await generateOtp();
    authUser.otp = hashedOtp;
    authUser.otpExpires = otpExpires;
    await authUser.save();

    await sendResetPasswordEmail(
      email,
      otp,
      "Reset Your Password for The One Healthcare",
    );

    res.status(200).json({ success: true, message: "OTP resent successfully" });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};

export const resetPassword = async (req, res) => {
  const { email, password } = req.body;
  try {
    const authUser = await Auth.findOne({ email });
    if (!authUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (!authUser.otpVerified) {
      return res.status(400).json({
        success: false,
        message: "OTP verification is required before resetting password",
      });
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

    res
      .status(200)
      .json({ success: true, message: "Password reset successfully" });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
  }
};
