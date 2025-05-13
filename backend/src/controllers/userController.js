import UserDetails from "../models/UserDetailsSchema.js";
import User from "../models/UserSchema.js";

export const getMyProfile = async (req, res) => {
  try {
    const userId = req.userId;

    let userInfo = undefined;
    const user = await User.findById(userId)
      .select("-createdAt -updatedAt")
      .lean(); // Convert to plain object

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    userInfo = user;

    res.status(200).json({
      success: true,
      message: "User profile retrieved successfully",
      data: userInfo,
    });
  } catch (err) {
    console.error("Error fetching user profile:", err);
    res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
};

export const getFullProfile = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId)
      .select("-createdAt -updatedAt -__v -authId") // Exclude sensitive fields
      .lean();

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const userDetails = await UserDetails.findOne({ _id: user.userDetailsId })
      .select("-createdAt -updatedAt -userId -_id") // Exclude sensitive fields
      .lean();

    // if(!userDetails){
    //   return res.status(404).json({ success: false, message: "User Details not found" });
    // }

    // Merge all data into a single object
    const fullProfile = {
      ...user,
      ...userDetails,
    };

    res.status(200).json({
      success: true,
      message: "Full user profile retrieved successfully",
      data: fullProfile,
    });
  } catch (err) {
    console.error("Error fetching user profile:", err);
    res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.userId; // Extract userId from the request object

    const user = await User.findById(userId)
      .select("-createdAt -updatedAt -__v")
      .lean();

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const allowedUserFields = [
      "name",
      "phoneNumber",
      "specialization",
      "department",
    ];
    const allowedUserDetailsFields = [
      "dob",
      "address",
      "city",
      "state",
      "district",
      "bio",
      "education",
      "experience",
      "pinCode",
    ];

    const userUpdates = {};
    const userDetailsUpdates = {};

    // Separate fields based on allowed lists
    Object.keys(req.body).forEach((key) => {
      if (allowedUserFields.includes(key)) {
        // eslint-disable-next-line security/detect-object-injection
        userUpdates[key] = req.body[key];
      } else if (allowedUserDetailsFields.includes(key)) {
        // eslint-disable-next-line security/detect-object-injection
        userDetailsUpdates[key] = req.body[key];
      } else {
        return res.status(400).json({
          success: false,
          message: `Field '${key}' cannot be updated`,
        });
      }
    });

    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(
        userId,
        { $set: userUpdates },
        { new: true },
      );
    }

    if (Object.keys(userDetailsUpdates).length > 0) {
      await UserDetails.findOneAndUpdate(
        { userId: userId },
        { $set: userDetailsUpdates },
        { new: true, upsert: true },
      );
    }

    res
      .status(200)
      .json({ success: true, message: "Profile updated successfully" });
  } catch (err) {
    console.error("Error updating user profile:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
