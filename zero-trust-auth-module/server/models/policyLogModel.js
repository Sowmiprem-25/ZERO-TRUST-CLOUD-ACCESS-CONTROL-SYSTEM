const mongoose = require('mongoose');

const policyLogSchema = new mongoose.Schema({
    userEmail: { type: String, required: true },
    role: { type: String, required: true },
    resource: { type: String, required: true },
    action: { type: String, enum: ['Allowed', 'Denied'], required: true },
    reason: { type: String, required: true },
    ipAddress: { type: String },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PolicyLog', policyLogSchema);
