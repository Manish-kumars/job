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
const otpLimiter=rateLimit({
    windowMs:6*60*1000,
    limit:3,
    standardHeaders:'draft-8',
    legacyHeaders:false,
    message:{
        message:'too many attempts pleae try again after 15 minutes. '
    }

});
module.exports = { apiLimiter, authLimiter, otpLimiter };