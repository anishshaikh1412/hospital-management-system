import express from 'express';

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
import { authLimiter } from '../middleware/rateLimit/rateLimiter.js';
import {
  registerSchema,
  loginSchema,
  emailOnlySchema,
  otpVerificationSchema,
  resetPasswordSchema,
  refreshTokenSchema,
  logoutSchema,
} from '../middleware/validations/authValidation.js';
import { validateBody, validateCookies } from '../middleware/validations/zodValidator.js';

const router = express.Router();
router.use(authLimiter);

router.post('/register', validateBody(registerSchema), register);
router.post(
  '/confirm-registration',
  validateBody(otpVerificationSchema),
  confirmRegistration
);
router.post('/login', validateBody(loginSchema), login);
router.post(
  '/refresh-token',
  validateCookies(refreshTokenSchema),
  refreshAccessToken
);
router.post(
  '/logout',
  validateCookies(logoutSchema, { optional: true }),
  logout
);

router.post(
  '/request-login-otp',
  validateBody(emailOnlySchema),
  requestLoginOtp
);
router.post(
  '/resend-login-otp',
  validateBody(emailOnlySchema),
  resendLoginOtp
);
router.post(
  '/verify-login-otp',
  validateBody(otpVerificationSchema),
  verifyLoginOtp
);

router.post(
  '/forgot-password',
  validateBody(emailOnlySchema),
  forgotPassword
);
router.post(
  '/resend-reset-password-otp',
  validateBody(emailOnlySchema),
  resendOtp
);
router.post(
  '/verify-reset-password-otp',
  validateBody(otpVerificationSchema),
  verifyOtp
);
router.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  resetPassword
);

export default router;