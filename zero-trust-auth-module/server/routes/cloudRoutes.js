const express = require('express');
const router = express.Router();
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { evaluatePolicy } = require('../middleware/policyEngine');
const PolicyLog = require('../models/policyLogModel');

// ─── Zero-Trust Validated Routes ─────────────────────────────────────────────
// JWT Verification Layer happens first
router.use('/cloud', protect);

// Resource policy layer happens second
router.get('/cloud/files', evaluatePolicy('cloud/files'), (req, res) => {
    res.json({
        success: true,
        message: 'Access Granted: Cloud Files Bucket',
        reason: req.policyContext.reason,
        data: ['system_configs.tar', 'user_backups.zip', 'module_docs.pdf']
    });
});

router.post('/cloud/upload', evaluatePolicy('cloud/upload'), (req, res) => {
    const { filename } = req.body;
    if (!filename) {
        return res.status(400).json({ success: false, message: 'Filename is required' });
    }
    res.json({
        success: true,
        message: 'File successfully uploaded to Cloud Files Bucket',
        reason: req.policyContext.reason,
        data: { uploadedFile: filename, timestamp: new Date() }
    });
});

router.get('/cloud/database', evaluatePolicy('cloud/database'), (req, res) => {
    const fullData = { activeConnections: 124, nodeHealth: 'Optimal', dataReplication: true, privateRecords: [{ id: 1, secret: 'x891' }, { id: 2, secret: 'v440' }] };
    const limitedData = { activeConnections: 124, nodeHealth: 'Optimal' };

    // Send data based on role
    const responseData = req.user.role === 'admin' ? fullData : limitedData;

    res.json({
        success: true,
        message: 'Access Granted: Database Terminal',
        reason: req.policyContext.reason,
        data: responseData
    });
});

router.get('/cloud/services', evaluatePolicy('cloud/services'), (req, res) => {
    res.json({
        success: true,
        message: 'Access Granted: Orchestration Services',
        reason: req.policyContext.reason,
        data: ['Authentication Node', 'AI Compute Node', 'Metrics Node']
    });
});

// ─── Dashboard APIs for Admin ────────────────────────────────────────────────
router.get('/policy/logs', protect, authorizeRoles('admin'), async (req, res) => {
    try {
        const logs = await PolicyLog.find().sort({ timestamp: -1 }).limit(100);
        res.json({ success: true, logs });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error fetching policy logs.' });
    }
});

module.exports = router;
