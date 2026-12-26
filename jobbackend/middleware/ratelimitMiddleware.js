const {rateLimit}=require('express-rate-limit');
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    limit: 100,              
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        message: 'Too many requests, please try again later.'
    }
});
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    limit: 10,                
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        message: 'Too many attempts, please try again after 15 minutes.'
    }
});
const otpLimiter = rateLimit({
    windowMs: 6 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
        const resetTime = req.rateLimit?.resetTime;
        const retryAfterSeconds = resetTime
            ? Math.max(1, Math.ceil((new Date(resetTime).getTime() - Date.now()) / 1000))
            : 6 * 60;
        const minutes = Math.ceil(retryAfterSeconds / 60);
        res.set('Retry-After', String(retryAfterSeconds));
        return res.status(429).json({
            message: `Too many OTP requests. Please wait ${minutes} minute${minutes === 1 ? '' : 's'} before trying again.`,
            retryAfterSeconds
        });
    }
});
module.exports = { apiLimiter, authLimiter, otpLimiter };