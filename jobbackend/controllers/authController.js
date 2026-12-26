const User = require('../model/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { generateotp, hashotp } = require('../utils/otp');
const emailQueue = require('../queues/emailQueue');
const { redisClient } = require('../config/redis');
const crypto = require('crypto');
const OTP_EXPIRY_MS = 10 * 60 * 1000;
const PENDING_REG_TTL_SEC = 10 * 60;
const pendingKey = (email) => `pending:register:${email}`;
const hashtoken = (token) => {
    return crypto.createHash('sha256').update(token).digest('hex');
}

const generateaccesstoken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '15m' });
}
const generateRefreshtoken = (id) => {
    return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, { expiresIn: '7d' });
}
const isProd = process.env.NODE_ENV === 'production';
const setAuthCookies = (res, accessToken, refreshToken) => {
    res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'none' : 'lax',
        maxAge: 15 * 60 * 1000
    });
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'none' : 'lax',
        path: '/api/auth',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
};

const clearAuthCookies = (res) => {
    res.clearCookie('accessToken', {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'none' : 'lax',
    });
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'none' : 'lax',
        path: '/api/auth'
    });
};

// POST /api/auth/register
const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        if (role && !['seeker', 'recruiter'].includes(role)) {
            return res.status(400).json({
                message: 'Role does not exist'
            });
        }

        const normalizedEmail = email.toLowerCase();
        const existinguser = await User.findOne({ email: normalizedEmail });

        if (existinguser) {
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        const hashpass = await bcrypt.hash(password, 12);
        const otp = generateotp();

        const pendingData = {
            name,
            email: normalizedEmail,
            password: hashpass,
            role: role || 'seeker',
            otp: hashotp(otp),
            otpExpires: Date.now() + OTP_EXPIRY_MS
        };

        await redisClient.set(
            pendingKey(normalizedEmail),
            JSON.stringify(pendingData),
            { EX: PENDING_REG_TTL_SEC }
        );

        await emailQueue.add('send-register-otp', {
            to: normalizedEmail,
            subject: 'Verify your Job Portal account',
            html: `
        <h2>Welcome, ${name}!</h2>
        <p>Your account verification OTP is:</p>
        <h1 style="letter-spacing: 4px;">${otp}</h1>
        <p>This OTP expires in 10 minutes. Do not share it with anyone.</p>
    `
        });

        return res.status(201).json({
            message: 'OTP sent to your email. Please verify to complete registration.'
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// POST /api/auth/verify-otp
const verifyregsiterotp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                message: 'Email and OTP are required'
            });
        }

        const normalizedEmail = email.toLowerCase();
        const rawPending = await redisClient.get(pendingKey(normalizedEmail));

        if (!rawPending) {
            return res.status(400).json({
                message: 'No pending registration found or OTP expired. Please register again.'
            });
        }

        const pending = JSON.parse(rawPending);

        if (pending.otpExpires < Date.now()) {
            await redisClient.del(pendingKey(normalizedEmail));
            return res.status(400).json({
                message: 'OTP expired. Please register again or request a new OTP.'
            });
        }

        if (hashotp(otp) !== pending.otp) {
            return res.status(400).json({
                message: 'Invalid OTP'
            });
        }

        const existinguser = await User.findOne({ email: normalizedEmail });
        if (existinguser) {
            await redisClient.del(pendingKey(normalizedEmail));
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        const user = await User.create({
            name: pending.name,
            email: pending.email,
            password: pending.password,
            role: pending.role,
            isVerified: true
        });

        const accessToken = generateaccesstoken(user._id);
        const refreshToken = generateRefreshtoken(user._id);

        user.refreshToken = hashtoken(refreshToken);
        await user.save();
        await redisClient.del(pendingKey(normalizedEmail));
        setAuthCookies(res, accessToken, refreshToken);

        return res.status(200).json({
            message: 'Email verified successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// POST /api/auth/resend-otp
const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Email is required'
            });
        }

        const normalizedEmail = email.toLowerCase();
        const rawPending = await redisClient.get(pendingKey(normalizedEmail));

        if (!rawPending) {
            return res.status(400).json({
                message: 'No pending registration found or it expired. Please register again.'
            });
        }

        const pending = JSON.parse(rawPending);
        const otp = generateotp();
        pending.otp = hashotp(otp);
        pending.otpExpires = Date.now() + OTP_EXPIRY_MS;

        await redisClient.set(
            pendingKey(normalizedEmail),
            JSON.stringify(pending),
            { EX: PENDING_REG_TTL_SEC }
        );

        await emailQueue.add('send-register-otp', {
            to: pending.email,
            subject: 'Verify your Job Portal account',
            html: `
        <h2>Welcome, ${pending.name}!</h2>
        <p>Your account verification OTP is:</p>
        <h1 style="letter-spacing: 4px;">${otp}</h1>
        <p>This OTP expires in 10 minutes. Do not share it with anyone.</p>
    `
        });

        return res.status(200).json({
            message: 'New OTP sent to your email'
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// POST /api/auth/login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are mandatory'
            });
        }

        const user = await User.findOne({ email: email.toLowerCase() })
            .select('+password');

        if (!user) {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid email or password'
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                message: 'Please verify your email before logging in'
            });
        }
        const accessToken = generateaccesstoken(user._id);
        const refreshtoken = generateRefreshtoken(user._id);
        user.refreshToken = hashtoken(refreshtoken);
        await user.save();

        setAuthCookies(res, accessToken, refreshtoken);

        return res.status(200).json({
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

const refreshAccessToken = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;
        if (!token) {
            return res.status(401).json({
                message: 'no refresh token'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('+refreshToken');
        if (!user || !user.refreshToken || user.refreshToken !== hashtoken(token)) {
            clearAuthCookies(res);
            return res.status(401).json({
                message: 'Invalid refresh token'
            });
        }

        const newAccessToken = generateaccesstoken(user._id);
        const newRefreshToken = generateRefreshtoken(user._id);
        user.refreshToken = hashtoken(newRefreshToken);
        await user.save();
        setAuthCookies(res, newAccessToken, newRefreshToken);
        return res.status(200).json({
            message: 'Token refreshed'
        });

    } catch (error) {
        clearAuthCookies(res);
        return res.status(401).json({
            message: 'Refresh token expired or invalid'
        });
    }
}







const logout = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;
        if (token) {
            await User.findOneAndUpdate(
                { refreshToken: hashtoken(token) },
                { $unset: { refreshToken: 1 } }
            );
        }
    } catch (error) {

    }
    clearAuthCookies(res);
    return res.status(200).json({
        message: 'logged out successfully'
    });
};

// POST /api/auth/forgot-password
const forgotpassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Email is required'
            });
        }

        const user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            return res.status(200).json({
                message: 'If that email exists, a password reset OTP has been sent.'
            });
        }

        const otp = generateotp();
        user.otp = hashotp(otp);
        user.otpExpires = new Date(Date.now() + OTP_EXPIRY_MS);
        user.otpPurpose = 'reset';
        await user.save();

        await emailQueue.add('send-register-otp', {
            to: user.email,
            subject: 'Verify your Job Portal account',
            html: `
        <h2>Welcome, ${user.name}!</h2>
        <p>Your account verification OTP is:</p>
        <h1 style="letter-spacing: 4px;">${otp}</h1>
        <p>This OTP expires in 10 minutes. Do not share it with anyone.</p>
    `
        });

        return res.status(200).json({
            message: 'If that email exists, a password reset OTP has been sent.'
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// POST /api/auth/reset-password
const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                message: 'Email, OTP, and new password are required'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        const user = await User.findOne({ email: email.toLowerCase() })
            .select('+otp +otpExpires +otpPurpose');

        if (!user || user.otpPurpose !== 'reset' || !user.otp || !user.otpExpires) {
            return res.status(400).json({
                message: 'Invalid request'
            });
        }

        if (user.otpExpires < Date.now()) {
            return res.status(400).json({
                message: 'OTP expired. Please request a new one.'
            });
        }

        if (hashotp(otp) !== user.otp) {
            return res.status(400).json({
                message: 'Invalid OTP'
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);
        user.otp = undefined;
        user.otpExpires = undefined;
        user.otpPurpose = undefined;
        user.refreshToken = undefined;
        await user.save();
        clearAuthCookies(res);

        return res.status(200).json({
            message: 'Password reset successful. You can now log in.'
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    register,
    verifyregsiterotp,
    resendOTP,
    login,
    refreshAccessToken,
    logout,
    forgotpassword,
    resetPassword
};