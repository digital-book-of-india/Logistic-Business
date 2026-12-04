const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const socialUserSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    password: {
        type: String,
        required: false, // Changed to false because OTP login might not need a password initially
        minlength: 6,
        select: false
    },
    phone: {
        type: String,
        required: [true, 'Please add a phone number'],
        unique: true
    },
    isEmailVerified: {
        type: Boolean,
        default: false
    },
    isPhoneVerified: {
        type: Boolean,
        default: false
    },
    name: {
        type: String,
        required: [true, 'Please add a name']
    },
    profileImage: {
        type: String,
        default: 'no-photo.jpg'
    },
    bannerImage: {
        type: String,
        default: 'no-banner.jpg'
    },
    bio: {
        type: String,
        maxlength: [500, 'Bio can not be more than 500 characters']
    },
    followers: [{
        type: mongoose.Schema.ObjectId,
        ref: 'SocialUser'
    }],
    following: [{
        type: mongoose.Schema.ObjectId,
        ref: 'SocialUser'
    }],
    fcmTokens: [{
        type: String
    }],
    savedPosts: [{
        type: mongoose.Schema.ObjectId,
        ref: 'SocialPost'
    }],
    hiddenPosts: [{
        type: mongoose.Schema.ObjectId,
        ref: 'SocialPost'
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Encrypt password using bcrypt
socialUserSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
socialUserSchema.methods.getSignedJwtToken = function () {
    return jwt.sign({ id: this._id, role: 'social_user' }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// Match user entered password to hashed password in database
socialUserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('SocialUser', socialUserSchema);
