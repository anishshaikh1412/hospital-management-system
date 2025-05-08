import jwt from "jsonwebtoken";

const errorHandler = (res, error) => {
  if (error.name === "JsonWebTokenError") {
    return res.status(401).json({ success: false, message: "Invalid Token" });
  }
  if (error.name === "TokenExpiredError") {
    return res.status(401).json({ success: false, message: "Token expired" });
  }
  return res.status(500).json({ success: false, message: "Authentication failed" });
};

export const authenticate = async (req, res, next) => {
  try {
    
    const token = req.cookies.accessToken;
    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized - No token provided" });
    }

    const decoded = jwt.verify(token, process.env.ACCESS_SECRET_KEY);
    if (decoded.exp < Date.now().valueOf() / 1000) {
      return res.status(401).json({ success: false, message: "Token expired" });
    }   
   
    req.userId = decoded.id;
    req.role = decoded.role;
    
    next();
  } catch (error) {
    errorHandler(res, error);
  }
};

export const restrict = (...roles) => (req, res, next) => {
  try {
    if (!req.role || !roles.includes(req.role)) {
      return res.status(403).json({ success: false, message: "Not authorized with your role" });
    }

    next();
  } catch (error) {
    res.status(500).json({ success: false, message: "Error verifying role access" });
  }
};


// export const verifyAdminToken = (req, res, next) => {
//   try {
//     // ✅ Extract token from `httpOnly` cookie
//     const token = req.cookies.accessToken;
//     if (!token) {
//       return res.status(401).json({ success: false, message: "No token provided" });
//     }

//     // ✅ Verify token
//     const decoded = jwt.verify(token, process.env.ACCESS_SECRET_KEY);
//     if (decoded.role !== "admin") {
//       return res.status(403).json({ success: false, message: "Not authorized as admin" });
//     }

//     req.admin = decoded;
//     next();
//   } catch (error) {
//     errorHandler(res, error);
//   }
// };
