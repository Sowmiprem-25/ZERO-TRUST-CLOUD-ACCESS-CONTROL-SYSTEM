const express = require('express');
const router = express.Router();
const Log = require('../models/logModel');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// @desc    Get all system logs
// @route   GET /api/logs
// @access  Protected / Admin only
router.get('/', protect, authorizeRoles('admin'), async (req, res) => {
    try {
        const logs = await Log.find().sort({ timestamp: -1 }).limit(100);
        res.status(200).json({ success: true, logs });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error retrieving logs' });
    }
});

// @desc    Get system logs for specific user
// @route   GET /api/logs/user/:id
// @access  Protected / Admin only
router.get('/user/:id', protect, authorizeRoles('admin'), async (req, res) => {
    try {
        const { id } = req.params;
        const logs = await Log.find({ userId: id }).sort({ timestamp: -1 }).limit(100);
        res.status(200).json({ success: true, logs });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error retrieving user logs' });
    }
});

// @desc    Get high-risk security alerts
// @route   GET /api/logs/security-alerts
// @access  Protected / Admin only
router.get('/security-alerts', protect, authorizeRoles('admin'), async (req, res) => {
    try {
        // Retrieve mostly denied or potentially high-risk log entries natively
        const alerts = await Log.find({ status: 'Denied' }).sort({ timestamp: -1 }).limit(50);

        let message = 'No immediate threats detected.';
        if (alerts.length > 5) {
            message = `Warning: System indicates ${alerts.length} denied access attempts recently. Possible brute-force or unauthorized traversal attempt.`;
        }

        res.status(200).json({ success: true, alerts, message });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error retrieving security alerts' });
    }
});

module.exports = router;
