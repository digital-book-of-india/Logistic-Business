const axios = require('axios');
const jwt = require('jsonwebtoken');
const GSTCache = require('../models/GSTCache');
const AadhaarCache = require('../models/AadhaarCache');
const Business = require('../models/Business');
const qs = require('qs'); // For form-urlencoded
const faceMatchingService = require('../services/faceMatchingService');

exports.verifyGST = async (req, res) => {
    try {
        const { id_number } = req.body;

        if (!id_number || id_number.trim() === '') {
            return res.status(400).json({ success: false, message: 'GST number is required' });
        }

        const cleanGst = id_number.trim().toUpperCase();

        // 1. Check Global Cache (Save money/API hits)
        const cachedResult = await GSTCache.findOne({ gstNumber: cleanGst });
        if (cachedResult) {
            console.log(`[CACHE HIT] GST: ${cleanGst}`);
            return res.status(200).json({
                success: true,
                message: 'GST Verified successfully (cached)',
                data: cachedResult.data
            });
        }

        // 2. Check Our Business Database (Deep Cache)
        const businessRecord = await Business.findOne({ gstNumber: cleanGst, gstVerified: true });
        if (businessRecord) {
            console.log(`[DB HIT] GST: ${cleanGst}`);
            return res.status(200).json({
                success: true,
                message: 'GST Verified successfully (internal)',
                data: {
                    status: true,
                    business_name: businessRecord.businessName || businessRecord.brandName,
                    legal_name: businessRecord.businessName,
                    pan_number: businessRecord.panNumber,
                    pradr: {
                        addr: businessRecord.fullAddress,
                        pin: businessRecord.pincode,
                        st: businessRecord.state,
                        dst: businessRecord.city
                    }
                }
            });
        }

        const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}[A-Z0-9]{1}[0-9A-Z]{1}$/;
        // Note: Relaxed regex slightly for internal logic, but usually external API handles validation.
        
        // 3. Prepare External API Request
        const refid = `GST${Date.now()}${Math.floor(Math.random() * 1000)}`;
        const apiUrl = process.env.GST_API_URL;
        const gstSecretKey = process.env.GST_SECRET_KEY;
        const gstPartnerId = process.env.GST_PARTNER_ID;
        
        if (!gstSecretKey) {
            console.error('GST_SECRET_KEY is missing in .env');
            return res.status(500).json({ success: false, message: 'Server configuration error' });
        }

        const timestamp = Math.floor(Date.now() / 1000);
        const jwtPayload = { timestamp, partnerId: gstPartnerId, reqid: refid };
        const dynamicToken = jwt.sign(jwtPayload, gstSecretKey, { algorithm: 'HS256', noTimestamp: true });

        const headers = { 'Token': dynamicToken, 'User-Agent': "PaySprint", 'Content-Type': 'application/json' };
        const payload = { refid, id_number: cleanGst, filing_status: "true" };

        // 4. Make External API Call
        const response = await axios.post(apiUrl, payload, { headers, timeout: 15000 });

        if (response.data && (response.data.status === true || response.data.status === "true" || response.data.response_code === 1)) {
            // Save to Cache
            try {
                await GSTCache.create({ gstNumber: cleanGst, data: response.data });
            } catch (cacheErr) {
                console.error('Error saving to GST cache:', cacheErr);
            }

            return res.status(200).json({
                success: true,
                message: 'GST Verified successfully',
                data: response.data
            });
        } else {
            return res.status(400).json({
                success: false,
                message: response.data.message || 'GST verification failed',
                data: response.data
            });
        }

    } catch (err) {
        console.error('GST API Error:', err.message);
        return res.status(err.response?.status || 500).json({ 
            success: false, 
            message: err.response?.data?.message || err.message || 'Verification failed'
        });
    }
};

exports.verifyAadhaar = async (req, res) => {
    try {
        const { aadhaarNumber } = req.body;

        if (!aadhaarNumber || aadhaarNumber.length < 12) {
            return res.status(400).json({ success: false, message: 'Please provide a valid Aadhaar number' });
        }

        const cleanAadhaar = aadhaarNumber.replace(/\D/g, "");

        // 1. Check Aadhaar Cache (VerifyA2Z result cache)
        const cachedResult = await AadhaarCache.findOne({ aadhaarNumber: cleanAadhaar });
        if (cachedResult) {
            console.log(`[CACHE HIT] Aadhaar: ${cleanAadhaar.slice(-4)}`);
            return res.status(200).json({
                success: true,
                isCached: true,
                message: 'Aadhaar details found in cache',
                data: cachedResult.data
            });
        }

        // 2. Check Business Database (Global check)
        // We check for any business that has already verified this Aadhaar
        const businessRecord = await Business.findOne({ 
            aadhaarNumber: cleanAadhaar, // Decryption set in model will handle comparison if configured correctly, but deterministic is best.
            aadhaarVerified: true 
        });

        if (businessRecord) {
            console.log(`[DB HIT] Aadhaar: ${cleanAadhaar.slice(-4)}`);
            return res.status(200).json({
                success: true,
                isCached: true,
                message: 'Aadhaar already verified in our system',
                data: {
                    name: businessRecord.aadhaarName || businessRecord.businessName,
                    dob: businessRecord.dob,
                    gender: businessRecord.gender,
                    address: businessRecord.aadhaarAddress,
                    aadhaarNumber: cleanAadhaar,
                    photo: businessRecord.ownerPhoto // If available
                }
            });
        }

        // 3. Fallback: Tell frontend to proceed with DigiLocker flow
        return res.status(200).json({
            success: false,
            message: 'No local record found. Please proceed with DigiLocker verification.',
            redirectToDigilocker: true
        });

    } catch (err) {
        console.error('Aadhaar Cache Check Error:', err);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

exports.compareFaces = async (req, res) => {
    try {
        const { image1, image2 } = req.body;

        if (!image1) {
            return res.status(400).json({ success: false, message: 'Selfie photo is required' });
        }

        console.log('[Face Matching] Checking face liveness/validity...');

        const result = await faceMatchingService.compareFaces(image1, image2 || image1);

        if (result.success) {
            return res.status(200).json({
                success: true,
                confidence: result.confidence,
                threshold: result.threshold,
                isMatch: result.isMatch
            });
        } else {
            console.warn(`[Face Matching] Error: ${result.error}`);
            return res.status(400).json({
                success: false,
                message: result.error || 'Face verification failed. Ensure clear lighting, face is visible, and eyes are open.'
            });
        }

    } catch (err) {
        console.error('[Face Matching] Error:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Face comparison failed'
        });
    }
};
