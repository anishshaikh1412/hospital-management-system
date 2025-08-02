import rateLimit from "express-rate-limit";

export const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1900, // max 100 requests per IP
  message: "Too many requests, please try again later.",
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // max 10 requests per IP
  message: "Too many requests, please try again later.",
});
