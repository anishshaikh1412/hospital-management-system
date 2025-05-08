import User from "../models/UserSchema.js";
import Auth from "../models/AuthSchema.js";
import { generateAccessToken, generateRefreshToken, verifyAccessToken, verifyRefreshToken } from "../utils/token.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import {
    sendOtpEmail,
    sendRegistrationSuccessEmail,
    sendResetPasswordEmail,
    sendResetPasswordSuccessEmail,
    sendLoginOtpEmail
} from '../services/emailService.js';
import setAuthCookies from "../utils/setAuth.js";

export const register = async (req, res) => {
    const { email, password, name, role, phoneNumber, gender, specialization, department } = req.body;

    if (!email || !password || !name || !role || !phoneNumber || !gender)
        return res.status(400).json({ message: 'Please complete all the required fields.' });

    try {
        // Check if email exists in Auth Table
        const existingAuth = await Auth.findOne({ email });
        if (existingAuth) {
            return res.status(400).json({ message: "Email address already exists" });
        }

        // Check if mobile number exist in user table
        const existingUser = await User.findOne({ phoneNumber });
        if (existingUser) {
            return res.status(400).json({ message: "Mobile number already exists" });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Generate OTP
        const otp = crypto.randomInt(100000, 999999).toString();
        const hashedOtp = await bcrypt.hash(otp, salt);
        const otpExpires = Date.now() + 10 * 60 * 1000;

        // Create new authentication record
        const newAuth = new Auth({
            email,
            password: hashedPassword,
            otp: hashedOtp,
            otpExpires,
            otpVerified: false,
            isVerified: false
        });

        const savedAuth = await newAuth.save();

        // Create user profile linked to Auth ID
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

        // Send email to user with OTP for verification
        await sendOtpEmail(email, 'Confirm Your Registration', otp);

        res.status(200).json({ success: true, message: "User registered successfully." });

    } catch (err) {
        res.status(500).json({ success: false, message: "Error registering user", error: err.message });
    }
};

export const confirmRegistration = async (req, res) => {

    const { email, otp } = req.body;

    try {

        const authUser = await Auth.findOne({ email });
        if (!authUser) return res.status(404).json({ message: 'User not found' });

        // Check if OTP is expired
        if (authUser.otpExpires < Date.now()) return res.status(400).json({ message: 'OTP has expired' });

        // Check if OTP is valid
        const isOtpValid = await bcrypt.compare(otp, authUser.otp);
        if (!isOtpValid) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        // Mark User as verified
        authUser.otp = null;
        authUser.otpExpires = null;
        authUser.otpVerified = true;
        authUser.isVerified = true;
        await authUser.save();

        // Send confirmation email 
        await sendRegistrationSuccessEmail(
            email,
            'Registration Successful for The One Healthcare',
            'Your registration has been successfully verified. Welcome to The One Healthcare!'
        );

    } catch (error) {
        res.status(500).json({ message: 'Error confirming registration', error: error });
    }
};

// email password login
export const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {

        const authUser = await Auth.findOne({ email }).select("+password");
        if (!authUser) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!authUser.isVerified) {
            return res.status(403).json({ message: "User not verified, contact support" });
        }

        const user = await User.findOne({ authId: authUser._id });
        if (!user) {
            return res.status(400).json({ message: "User profile missing, contact support" });
        }

        user.password = authUser.password;

        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        setAuthCookies(res, accessToken, refreshToken);

        return res.status(200).json({
            status: true,
            message: `${user.role} login successful`,
            role: user.role,
        });

    } catch (err) {
        console.error("Login Error:", err);
        return res.status(500).json({ message: "Failed to login", error: err.message });
    }
};

// Refresh Access Token
export const refreshAccessToken = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ message: "Unauthorized. Please login again." });

    try {
        const decoded = verifyRefreshToken(refreshToken);
        if (!decoded) return res.status(403).json({ message: "Invalid refresh token. Please login again." });
        console.log(decoded.id);

        const userProfile = await User.findById(decoded.id);
        if (!userProfile) return res.status(404).json({ message: "User not found" });

        const auth = await Auth.findById(userProfile.authId);
        if (!auth) return res.status(404).json({ message: "Auth record not found" });

        const newAccessToken = generateAccessToken(userProfile);

        setAuthCookies(res, newAccessToken, refreshToken);

        return res.status(200).json({
            status: true,
            message: `${userProfile.role} token refreshed`,
        });

    } catch (err) {
        res.status(500).json({ message: "Failed to refresh token", error: err.message });
    }
};

// Request Login OTP for Login with OTP instead of password
export const requestLoginOtp = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        let user = await Auth.findOne({ email });
        if (!user || !user.isVerified) {
            return res.status(404).json({ message: "User not found or not verified" });
        }

        // Prevent duplicate OTP requests within the validity period
        if (user.otpExpires && user.otpExpires > Date.now()) {
            return res.status(400).json({ message: "OTP already sent. Please wait 10 minutes before requesting a new one." });
        }

        // Generate OTP
        const otp = crypto.randomInt(100000, 999999).toString();
        const salt = await bcrypt.genSalt(10);
        user.otp = await bcrypt.hash(otp, salt);
        user.otpExpires = Date.now() + 10 * 60 * 1000; // OTP expires in 10 minutes

        await user.save();

        // Send OTP Email
        await sendLoginOtpEmail(email, otp);

        return res.status(200).json({ status: true, message: "OTP sent. Please verify." });

    } catch (err) {
        console.error("OTP Request Error:", err);
        return res.status(500).json({ status: false, message: "Error requesting OTP", error: err.message });
    }
};

// Resend Login OTP
export const resendLoginOtp = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        let user = await Auth.findOne({ email });
        if (!user || !user.isVerified) {
            return res.status(404).json({ message: "User not found or not verified" });
        }

        // Generate OTP
        const otp = crypto.randomInt(100000, 999999).toString();
        const salt = await bcrypt.genSalt(10);
        user.otp = await bcrypt.hash(otp, salt);
        user.otpExpires = Date.now() + 10 * 60 * 1000; // OTP expires in 10 minutes

        await user.save();

        // Send OTP Email
        await sendLoginOtpEmail(email, otp);

        return res.status(200).json({ status: true, message: "OTP sent. Please verify." });

    } catch (err) {
        console.error("OTP Request Error:", err);
        return res.status(500).json({ status: false, message: "Error requesting OTP", error: err.message });
    }
};

//Verify Login OTP
export const verifyLoginOtp = async (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({ message: "Email and OTP are required" });
    }

    try {
        let user = await Auth.findOne({ email });
        if (!user) return res.status(404).json({ message: "User not found" });

        // Check if OTP has expired
        if (!user.otpExpires || user.otpExpires < Date.now()) {
            return res.status(400).json({ message: "OTP has expired. Please request a new one." });
        }

        // Verify OTP
        const isOtpValid = await bcrypt.compare(otp, user.otp);
        if (!isOtpValid) {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        // Clear OTP fields
        user.otp = null;
        user.otpExpires = null;
        user.otpVerified = true;
        await user.save();

        // Fetch user profile
        let userProfile = await User.findOne({ authId: user._id });
        if (!userProfile) {
            return res.status(400).json({ message: "User profile missing, contact support" });
        }

        // Determine role
        const role = userProfile.role || "user"; // Default to "user" if role is undefined

        // Generate Tokens
        const accessToken = generateAccessToken(userProfile, role);
        const refreshToken = generateRefreshToken(userProfile);

        // Set auth cookies
        setAuthCookies(res, accessToken, refreshToken);

        return res.status(200).json({
            status: true,
            message: `${role} login successful`,
        });

    } catch (err) {
        console.error("OTP Verification Error:", err);
        return res.status(500).json({ status: false, message: "Error verifying OTP", error: err.message });
    }
};


export const logout = (req, res) => {
    try {
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict"
        });

        res.clearCookie("accessToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "Strict"
        });

        res.status(200).json({ message: "Logged out successfully" });
    } catch (err) {
        res.status(500).json({ message: "Error logging out", error: err.message });
    }
}

// forgot password
export const forgotPassword = async (req, res) => {
    const { email } = req.body;

    if (!email) return res.status(400).json({ message: 'Email is required' });

    try {
        // Find Auth record for the given email
        const authUser = await Auth.findOne({ email });
        if (!authUser) return res.status(404).json({ message: 'User not found' });

        // Generate OTP for password reset
        const otp = crypto.randomInt(100000, 999999).toString();
        const salt = await bcrypt.genSalt(10);
        const hashedOtp = await bcrypt.hash(otp, salt);

        // Update OTP and expiration in Auth
        authUser.otp = hashedOtp;
        authUser.otpExpires = Date.now() + 15 * 60 * 1000; // Expires in 15 minutes
        await authUser.save();

        // Send Reset Password Email
        await sendResetPasswordEmail(
            email,
            `${otp}`,
            'Reset Your Password for The One Healthcare'
        );

        return res.status(200).json({ message: 'Email sent. Please verify your OTP.' });
    } catch (err) {
        res.status(500).json({ message: 'Error requesting password reset', error: err.message });
    }
};

// Verify OTP for Password Reset
export const verifyOtp = async (req, res) => {
    const { email, otp } = req.body;

    if (!email || !otp) {
        return res.status(400).json({ message: 'Email and OTP are required' });
    }

    try {
        const authUser = await Auth.findOne({ email });
        if (!authUser) return res.status(404).json({ message: 'User not found' });

        // Check if OTP is expired
        if (authUser.otpExpires < Date.now()) {
            return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
        }

        // Validate OTP
        const isOtpValid = await bcrypt.compare(otp, authUser.otp);
        if (!isOtpValid) return res.status(400).json({ message: 'Invalid OTP' });

        // ✅ Mark OTP as verified
        authUser.otp = null;
        authUser.otpExpires = null;
        authUser.otpVerified = true;
        await authUser.save();

        return res.status(200).json({ message: 'OTP verified successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Error verifying OTP', error: err.message });
    }
};

// Resend OTP for Password Reset
export const resendOtp = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ message: "Email is required" });
    }

    try {
        const authUser = await Auth.findOne({ email });
        if (!authUser) return res.status(404).json({ message: 'User not found' });

        // Generate OTP        
        const otp = crypto.randomInt(100000, 999999).toString();
        const salt = await bcrypt.genSalt(10);
        authUser.otp = await bcrypt.hash(otp, salt);
        authUser.otpExpires = Date.now() + 10 * 60 * 1000; // OTP expires in 10 minutes
        await authUser.save();

        // Send OTP Email
        await sendResetPasswordEmail(email, otp, 'Reset Your Password for The One Healthcare');

        return res.status(200).json({ status: true, message: "OTP sent. Please verify." });
    } catch (err) {
        res.status(500).json({ message: 'Error resending OTP', error: err.message });
    }
}

// Reset Password if OTP is verified
export const resetPassword = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        const authUser = await Auth.findOne({ email });
        if (!authUser) return res.status(404).json({ message: 'User not found' });


        if (!authUser.otpVerified) {
            return res.status(400).json({ message: "OTP verification is required before resetting password." });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        authUser.password = hashedPassword;
        authUser.otpVerified = false;
        await authUser.save();

        await sendResetPasswordSuccessEmail(
            email,
            'Password Changed Successfully for The One Healthcare',
            'Your password has been successfully changed. If this was not you, please contact support immediately.'
        );

        return res.status(200).json({ message: 'Password reset successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Error resetting password', error: err.message });
    }
};
