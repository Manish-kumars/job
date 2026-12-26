const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    role: {
        type: String,
        enum: ['seeker', 'recuriter', 'admin'],
        default: 'seeker'
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    otp: {
        type: String,
        select: false
    },
    otpExpires: {
        type: Date,
        select: false
    },
    otpPurpose: {
        type: String,
        enum: ['register', 'reset'],
        select: false
    },
    phone: String,
    location: String,
    heading: String,
    skills: [String],
    experience: String,
    profilephoto: {
        url: String,
        publicId: String
    },
    resume: {
        url: String,
        publicId: String
    },
   refreshToken: {
    type: String,
    select: false
},
    companyname: String,
    companywebsite: String,
    companyDescription: String
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);