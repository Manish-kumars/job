const express = require('express');

const router = express.Router();

const protect = require('../middleware/authmiddleware');

const allowRoles = require('../middleware/rolemiddleware');

const {
    saveJob,
    getSavedJobs,
    removeSavedJob
} = require('../controllers/savedJobController');


router.get(
    '/',
    protect,
    allowRoles('seeker'),
    getSavedJobs
);

router.post(
    '/:jobId',
    protect,
    allowRoles('seeker'),
    saveJob
);

router.delete(
    '/:jobId',
    protect,
    allowRoles('seeker'),
    removeSavedJob
);

module.exports = router;