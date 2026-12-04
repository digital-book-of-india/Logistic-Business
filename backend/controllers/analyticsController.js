const crypto = require('crypto');
const VisitorAnalytics = require('../models/VisitorAnalytics');

// All date filters use IST (Asia/Kolkata) so "today" matches the site's audience,
// regardless of the server's timezone (usually UTC).
const IST_TIMEZONE = 'Asia/Kolkata';
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const istStartOfToday = () => {
    const ist = new Date(Date.now() + IST_OFFSET_MS);
    ist.setUTCHours(0, 0, 0, 0);
    return new Date(ist.getTime() - IST_OFFSET_MS);
};

const detectDevice = (ua = '') => {
    if (/ipad|tablet|kindle|silk|playbook/i.test(ua)) return 'tablet';
    if (/android(?!.*mobile)/i.test(ua)) return 'tablet';
    if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile|windows phone/i.test(ua)) return 'mobile';
    return 'desktop';
};

const detectSource = (referrer = '') => {
    if (!referrer) return 'direct';
    try {
        const host = new URL(referrer).hostname;
        if (host.includes('pincodepartner.com') || host.includes('digitalbookofindia.com') || host.includes('localhost')) return 'direct';
        if (/google\.|bing\.|yahoo\.|duckduckgo\./i.test(host)) return 'organic';
        if (/facebook\.|instagram\.|twitter\.|x\.com|linkedin\.|youtube\.|whatsapp\./i.test(host)) return 'social';
        return 'referral';
    } catch (e) {
        return 'referral';
    }
};

const getClientIp = (req) => {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length > 0) {
        return forwarded.split(',')[0].trim();
    }
    return req.ip || req.connection?.remoteAddress || 'unknown';
};

// @desc    Record a visitor event (pageview / heartbeat / exit)
// @route   POST /api/analytics/record-visit
// @access  Public
exports.recordVisit = async (req, res) => {
    try {
        const {
            sessionId, lat, lng, state, city, area,
            path, pageTitle, referrer, event,
            userName, userEmail, userType
        } = req.body;

        const ipAddress = getClientIp(req);
        const userAgent = req.headers['user-agent'] || '';
        const now = new Date();

        // Old callers (e.g. LocationGuard) send no sessionId — generate one so
        // the document still satisfies the session-based schema.
        const sid = sessionId || crypto.randomUUID();

        let visitor = await VisitorAnalytics.findOne({ sessionId: sid });

        if (!visitor) {
            visitor = await VisitorAnalytics.create({
                sessionId: sid,
                ipAddress,
                userAgent,
                device: detectDevice(userAgent),
                source: detectSource(referrer),
                pages: path ? [{ path, title: pageTitle, enteredAt: now }] : [],
                pageViewCount: path ? 1 : 0,
                firstVisit: now,
                lastVisit: now,
                lat, lng, state, city, area,
                path, userName, userEmail, userType
            });
            return res.status(201).json({ success: true, data: { sessionId: visitor.sessionId } });
        }

        // Keep time-on-page fresh; close the page out on navigation or exit
        const lastPage = visitor.pages[visitor.pages.length - 1];
        if (lastPage && !lastPage.exitedAt) {
            lastPage.timeSpent = Math.max(0, Math.round((now - lastPage.enteredAt) / 1000));
            if (event === 'pageview' || event === 'exit') {
                lastPage.exitedAt = now;
            }
        }

        if (event !== 'heartbeat' && event !== 'exit' && path) {
            visitor.pages.push({ path, title: pageTitle, enteredAt: now });
            visitor.pageViewCount = (visitor.pageViewCount || 0) + 1;
        }

        visitor.lastVisit = now;
        visitor.totalSessionDuration = Math.max(0, Math.round((now - visitor.firstVisit) / 1000));
        // exit closes the session; any later event (tab restored, back button) reopens it
        visitor.isActive = event !== 'exit';

        if (lat !== undefined) visitor.lat = lat;
        if (lng !== undefined) visitor.lng = lng;
        if (state) visitor.state = state;
        if (city) visitor.city = city;
        if (area) visitor.area = area;
        if (userName) visitor.userName = userName;
        if (userEmail) visitor.userEmail = userEmail;
        if (userType) visitor.userType = userType;

        await visitor.save();
        res.status(200).json({ success: true, data: { sessionId: visitor.sessionId } });
    } catch (err) {
        // Two tabs racing to create the same session — the visit is already recorded
        if (err.code === 11000) {
            return res.status(200).json({ success: true });
        }
        res.status(400).json({
            success: false,
            error: err.message
        });
    }
};

// @desc    Get analytics summary
// @route   GET /api/analytics/summary
// @access  Private/Admin
exports.getAnalyticsSummary = async (req, res) => {
    try {
        const totalVisits = await VisitorAnalytics.countDocuments();

        // Unique IPs — legacy documents store 'ip', session documents store 'ipAddress'
        const legacyIps = await VisitorAnalytics.distinct('ip');
        const sessionIps = await VisitorAnalytics.distinct('ipAddress');
        const uniqueVisitors = new Set([...legacyIps, ...sessionIps].filter(Boolean)).size;

        // Group by state (Unique Visitors)
        const stateBreakdown = await VisitorAnalytics.aggregate([
            {
                $group: {
                    _id: '$state',
                    count: { $sum: 1 }, // Total interactions
                    unique: { $addToSet: { $ifNull: ['$ipAddress', '$ip'] } } // Unique IPs
                }
            },
            {
                $project: {
                    _id: 1,
                    count: 1,
                    uniqueCount: { $size: '$unique' }
                }
            },
            { $sort: { uniqueCount: -1 } }
        ]);

        // Group by city/area (Unique Visitors)
        const areaBreakdown = await VisitorAnalytics.aggregate([
            {
                $group: {
                    _id: { state: '$state', city: '$city' },
                    count: { $sum: 1 },
                    unique: { $addToSet: { $ifNull: ['$ipAddress', '$ip'] } }
                }
            },
            {
                $project: {
                    _id: 1,
                    count: 1,
                    uniqueCount: { $size: '$unique' }
                }
            },
            { $sort: { uniqueCount: -1 } },
            { $limit: 10 }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalVisits,
                uniqueVisitors,
                stateBreakdown,
                areaBreakdown
            }
        });
    } catch (err) {
        res.status(400).json({
            success: false,
            error: err.message
        });
    }
};

// @desc    Get visitor analytics statistics (unique sessions only)
// @route   GET /api/analytics/stats
// @access  Admin
exports.getAnalyticsStats = async (req, res) => {
    try {
        // createdAt exists on every document (legacy and session-based),
        // so date filters count both correctly.
        const today = istStartOfToday();
        const last7Days = new Date(today.getTime() - 7 * DAY_MS);
        const last30Days = new Date(today.getTime() - 30 * DAY_MS);
        const prev7Days = new Date(today.getTime() - 14 * DAY_MS);

        // Total unique sessions
        const totalVisitors = await VisitorAnalytics.countDocuments();

        // Today's unique sessions
        const todayVisitors = await VisitorAnalytics.countDocuments({
            createdAt: { $gte: today }
        });

        // Last 7 days unique sessions
        const last7DaysVisitors = await VisitorAnalytics.countDocuments({
            createdAt: { $gte: last7Days }
        });

        // Previous 7-day window (for growth rate comparison)
        const prev7DaysVisitors = await VisitorAnalytics.countDocuments({
            createdAt: { $gte: prev7Days, $lt: last7Days }
        });

        // Last 30 days unique sessions
        const last30DaysVisitors = await VisitorAnalytics.countDocuments({
            createdAt: { $gte: last30Days }
        });

        // Average session duration (in seconds)
        const sessionData = await VisitorAnalytics.aggregate([
            {
                $group: {
                    _id: null,
                    avgDuration: { $avg: '$totalSessionDuration' },
                    maxDuration: { $max: '$totalSessionDuration' },
                    minDuration: { $min: '$totalSessionDuration' }
                }
            }
        ]);

        const avgSessionDuration = sessionData[0]?.avgDuration || 0;

        // Total page views (legacy documents count as 1 view each)
        const totalPageViews = await VisitorAnalytics.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: { $ifNull: ['$pageViewCount', 1] } }
                }
            }
        ]);

        const pageViews = totalPageViews[0]?.total || 0;
        
        const pagesPerSession = totalVisitors > 0 ? +(pageViews / totalVisitors).toFixed(1) : 0;

        // Active Users Right Now (Active in the last 15 minutes)
        const activeUsersNow = await VisitorAnalytics.countDocuments({
            lastVisit: { $gte: new Date(Date.now() - 15 * 60 * 1000) }
        });

        // Device breakdown
        const deviceBreakdown = await VisitorAnalytics.aggregate([
            {
                $group: {
                    _id: { $ifNull: ['$device', 'desktop'] },
                    count: { $sum: 1 }
                }
            }
        ]);

        // UserAgent Parsing for Browser & OS
        const uaBreakdown = await VisitorAnalytics.aggregate([
            {
                $group: {
                    _id: { $ifNull: ['$userAgent', 'Unknown'] },
                    count: { $sum: 1 }
                }
            }
        ]);

        const browserCounts = {};
        const osCounts = {};

        uaBreakdown.forEach(item => {
            let ua = item._id.toLowerCase();
            let browser = 'Other';
            if (ua.includes('edg/')) browser = 'Edge';
            else if (ua.includes('opr/') || ua.includes('opera')) browser = 'Opera';
            else if (ua.includes('chrome')) browser = 'Chrome';
            else if (ua.includes('safari')) browser = 'Safari';
            else if (ua.includes('firefox')) browser = 'Firefox';
            
            let os = 'Other';
            if (ua.includes('win')) os = 'Windows';
            else if (ua.includes('mac')) os = 'macOS';
            else if (ua.includes('android')) os = 'Android';
            else if (ua.includes('iphone') || ua.includes('ipad')) os = 'iOS';
            else if (ua.includes('linux')) os = 'Linux';

            browserCounts[browser] = (browserCounts[browser] || 0) + item.count;
            osCounts[os] = (osCounts[os] || 0) + item.count;
        });

        const browserBreakdown = Object.entries(browserCounts).map(([k, v]) => ({ _id: k, count: v })).sort((a,b)=>b.count-a.count);
        const osBreakdown = Object.entries(osCounts).map(([k, v]) => ({ _id: k, count: v })).sort((a,b)=>b.count-a.count);

        // Device breakdown (already calculated above)

        // Source breakdown
        const sourceBreakdown = await VisitorAnalytics.aggregate([
            {
                $group: {
                    _id: { $ifNull: ['$source', 'direct'] },
                    count: { $sum: 1 }
                }
            }
        ]);

        // Daily traffic trend (last 30 days)
        const dailyTraffic = await VisitorAnalytics.aggregate([
            {
                $match: {
                    createdAt: { $gte: last30Days }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Kolkata" } },
                    visitors: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Bounce rate (sessions with only 1 page view)
        const bounceCount = await VisitorAnalytics.countDocuments({
            createdAt: { $gte: last30Days },
            pageViewCount: { $lte: 1 }
        });
        const totalRecentVisits = last30DaysVisitors || 1; // avoid division by zero
        const bounceRate = Math.round((bounceCount / totalRecentVisits) * 100);

        // State breakdown
        const stateBreakdown = await VisitorAnalytics.aggregate([
            { $match: { state: { $exists: true, $ne: '' } } },
            {
                $group: {
                    _id: '$state',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        // City breakdown
        const cityBreakdown = await VisitorAnalytics.aggregate([
            { $match: { city: { $exists: true, $ne: '' } } },
            {
                $group: {
                    _id: '$city',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        // Top pages — session documents use pages[], legacy documents only have 'path'
        const topPages = await VisitorAnalytics.aggregate([
            {
                $project: {
                    pages: {
                        $cond: [
                            { $gt: [{ $size: { $ifNull: ['$pages', []] } }, 0] },
                            '$pages',
                            [{ path: { $ifNull: ['$path', '/'] }, timeSpent: 0 }]
                        ]
                    }
                }
            },
            { $unwind: '$pages' },
            {
                $group: {
                    _id: '$pages.path',
                    views: { $sum: 1 },
                    avgTimeSpent: { $avg: { $ifNull: ['$pages.timeSpent', 0] } }
                }
            },
            { $sort: { views: -1 } },
            { $limit: 10 }
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalVisitors,
                todayVisitors,
                last7DaysVisitors,
                prev7DaysVisitors,
                last30DaysVisitors,
                avgSessionDuration: Math.round(avgSessionDuration),
                pageViews,
                pagesPerSession,
                activeUsersNow,
                bounceRate,
                deviceBreakdown,
                browserBreakdown,
                osBreakdown,
                sourceBreakdown,
                stateBreakdown,
                cityBreakdown,
                dailyTraffic,
                topPages
            }
        });
    } catch (error) {
        console.error('Analytics Stats Error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch analytics statistics'
        });
    }
};

// @desc    Get recent visitors (unique sessions)
// @route   GET /api/analytics/recent-visitors
// @access  Admin
exports.getRecentVisitors = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const skip = parseInt(req.query.skip) || 0;

        const visitors = await VisitorAnalytics.find()
            .sort({ createdAt: -1 })
            .limit(limit)
            .skip(skip)
            .select('sessionId ipAddress pageViewCount totalSessionDuration firstVisit lastVisit device');

        const total = await VisitorAnalytics.countDocuments();

        res.status(200).json({
            success: true,
            data: {
                visitors,
                total,
                limit,
                skip,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Recent Visitors Error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch recent visitors'
        });
    }
};

// @desc    Get hourly visitor data for chart
// @route   GET /api/analytics/hourly
// @access  Admin
exports.getHourlyData = async (req, res) => {
    try {
        const today = istStartOfToday();

        const hourlyData = await VisitorAnalytics.aggregate([
            {
                $match: {
                    createdAt: { $gte: today }
                }
            },
            {
                $group: {
                    _id: {
                        $hour: { date: '$createdAt', timezone: IST_TIMEZONE }
                    },
                    visitors: { $sum: 1 },
                    avgDuration: { $avg: { $ifNull: ['$totalSessionDuration', 0] } }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        // Fill in missing hours with 0
        const fullDay = Array.from({ length: 24 }, (_, i) => {
            const hour = hourlyData.find(h => h._id === i);
            return {
                hour: i,
                visitors: hour?.visitors || 0,
                avgDuration: Math.round(hour?.avgDuration || 0)
            };
        });

        res.status(200).json({
            success: true,
            data: fullDay
        });
    } catch (error) {
        console.error('Hourly Data Error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch hourly data'
        });
    }
};
