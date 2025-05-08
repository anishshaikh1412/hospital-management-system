import express from "express";
import {
  register,
  login,
  requestLoginOtp,
  resendLoginOtp,
  verifyLoginOtp,
  confirmRegistration,
  logout,
  forgotPassword,
  resetPassword,
  verifyOtp,
  refreshAccessToken,
  resendOtp,
} from '../controllers/authController.js';

import { authLimiter } from "../middleware/rateLimit/rateLimiter.js";
import { validateBody } from "../middleware/validations/zodValidator.js";
import {
  registerSchema,
  loginSchema,
  emailOnlySchema,
  otpSchema,
  resetPasswordSchema,
} from "../middleware/validations/authSchemas.js";

const router = express.Router();
router.use(authLimiter);

router.post("/register", validateBody(registerSchema), register);
router.post("/confirm-registration", validateBody(otpSchema), confirmRegistration);
router.post("/login", validateBody(loginSchema), login);
router.post("/refresh-token", refreshAccessToken);
router.post("/logout", logout);

router.post("/request-login-otp", validateBody(emailOnlySchema), requestLoginOtp);
router.post("/resend-login-otp", validateBody(emailOnlySchema), resendLoginOtp);
router.post("/verify-login-otp", validateBody(otpSchema), verifyLoginOtp);

router.post("/forgot-password", validateBody(emailOnlySchema), forgotPassword);
router.post("/resend-reset-password-otp", validateBody(emailOnlySchema), resendOtp);
router.post("/verify-reset-password-otp", validateBody(otpSchema), verifyOtp);
router.post("/reset-password", validateBody(resetPasswordSchema), resetPassword);

export default router;
