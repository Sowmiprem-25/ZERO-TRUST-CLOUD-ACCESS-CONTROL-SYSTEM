const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
    userId: { type: String, default: 'Anonymous' },
    role: { type: String, default: 'guest' },
    action: { type: String, required: true },
    resource: { type: String, required: true },
    ipAddress: { type: String, required: true },
    status: { type: String, enum: ['Allowed', 'Denied'], required: true },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Log', logSchema);
