const SocialUser = require('../models/SocialUser');
const { getFirebaseApp, admin } = require('../config/firebase');

exports.getProfile = async (req, res) => {
    try {
        const user = await SocialUser.findById(req.params.id)
            .populate('followers', 'name profileImage')
            .populate('following', 'name profileImage');
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });
        res.status(200).json({ success: true, data: user });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { name, bio, profileImage, bannerImage } = req.body;
        const updates = {};
        if (name) updates.name = name;
        if (bio) updates.bio = bio;
        if (profileImage) updates.profileImage = profileImage;
        if (bannerImage) updates.bannerImage = bannerImage;
        
        if (req.files) {
             if (req.files.profileImage) updates.profileImage = `/uploads/${req.files.profileImage[0].filename}`;
             if (req.files.bannerImage) updates.bannerImage = `/uploads/${req.files.bannerImage[0].filename}`;
        }

        const user = await SocialUser.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
        res.status(200).json({ success: true, data: user });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.followUser = async (req, res) => {
    try {
        const targetUser = await SocialUser.findById(req.params.id);
        if (!targetUser) return res.status(404).json({ success: false, error: 'User not found' });
        
        if (targetUser._id.toString() === req.user._id.toString()) {
             return res.status(400).json({ success: false, error: 'Cannot follow yourself' });
        }

        const isAlreadyFollowing = targetUser.followers.some(id => id.toString() === req.user._id.toString());
        if (isAlreadyFollowing) {
            return res.status(400).json({ success: false, error: 'Already following this user' });
        }

        targetUser.followers.push(req.user._id);
        await targetUser.save();

        const currentUser = await SocialUser.findById(req.user._id);
        if (!currentUser.following.some(id => id.toString() === targetUser._id.toString())) {
            currentUser.following.push(targetUser._id);
            await currentUser.save();
        }

        if (targetUser.fcmTokens && targetUser.fcmTokens.length > 0) {
            const firebaseApp = getFirebaseApp();
            if (firebaseApp) {
                const message = {
                    notification: {
                        title: 'New Follower',
                        body: `${currentUser.name} started following you`
                    },
                    tokens: targetUser.fcmTokens
                };
                admin.messaging(firebaseApp).sendEachForMulticast(message).catch(err => console.error(err));
            }
        }

        res.status(200).json({ success: true, message: 'User followed' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.unfollowUser = async (req, res) => {
    try {
        const targetUser = await SocialUser.findById(req.params.id);
        if (!targetUser) return res.status(404).json({ success: false, error: 'User not found' });

        targetUser.followers = targetUser.followers.filter(id => id.toString() !== req.user._id.toString());
        await targetUser.save();

        const currentUser = await SocialUser.findById(req.user._id);
        currentUser.following = currentUser.following.filter(id => id.toString() !== targetUser._id.toString());
        await currentUser.save();

        res.status(200).json({ success: true, message: 'User unfollowed' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.deleteAccount = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Remove user from others' followers/following arrays
        await SocialUser.updateMany(
            { followers: userId },
            { $pull: { followers: userId } }
        );
        await SocialUser.updateMany(
            { following: userId },
            { $pull: { following: userId } }
        );

        // Delete user's posts
        const SocialPost = require('../models/SocialPost');
        await SocialPost.deleteMany({ author: userId });

        // Delete the user
        await SocialUser.findByIdAndDelete(userId);

        res.status(200).json({ success: true, message: 'Account deleted successfully' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.searchUsers = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) return res.status(200).json({ success: true, data: [] });
        
        const users = await SocialUser.find({
            name: { $regex: q, $options: 'i' }
        }).select('name avatar profileImage _id id').limit(10);
        
        res.status(200).json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
