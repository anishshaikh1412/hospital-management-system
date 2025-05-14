/* eslint-disable security/detect-object-injection */
import UserDetails from "../models/userDetailsSchema.js";
import User from "../models/userSchema.js";

export const getMyProfile = async (req, res) => {
  try {
    const { userId } = req;

    const user = await User.findById(userId)
      .select("-createdAt -updatedAt -__v -authId -userDetailsId")
      .lean();

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      message: "User profile retrieved successfully",
      data: user,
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

export const getFullProfile = async (req, res) => {
  try {
    const { userId } = req;

    const user = await User.findById(userId)
      .select("-createdAt -updatedAt -__v -authId")
      .lean();

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const userDetails = user.userDetailsId
      ? await UserDetails.findById(user.userDetailsId)
          .select("-createdAt -updatedAt -__v -userId")
          .lean()
      : {};

    const fullProfile = {
      ...user,
      ...userDetails,
    };

    res.status(200).json({
      success: true,
      message: "Full user profile retrieved successfully",
      data: fullProfile,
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

export const updateProfile = async (req, res) => {
  try {
    const { userId } = req;
    const updates = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const userFields = [
      "name",
      "phoneNumber",
      "specialization",
      "department",
      "photo",
    ];
    const userDetailsFields = [
      "dob",
      "address",
      "city",
      "state",
      "district",
      "bio",
      "education",
      "experiences",
      "pinCode",
    ];

    const userUpdates = {};
    const userDetailsUpdates = {};

    Object.keys(updates).forEach((key) => {
      if (userFields.includes(key)) {
        userUpdates[key] = updates[key];
      } else if (userDetailsFields.includes(key)) {
        userDetailsUpdates[key] = updates[key];
      }
    });

    if (
      Object.keys(userUpdates).length === 0 &&
      Object.keys(userDetailsUpdates).length === 0
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message: "No valid fields provided for update",
        });
    }

    let userDetailsId = user.userDetailsId;

    if (Object.keys(userDetailsUpdates).length > 0) {
      const userDetails = await UserDetails.findOneAndUpdate(
        { userId },
        { $set: userDetailsUpdates },
        { new: true, upsert: true },
      );
      userDetailsId = userDetails._id;
    }

    if (
      Object.keys(userUpdates).length > 0 ||
      userDetailsId !== user.userDetailsId
    ) {
      userUpdates.userDetailsId = userDetailsId;
      await User.findByIdAndUpdate(
        userId,
        { $set: userUpdates },
        { new: true },
      );
    }

    res
      .status(200)
      .json({ success: true, message: "Profile updated successfully" });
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
