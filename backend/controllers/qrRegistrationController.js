
const TempRegistration = require('../models/TempRegistration');
const crypto = require('crypto');

// 1. Partner initiates QR session
exports.initiateQrSession = async (req, res) => {
    try {
        const sessionId = crypto.randomBytes(16).toString('hex');
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit code
        const partnerId = req.user?.partnerId || req.body.partnerId;
        if (!partnerId) {
            return res.status(400).json({ success: false, error: 'Partner identification is required to start a QR session.' });
        }

        const session = await TempRegistration.create({
            sessionId,
            otpCode,
            partnerId
        });

        res.status(201).json({
            success: true,
            sessionId,
            otpCode 
        });
    } catch (error) {
        console.error("QR Initiate Error:", error);
        res.status(500).json({ success: false, error: error.message || 'Internal server error while starting session' });
    }
};

// 2. Client submits data via QR link
exports.submitClientData = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const session = await TempRegistration.findOne({ sessionId, status: 'pending' });

        if (!session) {
            return res.status(404).json({ success: false, error: 'Session not found or expired' });
        }

        // Update client data — merge body fields
        const body = req.body;
        session.clientData = {
            ...session.clientData,
            panNumber: body.panNumber || session.clientData?.panNumber,
            gstNumber: body.gstNumber || session.clientData?.gstNumber,
            password: body.password || session.clientData?.password,
            // DigiLocker verified Aadhaar data
            aadhaarNumber: body.aadhaarNumber || session.clientData?.aadhaarNumber,
            aadhaarName: body.aadhaarName || session.clientData?.aadhaarName,
            dob: body.dob || session.clientData?.dob,
            digilockerVerified: body.digilockerVerified === 'true' || body.digilockerVerified === true,
            gstVerified: body.gstVerified === 'true' || body.gstVerified === true,
        };

        // Handle file uploads
        if (req.files) {
            Object.keys(req.files).forEach(key => {
                session.clientData[key] = req.files[key][0].path;
            });
        }

        session.markModified('clientData');
        await session.save();
        res.status(200).json({ success: true, otpCode: session.otpCode });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 3. Partner fetches data using OTP
exports.fetchClientData = async (req, res) => {
    try {
        const { otpCode } = req.body;
        const session = await TempRegistration.findOne({ 
            otpCode, 
            status: 'pending',
            partnerId: req.user.partnerId 
        });

        if (!session) {
            return res.status(404).json({ success: false, error: 'Invalid or expired code' });
        }

        res.status(200).json({
            success: true,
            clientData: session.clientData,
            sessionId: session.sessionId
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 4. Mark session as completed
exports.completeQrSession = async (req, res) => {
    try {
        const { sessionId } = req.params;
        await TempRegistration.findOneAndUpdate({ sessionId }, { status: 'completed' });
        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
