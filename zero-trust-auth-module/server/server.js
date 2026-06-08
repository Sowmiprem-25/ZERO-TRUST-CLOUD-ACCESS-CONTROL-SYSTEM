require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const cloudRoutes = require('./routes/cloudRoutes');
const logRoutes = require('./routes/logRoutes');
const { logActivity } = require('./middleware/logMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Security & Utility Middleware ────────────────────────────────────────────
app.use(cors({
    origin: '*', // In production, restrict to your frontend domain
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security headers (basic Zero-Trust hardening)
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
});

// Attach Logging System
app.use(logActivity);

// ─── Serve Static Frontend ────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '..', 'client')));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/', authRoutes);
app.use('/api', resourceRoutes);
app.use('/api', cloudRoutes);
app.use('/api/logs', logRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Zero-Trust Auth Module is running.',
        timestamp: new Date().toISOString(),
    });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found.' });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('[Unhandled Error]', err.stack);
    res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ─── Connect to MongoDB & Start Server ───────────────────────────────────────
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB connected successfully.');
        app.listen(PORT, () => {
            console.log(`🚀 Zero-Trust Auth Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB connection failed:', err.message);
        process.exit(1);
    });
