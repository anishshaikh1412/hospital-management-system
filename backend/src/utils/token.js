import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

//  Generate Access Token (Short-Lived)
export const generateAccessToken = (user, userRole) => {
    return jwt.sign(
        { id: user._id, role: user.role || userRole },
        process.env.ACCESS_SECRET_KEY,
        { expiresIn: "1d" }  // Shorter lifespan (1 day) 
    );
};

//  Generate Refresh Token (Long-Lived)
export const generateRefreshToken = (user) => {
    return jwt.sign(
        { id: user._id },
        process.env.REFRESH_SECRET_KEY, 
        { expiresIn: "7d" } // Longer lifespan (7 days)
    );
};

//  Verify Access Token
export const verifyAccessToken = (token) => {
    try {
        return jwt.verify(token, process.env.ACCESS_SECRET_KEY);
    } catch (error) {
        return null; // Invalid token
    }
};

// Verify Refresh Token
export const verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, process.env.REFRESH_SECRET_KEY);
    } catch (error) {
        return null; // Invalid refresh token
    }
};
