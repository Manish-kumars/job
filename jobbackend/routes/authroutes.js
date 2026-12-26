const express = require('express');
const router = express.Router();

const {
    register,
    verifyregsiterotp,
    resendOTP,
    login,
    refreshAccessToken,
    logout,
    forgotpassword,
    resetPassword
} = require('../controllers/authController');
const { authLimiter, otpLimiter } = require('../middleware/ratelimitMiddleware');

router.post('/register', otpLimiter, register);
router.post('/verify-otp', authLimiter, verifyregsiterotp);
router.post('/resend-otp', otpLimiter, resendOTP);
router.post('/login', authLimiter, login);
router.post('/refresh', authLimiter, refreshAccessToken);
router.post('/logout', logout);
router.post('/forgot-password', otpLimiter, forgotpassword);
router.post('/reset-password', authLimiter, resetPassword);

module.exports = router;