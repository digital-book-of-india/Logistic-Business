const { getFirebaseApp, admin } = require('../config/firebase');
const FcmToken = require('../models/FcmToken');

const sendPushNotification = async (userId, role, title, body, data = {}) => {
  try {
    const firebaseApp = getFirebaseApp();
    if (!firebaseApp) {
      console.log(`[Push Notification] Skipped (Firebase not configured): ${title}`);
      return;
    }

    let query = {};
    if (role === 'admin') {
      query = userId === 'all_admins' ? { adminId: { $exists: true } } : { adminId: userId };
    } else if (role === 'partner') {
      query = { partnerId: userId };
    } else {
      query = { userId: userId };
    }
    const tokensDoc = await FcmToken.find(query);

    if (!tokensDoc || tokensDoc.length === 0) {
      console.log(`[Push Notification] No FCM tokens found for user/admin ${userId}`);
      return;
    }

    const tokens = tokensDoc.map(doc => doc.token);

    const message = {
      notification: {
        title,
        body
      },
      data: Object.fromEntries(
        Object.entries(data).map(([key, value]) => [key, String(value)])
      ),
      tokens: tokens
    };

    const response = await admin.messaging(firebaseApp).sendEachForMulticast(message);
    console.log(`[Push Notification] Sent ${response.successCount} messages successfully. Failed: ${response.failureCount}`);
    
    if (response.failureCount > 0) {
        response.responses.forEach((res, idx) => {
            if (!res.success) {
                console.error(`[Push Notification] Token ${tokens[idx]} failed:`, res.error.message);
            }
        });
    }
  } catch (error) {
    console.error(`[Push Notification] Error sending notification:`, error);
  }
};

module.exports = { sendPushNotification };
