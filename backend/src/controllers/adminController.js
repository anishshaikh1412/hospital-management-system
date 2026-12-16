import jwt from "jsonwebtoken";

import Auth from "../models/authSchema.js";
import FeeConfig from "../models/feeConfigSchema.js";
import UserDetails from "../models/userDetailsSchema.js";
import User from "../models/userSchema.js";
import { sendRegistrationInviteEmail } from "../services/emailService.js";

// Admin adds the user to the database
export const addUser = async (req, res) => {
  const { email, role } = req.body;
  try {
    const existingAuth = await Auth.findOne({ email });
    if (existingAuth) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    const registrationToken = jwt.sign(
      { email, role },
      process.env.ACCESS_SECRET_KEY,
      { expiresIn: "1h" },
    );

    const registrationLink = `${process.env.FRONTEND_URL}/auth/register?token=${registrationToken}`;
    await sendRegistrationInviteEmail(email, role, registrationLink);

    res
      .status(200)
      .json({ success: true, message: "Invitation sent successfully" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// Admin updates the user details
export const updateUser = async (req, res) => {
  const userId = req.params.id || req.query.id;
  console.log("Updating user with ID:", userId);
  const {
    name,
    email,
    phoneNumber,
    specialization,
    department,
    role,
    ...rest
  } = req.body;

  try {
    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    user.name = name;
    user.email = email;
    user.phoneNumber = phoneNumber;
    user.specialization = specialization;
    user.department = department;
    user.role = role;
    Object.assign(user, rest); // Update any additional fields

    await user.save();

    res
      .status(200)
      .json({ success: true, message: "User updated successfully" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};
// Admin deletes the user from the database
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params || req.query;

    if (!id) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    // Delete associated Auth and UserDetails documents
    await Auth.findByIdAndDelete(user.authId);
    await UserDetails.findByIdAndDelete(user.userDetailsId);
    await User.findByIdAndDelete(id);

    res
      .status(200)
      .json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// get all users from the database with pagination
export const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    let limit = Math.max(parseInt(req.query.limit) || 10, 1);
    limit = Math.min(limit, 100);

    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy || "createdAt";
    const order = req.query.order === "desc" ? -1 : 1;

    const { search, role } = req.query;

    const filter = {};

    if (search && search.trim()) {
      filter.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
        { phoneNumber: { $regex: search, $options: "i" } },
      ];
    }

    if (role && role.trim()) {
      filter.role = role.trim();
    }

    const users = await User.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ [sortBy]: order })
      .select("-password -otp -otpExpires")
      .lean();

    const totalUsers = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit),
      currentPage: page,
      users,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// Admin gets the user details
export const getUser = async (req, res) => {
  try {
    const userId = req.params.id || req.query.id;

    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }

    // Fetch user details
    const user = await User.findById(userId)
      .select("-__v -createdAt -updatedAt")
      .lean();

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const authDetails = await Auth.findById(user.authId)
      .select(
        "-password -otp -otpExpires -otpVerified -__v -createdAt -updatedAt",
      )
      .lean();

    if (!authDetails) {
      return res
        .status(404)
        .json({ success: false, message: "Auth details not found" });
    }

    const userDetails = await UserDetails.findById(user.userDetailsId)
      .select("-__v -createdAt -updatedAt ")
      .lean();

    const userInfo = {
      ...user, // Basic User data
      ...authDetails, // Authentication details
      ...userDetails, // Extended User details
    };

    return res.status(200).json({
      success: true,
      message: "User details fetched successfully",
      user: userInfo,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// Admin updates user verification status
export const updateUserVerification = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const authUser = await Auth.findById(user.authId);
    if (!authUser) {
      return res
        .status(404)
        .json({ success: false, message: "Auth details not found" });
    }

    // Update user verification status
    const updatedAuth = await Auth.findByIdAndUpdate(
      user.authId,
      { isVerified: !authUser.isVerified },
      { new: true }, // Return updated document
    ).select("email isVerified"); // Select only necessary fields

    return res.status(200).json({
      success: true,
      message: `User verification status updated to ${updatedAuth.isVerified ? "Verified" : "Unverified"}`,
      user: updatedAuth,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

//get user stats with role count
export const getUserStats = async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
        },
      },
    ]);

    // Convert array into a key-value object
    const userCounts = stats.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      totalUsers: stats.reduce((sum, curr) => sum + curr.count, 0),
      totalDoctors: userCounts["doctor"] || 0,
      totalAdmins: userCounts["admin"] || 0,
      totalReceptionists: userCounts["receptionist"] || 0,
      totalPharmacists: userCounts["pharmacist"] || 0,
      totalLabTechnicians: userCounts["labtechnician"] || 0,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// get all the fees of visit Types by admin
export const getFees = async (req, res) => {
  try {
    const fees = await FeeConfig.find();
    res.status(200).json({ success: true, fees });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// get fees by VisitType
export const getFeeByVisitType = async (req, res) => {
  try {
    const { visitType } = req.params;
    const fee = await FeeConfig.findOne({ visitType });
    if (!fee) {
      return res.status(404).json({ success: false, message: "Fee not found" });
    }

    res.status(200).json({ success: true, data: fee });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};

// update or add the fees of visit Types by admin
export const upsertFee = async (req, res) => {
  try {
    const { visitType, amount } = req.body;

    const updated = await FeeConfig.findOneAndUpdate(
      { visitType },
      {
        visitType,
        amount,
        lastUpdatedAt: new Date(),
      },
      { new: true, upsert: true, runValidators: true },
    );

    res.status(200).json({
      success: true,
      message: "Fee configuration updated",
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};
