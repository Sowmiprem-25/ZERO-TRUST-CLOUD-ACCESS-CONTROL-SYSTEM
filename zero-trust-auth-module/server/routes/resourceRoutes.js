const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const User = require('../models/userModel');

// ─── ADMIN ROUTES ────────────────────────────────────────────────────────────

// @desc    Admin: Create new user
// @route   POST /api/admin/create-user
// @access  Protected / Admin only
router.post('/admin/create-user', protect, authorizeRoles('admin'), async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        let userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'User already exists' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: role || 'user'
        });

        res.status(201).json({
            success: true,
            message: 'User created by admin successfully.',
            user: { id: user._id, name: user.name, role: user.role }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error creating user' });
    }
});

// @desc    Admin: View logs
// @route   GET /api/admin/logs
// @access  Protected / Admin only
router.post('/admin/logs', protect, authorizeRoles('admin'), (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Admin log data retrieved successfully.',
        logs: [
            { id: 1, action: "User Login", user: "alice@example.com", timestamp: new Date() },
            { id: 2, action: "Resource Access", user: "bob@example.com", timestamp: new Date() }
        ]
    });
});

// @desc    Admin: View logs (GET method)
// @route   GET /api/admin/logs
// @access  Protected / Admin only
router.get('/admin/logs', protect, authorizeRoles('admin'), (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Admin log data retrieved successfully.',
        logs: [
            { id: 1, action: "User Login", user: "alice@example.com", timestamp: new Date() },
            { id: 2, action: "Resource Access", user: "bob@example.com", timestamp: new Date() }
        ]
    });
});


// ─── USER ROUTES ─────────────────────────────────────────────────────────────

// @desc    User: Access Profile Data
// @route   GET /api/user/profile
// @access  Protected / Admin, User
router.get('/user/profile', protect, authorizeRoles('admin', 'user'), (req, res) => {
    res.status(200).json({
        success: true,
        message: 'User profile accessed successfully.',
        profile: {
            name: req.user.name,
            email: req.user.email,
            role: req.user.role,
            memberSince: req.user.createdAt
        }
    });
});

// @desc    User: Access User specific data
// @route   GET /api/user/data
// @access  Protected / Admin, User
router.get('/user/data', protect, authorizeRoles('admin', 'user'), (req, res) => {
    res.status(200).json({
        success: true,
        message: 'User specific cloud data retrieved successfully.',
        data: {
            storageUsed: '15 GB',
            filesCount: 120,
            activeServices: ['Cloud Compute', 'Database Hosting']
        }
    });
});


// ─── PUBLIC ROUTES ───────────────────────────────────────────────────────────

// @desc    Guest: View public info
// @route   GET /api/public/info
// @access  Public (or Protected but allowed for Guest, User, Admin)
// Setting it to protected with all roles allowed to demonstrate RBAC for the Guest account logic
router.get('/public/info', protect, authorizeRoles('admin', 'user', 'guest'), (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Public cloud resources accessed successfully.',
        info: {
            cloudStatus: 'Operational',
            currentVersion: '1.0.4',
            uptime: '99.98%'
        }
    });
});

module.exports = router;
