const mongoose = require('mongoose');

const VisitorAnalyticsSchema = new mongoose.Schema({
    // Unique session identifier (sparse: legacy documents recorded before
    // session tracking existed have no sessionId and must not break the index)
    sessionId: {
        type: String,
        unique: true,
        sparse: true
    },
    // User identification
    ipAddress: {
        type: String,
        required: true,
        index: true
    },
    userAgent: String,
    // Session tracking
    pages: [{
        path: String,
        title: String,
        enteredAt: { type: Date, default: Date.now },
        exitedAt: Date,
        timeSpent: Number // in seconds
    }],
    firstVisit: {
        type: Date,
        default: Date.now,
        index: true
    },
    lastVisit: {
        type: Date,
        default: Date.now,
        index: true
    },
    totalSessionDuration: {
        type: Number,
        default: 0 // in seconds
    },
    pageViewCount: {
        type: Number,
        default: 1
    },
    isActive: {
        type: Boolean,
        default: true
    },
    // Additional info
    lat: Number,
    lng: Number,
    state: String,
    city: String,
    area: String,
    country: { type: String, default: 'India' },
    source: {
        type: String,
        enum: ['direct', 'organic', 'referral', 'social'],
        default: 'direct'
    },
    device: {
        type: String,
        enum: ['mobile', 'tablet', 'desktop'],
        default: 'desktop'
    },
    // Legacy fields for compatibility
    path: String,
    userName: String,
    userEmail: String,
    userType: String
}, {
    timestamps: true
});

// Indexes for efficient queries (sessionId already indexed via unique+sparse above)
VisitorAnalyticsSchema.index({ firstVisit: -1 });
VisitorAnalyticsSchema.index({ lastVisit: -1 });
VisitorAnalyticsSchema.index({ createdAt: -1 });
VisitorAnalyticsSchema.index({ ipAddress: 1, userAgent: 1 });

module.exports = mongoose.model('VisitorAnalytics', VisitorAnalyticsSchema);
