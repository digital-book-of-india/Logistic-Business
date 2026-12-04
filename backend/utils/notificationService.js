const Notification = require('../models/Notification');
const { sendPushNotification } = require('./pushHelper');

/**
 * Send a notification to a specific user, partner, or all admins
 * @param {Object} options
 * @param {string} options.userId - User ID
 * @param {string} options.partnerId - Partner ID
 * @param {string} options.adminId - Admin ID
 * @param {string} options.role - 'user', 'partner', or 'admin'
 * @param {string} options.title - Notification title
 * @param {string} options.message - Notification message
 * @param {string} options.type - Notification type (enum)
 * @param {Object} options.data - Additional data
 */
const sendNotification = async ({ userId, partnerId, adminId, role, title, message, type = 'System', data = {} }) => {
  try {
    console.log(`[NotificationService] Sending to role: ${role}, title: ${title}`);
    
    // 1. Save to Database
    const notificationData = {
      title,
      message,
      type,
      data
    };

    if (role === 'admin') {
        if (adminId === 'all') {
            notificationData.adminId = null; // Global admin notice
        } else {
            notificationData.adminId = adminId;
        }
    } else if (role === 'partner') {
      notificationData.partnerId = partnerId;
    } else {
      notificationData.userId = userId;
    }

    const created = await Notification.create(notificationData);
    console.log(`[NotificationService] Saved to DB: ${created._id}`);

    // 2. Send Push Notification
    let targetId = userId || partnerId || adminId;
    if (role === 'admin' && adminId === 'all') targetId = 'all_admins';
    
    console.log(`[NotificationService] Sending push to: ${targetId} (${role})`);
    await sendPushNotification(targetId, role, title, message, data);

  } catch (error) {
    console.error(`[NotificationService] Error:`, error);
  }
};

module.exports = { sendNotification };
