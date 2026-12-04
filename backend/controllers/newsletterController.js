const Newsletter = require('../models/Newsletter');

exports.subscribe = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        // Check if already subscribed
        const existing = await Newsletter.findOne({ email });
        if (existing) {
            return res.status(200).json({ success: true, message: 'Already subscribed' });
        }

        const subscription = new Newsletter({ 
            email,
            userId: req.user?._id,
            userModel: req.user?.constructor?.modelName
        });
        await subscription.save();

        // Notify Admins
        if (email !== 'healthprobe@digitalbookofindia.com') {
            const { sendNotification } = require('../utils/notificationService');
            const userName = req.user ? req.user.name : email;
            await sendNotification({
                role: 'admin',
                adminId: 'all',
                title: 'New Subscriber! 📧',
                message: `"${userName}" (${email}) has just subscribed to the newsletter.`,
                type: 'System'
            });
        }

        res.status(201).json({ success: true, message: 'Subscribed successfully' });
    } catch (error) {
        console.error('Newsletter Error:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

exports.getAllSubscriptions = async (req, res) => {
    try {
        const subscriptions = await Newsletter.find().sort({ subscribedAt: -1 });
        res.status(200).json({ success: true, data: subscriptions });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

exports.deleteSubscription = async (req, res) => {
    try {
        await Newsletter.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Subscriber removed' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};
