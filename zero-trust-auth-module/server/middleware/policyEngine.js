const PolicyLog = require('../models/policyLogModel');

const evaluatePolicy = (resource) => {
    return async (req, res, next) => {
        const user = req.user;
        // Determine client IP
        const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown';

        let decision = 'Denied';
        let reason = 'Access to resource not permitted by default posture.';

        // 1. Context Policy: Time-based restriction example
        // (Just as a Zero-Trust example, say maintenance or backup windows occur midnight to 1AM)
        const currentHour = new Date().getHours();
        const duringMaintenance = (currentHour === 0);

        if (duringMaintenance && user.role !== 'admin') {
            reason = 'Policy violation detected: Resource access is locked during nightly maintenance window (00:00 - 01:00).';
        } else {
            // 2. Resource Policy check
            if (user.role === 'admin') {
                decision = 'Allowed';
                reason = 'Admin full access policy.';
            } else if (user.role === 'user') {
                if (resource === 'cloud/files' || resource === 'cloud/services' || resource === 'cloud/upload') {
                    decision = 'Allowed';
                    reason = 'User standard resource access policy.';
                } else if (resource === 'cloud/database') {
                    decision = 'Allowed';
                    reason = 'User limited database access policy.';
                }
            } else if (user.role === 'guest') {
                reason = 'Policy violation detected: Guest accounts lack clearance for protected resources.';
            }
        }

        // 3. Log the decision
        try {
            await PolicyLog.create({
                userEmail: user.email,
                role: user.role,
                resource: resource,
                action: decision,
                reason: reason,
                ipAddress: clientIp
            });
        } catch (err) {
            console.error('[Policy Engine] Failed to log decision:', err.message);
        }

        // 4. Enforce decision
        if (decision === 'Allowed') {
            console.log(`[Zero-Trust Engine] ALLOWED: ${user.email} -> ${resource}`);
            req.policyContext = { reason };
            next();
        } else {
            console.warn(`[Zero-Trust Engine] BLOCKED: ${user.email} -> ${resource} | Reason: ${reason}`);
            return res.status(403).json({
                status: 'denied',
                message: reason
            });
        }
    };
};

module.exports = { evaluatePolicy };
