const express = require('express');

const router = express.Router();

const protect = require('../middleware/authmiddleware');

const allowRoles = require('../middleware/rolemiddleware');

const {
    getStats,
    getAllUsers,
    updateUserRole
} = require('../controllers/admincontroller');


router.use(protect, allowRoles('admin'));

router.get('/stats', getStats);

router.get('/users', getAllUsers);

router.patch('/users/:id/role', updateUserRole);

module.exports = router;