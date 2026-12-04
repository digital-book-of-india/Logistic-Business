const Notification = require('../models/Notification');
const FcmToken = require('../models/FcmToken');

// @desc    Get all notifications for logged-in user or admin
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = async (req, res) => {
    try {
        const query = {};
        const modelName = req.user.constructor.modelName;
        
        console.log(`[NOTIFICATIONS] Fetching for ${modelName} (${req.user._id})`);

        if (modelName === 'Admin') {
            query.$or = [
                { adminId: req.user._id },
                { adminId: null }
            ];
        } else if (modelName === 'Partner') {
            query.partnerId = req.user._id;
        } else {
            query.userId = req.user._id;
        }

        console.log(`[NOTIFICATIONS] Query:`, JSON.stringify(query));
        const notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(50);
        console.log(`[NOTIFICATIONS] Found: ${notifications.length}`);
        res.status(200).json(notifications);
    } catch (err) {
        console.error('[NOTIFICATIONS] Error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res) => {
    try {
        const query = { _id: req.params.id };
        const modelName = req.user.constructor.modelName;

        if (modelName === 'Admin') {
            query.$or = [
                { adminId: req.user._id },
                { adminId: null }
            ];
        } else if (modelName === 'Partner') {
            query.partnerId = req.user._id;
        } else {
            query.userId = req.user._id;
        }

        const notification = await Notification.findOneAndUpdate(
            query,
            { read: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found' });
        }

        res.status(200).json(notification);
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
// @access  Private
exports.markAllRead = async (req, res) => {
    try {
        const query = {};
        const modelName = req.user.constructor.modelName;

        if (modelName === 'Admin') {
            query.$or = [
                { adminId: req.user._id },
                { adminId: null }
            ];
        } else if (modelName === 'Partner') {
            query.partnerId = req.user._id;
        } else {
            query.userId = req.user._id;
        }

        await Notification.updateMany({ ...query, read: false }, { read: true });

        res.status(200).json({ success: true, message: 'All notifications marked as read' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Delete a notification
// @route   DELETE /api/notifications/:id
// @access  Private
exports.deleteNotification = async (req, res) => {
    try {
        const query = { _id: req.params.id };
        const modelName = req.user.constructor.modelName;

        if (modelName === 'Admin') {
            query.$or = [
                { adminId: req.user._id },
                { adminId: null }
            ];
        } else if (modelName === 'Partner') {
            query.partnerId = req.user._id;
        } else {
            query.userId = req.user._id;
        }

        const notification = await Notification.findOneAndDelete(query);

        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found' });
        }

        res.status(200).json({ success: true, message: 'Notification deleted' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

// @desc    Register FCM Token
// @route   POST /api/notifications/register-token
// @access  Private
exports.registerToken = async (req, res) => {
    console.log(`[FCM] registerToken called for ${req.user.constructor.modelName} (${req.user._id})`);
    console.log('[FCM] Request Body:', JSON.stringify(req.body, null, 2));
    try {
        const { token, deviceType } = req.body;
        if (!token) return res.status(400).json({ message: 'Token is required' });

        const query = {};
        const modelName = req.user.constructor.modelName;

        if (modelName === 'Admin') {
            query.adminId = req.user._id;
        } else if (modelName === 'Partner') {
            query.partnerId = req.user._id;
        } else {
            query.userId = req.user._id;
        }

        const update = {
            token,
            deviceType: deviceType || 'web',
            lastUsed: new Date(),
            // Clear other possible associations to keep it clean
            userId: null,
            adminId: null,
            partnerId: null,
            ...query
        };

        const registeredToken = await FcmToken.findOneAndUpdate(
            { token },
            update,
            { upsert: true, new: true }
        );

        console.log('[FCM] Token updated/created:', registeredToken._id);

        res.json({ success: true, message: 'FCM Token registered', data: registeredToken });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
