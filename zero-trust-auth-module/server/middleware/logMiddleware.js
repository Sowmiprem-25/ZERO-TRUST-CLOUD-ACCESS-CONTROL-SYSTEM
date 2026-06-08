const Log = require('../models/logModel');

function getActionName(method, url) {
    if (url.includes('/login')) return 'User Login';
    if (url.includes('/register')) return 'User Registration';
    if (url.includes('/cloud/files')) return 'Access Cloud Files';
    if (url.includes('/cloud/upload')) return 'Upload Cloud File';
    if (url.includes('/cloud/database')) return 'Access Database';
    if (url.includes('/cloud/services')) return 'Access Cloud Services';
    if (url.includes('/dashboard')) return 'Access Dashboard';
    if (url.includes('/admin/logs')) return 'View Audit Logs';
    if (url.includes('/admin/create-user')) return 'Admin Create User';
    return `${method} Request`;
}

function logActivity(req, res, next) {
    // We bind to the 'finish' event so we can capture successful/failed status
    // and extract any user info added to req.user by other middlewares.
    res.on('finish', async () => {
        // Exclude static assets or health checks from noise
        if (req.originalUrl.startsWith('/health') || req.originalUrl.includes('.')) {
            return;
        }

        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown';
        const status = (res.statusCode >= 200 && res.statusCode < 400) ? 'Allowed' : 'Denied';
        const action = getActionName(req.method, req.originalUrl);

        const logEntry = {
            userId: req.user ? req.user.id : 'Anonymous',
            role: req.user ? req.user.role : 'guest',
            action: action,
            resource: req.originalUrl,
            ipAddress: ipAddress,
            status: status,
            timestamp: new Date()
        };

        try {
            await Log.create(logEntry);
        } catch (error) {
            console.error('[Logging Middleware] Failed to save log:', error.message);
        }
    });

    next();
}

module.exports = { logActivity };
