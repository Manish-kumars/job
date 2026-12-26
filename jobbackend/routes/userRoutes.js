const express = require('express');

const router = express.Router();

const protect = require('../middleware/authmiddleware');

const upload = require('../middleware/uploadmiddleware');

const {
    updateProfile,
    uploadProfilePhoto,
    uploadResume
} = require('../controllers/userController');


router.patch('/profile', protect, updateProfile);

router.post(
    '/profile-photo',
    protect,
    upload.single('file'),
    uploadProfilePhoto
);

router.post(
    '/resume',
    protect,
    upload.single('file'),
    uploadResume
);

module.exports = router;