const User = require('../models/User');

const Job = require('../models/Job');

const Application = require('../models/Application');


// DASHBOARD STATISTICS
const getStats = async (req, res) => {

    try {

        const users = await User.countDocuments();

        const seekers = await User.countDocuments({
            role: 'seeker'
        });

        const recruiters = await User.countDocuments({
            role: 'recruiter'
        });

        const jobs = await Job.countDocuments();

        const applications = await Application.countDocuments();

        res.status(200).json({

            users,
            seekers,
            recruiters,
            jobs,
            applications

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// GET ALL USERS
const getAllUsers = async (req, res) => {

    try {

        const users = await User.find().select('-password');

        res.status(200).json({ users });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// CHANGE USER ROLE
const updateUserRole = async (req, res) => {

    try {

        const { role } = req.body;

        if (!['seeker', 'recruiter', 'admin'].includes(role)) {

            return res.status(400).json({
                message: 'Invalid role'
            });

        }

        const user = await User.findByIdAndUpdate(

            req.params.id,

            { role },

            { new: true, runValidators: true }

        ).select('-password');

        if (!user) {

            return res.status(404).json({
                message: 'User not found'
            });

        }

        res.status(200).json({

            message: 'Role updated',

            user

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


module.exports = {
    getStats,
    getAllUsers,
    updateUserRole
};