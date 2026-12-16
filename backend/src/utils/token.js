import dotenv from "dotenv";
import jwt from "jsonwebtoken";

dotenv.config();

//  Generate Access Token (Short-Lived)
export const generateAccessToken = (user, userRole) => {
  return jwt.sign(
    { id: user._id, role: user.role || userRole },
    process.env.ACCESS_SECRET_KEY,
    { expiresIn: "1d" }, // Shorter lifespan (1 day)
  );
};

//  Generate Refresh Token (Long-Lived)
export const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.REFRESH_SECRET_KEY,
    { expiresIn: "7d" }, // Longer lifespan (7 days)
  );
};

//  Verify Access Token
export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.ACCESS_SECRET_KEY);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return { expired: true }; // Token expired
    }
    return undefined; // Invalid token
  }
};

// Verify Refresh Token
export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.REFRESH_SECRET_KEY);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return { expired: true }; // Refresh token expired
    }
    return undefined; // Invalid refresh token
  }
};
