const digilockerService = require('../services/digilockerService');
const Business = require('../models/Business');
const DigilockerVerification = require('../models/DigilockerVerification');
const AadhaarCache = require('../models/AadhaarCache');
const xml2js = require('xml2js');
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');

exports.initiate = async (req, res) => {
    try {
        // UUID-based refid — guaranteed unique, prevents "Provide unique reference number" error from DigiLocker API
        const refid = uuidv4().replace(/-/g, '').substring(0, 20);
        // Fallback for production if env is missing
        const { source, origin, sessionId, returnQuery } = req.body;
        let redirectUrl = process.env.DIGILOCKER_REDIRECT_URL || `${req.protocol}://${req.get('host')}/api/digilocker/callback`;
        // Only append refid — do NOT append source, DigiLocker provider corrupts custom params
        // by appending ?encdata=... with '?' instead of '&', breaking query param values
        const separator = redirectUrl.includes('?') ? '&' : '?';
        if (!redirectUrl.includes('refid=')) {
            redirectUrl += `${separator}refid=${refid}`;
        }

        console.log(`Initiating DigiLocker with refid: ${refid}, redirectUrl: ${redirectUrl}, source: ${source}`);

        const response = await digilockerService.initiateSession(refid, redirectUrl);

        if (!response) {
            console.error('No response from DigiLocker Service');
            throw new Error('DigiLocker service returned no data');
        }

        console.log('Digilocker Initiation Response Status:', response.status || 'unknown');
        console.log('Digilocker Initiation Message:', response.message || 'no message');

        const authUrl = response.details?.authorization_url || response.data?.url || response.authorization_url || response.data?.authorization_url;


        if (authUrl || (response.message && response.message.toLowerCase().includes('success'))) {
            await DigilockerVerification.create({
                refid: refid,
                status: 'pending',
                source: source || 'community',
                origin: origin,
                sessionId: sessionId || null,
                returnQuery: returnQuery || null
            });
            return res.status(200).json({ success: true, refid: refid, url: authUrl || (response.details && response.details.authorization_url) });
        } else {
            return res.status(400).json({ success: false, message: response.message || 'Initiation failed', details: response });
        }
    } catch (error) {
        console.error('Initiate Controller Error:', error.message);
        if (error.response) console.error('Error Response Data:', JSON.stringify(error.response.data));
        res.status(500).json({
            success: false,
            message: error.message,
            error_details: error.response?.data
        });
    }
};

exports.callback = async (req, res) => {
    try {
        console.log('--- DigiLocker Callback Hit ---');
        console.log('Query Params:', JSON.stringify(req.query));

        let rawRefid = req.query.refid || '';
        let rawEncdata = req.query.encdata || '';

        // DigiLocker provider corrupts params by appending ?encdata=... inside the refid value
        // e.g. refid=673410723eb5411ca41d?encdata=eyJ... instead of refid=...&encdata=...
        if (rawRefid.includes('?encdata=')) {
            const parts = rawRefid.split('?encdata=');
            rawRefid = parts[0];            // clean refid
            rawEncdata = rawEncdata || parts[1]; // extract encdata if not already set
            console.log('Fixed corrupted param — cleaned refid:', rawRefid, '| encdata extracted:', !!rawEncdata);
        }

        let finalRefid = rawRefid;

        if (rawEncdata) {
            try {
                const decoded = jwt.decode(rawEncdata);
                console.log('Decoded encdata:', JSON.stringify(decoded));

                // Extract refid from decoded JWT — try all known structures
                const fromJwt = decoded?.reqid ||
                    decoded?.refid ||
                    decoded?.data?.refid ||
                    decoded?.data?.reqid ||
                    decoded?.ref_id ||
                    decoded?.data?.reference_id;

                if (fromJwt) finalRefid = fromJwt;
            } catch (e) {
                console.error('JWT Decode Error:', e.message);
            }
        }

        if (!finalRefid) {
            console.error('Final RefID still missing after extraction attempts');
            return res.status(400).json({
                success: false,
                message: 'Missing refid or encdata',
                debug_info: { received_query: req.query }
            });
        }

        console.log('Proceeding with finalRefid:', finalRefid);

        // Access Token
        await digilockerService.getAccessToken(finalRefid);

        // Get Issued Files
        const filesResponse = await digilockerService.getIssuedFiles(finalRefid);
        console.log('Issued Files Response:', JSON.stringify(filesResponse));

        const isFilesSuccess = filesResponse.status === true ||
            filesResponse.status === "true" ||
            (filesResponse.message && filesResponse.message.toLowerCase().includes('success'));

        const filesList = Array.isArray(filesResponse.data) ? filesResponse.data : (filesResponse.data?.files || []);

        if (!isFilesSuccess || !filesList.length) {
            throw new Error(filesResponse.message || 'Failed to get issued files');
        }

        // Find Aadhaar
        const aadhaarFile = filesList.find(f =>
            (f.name && f.name.toLowerCase().includes('aadhaar')) ||
            (f.uri && f.uri.toLowerCase().includes('adhar')) ||
            (f.uri && f.uri.toLowerCase().includes('uidai'))
        );

        if (!aadhaarFile) {
            throw new Error('Aadhaar document not found in DigiLocker.');
        }

        // Download XML
        const xmlResponse = await digilockerService.downloadXML(finalRefid, aadhaarFile.uri);
        const isXmlSuccess = xmlResponse.status === true ||
            xmlResponse.status === "true" ||
            (xmlResponse.message && xmlResponse.message.toLowerCase().includes('success'));

        let xmlString = xmlResponse.data?.xml || xmlResponse.data;

        if (!isXmlSuccess || !xmlString) {
            throw new Error(xmlResponse.message || 'Failed to download Aadhaar XML');
        }

        if (typeof xmlString === 'string' && !xmlString.trim().startsWith('<')) {
            xmlString = Buffer.from(xmlString, 'base64').toString('utf-8');
        }

        // Parse XML
        const parser = new xml2js.Parser({ explicitArray: false });
        const result = await parser.parseStringPromise(xmlString);

        // Robust navigation for different XML structures
        const kycRes = result.Certificate?.CertificateData?.KycRes ||
            result.CertificateData?.KycRes ||
            result.KycRes ||
            result;

        const uidData = kycRes.UidData || kycRes;

        // Attributes are stored in '$' by xml2js when explicitArray is false
        const poi = uidData.Poi?.$ || uidData.Poi || {};
        const poa = uidData.Poa?.$ || uidData.Poa || {};
        const uidAttrs = uidData.$ || {};

        // Robust Pht (photo) extraction — handles text node, $text, or attribute formats
        let photoBase64 = '';
        if (uidData.Pht) {
            if (typeof uidData.Pht === 'string') {
                photoBase64 = uidData.Pht;
            } else if (typeof uidData.Pht === 'object') {
                photoBase64 = uidData.Pht._ || uidData.Pht.$text || uidData.Pht['#text'] || '';
            }
        }
        // Also try Poi photo attribute as fallback
        if (!photoBase64 && poi.photo) photoBase64 = poi.photo;
        if (!photoBase64 && uidAttrs.photo) photoBase64 = uidAttrs.photo;

        console.log('Photo extracted length:', photoBase64.length);

        const fullAadhaar = uidAttrs.uid || poi.aadhaarNumber || '';

        const extractedData = {
            name: poi.name || '',
            dob: poi.dob || '',
            gender: poi.gender || '',
            address: `${poa.house || ''} ${poa.loc || ''} ${poa.vtc || ''} ${poa.dist || ''} ${poa.state || ''} ${poa.pc || ''}`.trim(),
            aadhaarNumber: fullAadhaar,
            photo: photoBase64
        };

        // Save to Global Aadhaar Cache
        if (fullAadhaar && fullAadhaar.length >= 12) {
            try {
                await AadhaarCache.findOneAndUpdate(
                    { aadhaarNumber: fullAadhaar },
                    { data: extractedData },
                    { upsert: true }
                );
                console.log(`[CACHE SAVE] Aadhaar: ${fullAadhaar.slice(-4)}`);
            } catch (err) {
                console.error('Error saving to Aadhaar cache:', err);
            }
        }

        await DigilockerVerification.findOneAndUpdate(
            { refid: finalRefid },
            { $set: { 
                status: 'completed', 
                'data.name': extractedData.name, 
                'data.dob': extractedData.dob, 
                'data.gender': extractedData.gender, 
                'data.address': extractedData.address, 
                'data.aadhaarNumber': extractedData.aadhaarNumber, 
                'data.photo': extractedData.photo, 
                'data.rawXml': xmlString 
            } },
            { upsert: false }
        );

        // Get source and origin ONLY from DB — never trust querySource (DigiLocker corrupts URL params)
        const verification = await DigilockerVerification.findOne({ refid: finalRefid });
        const source = verification?.source || 'community';
        const origin = verification?.origin;

        console.log(`Redirection Logic - finalRefid: ${finalRefid}, dbSource: ${source}, sessionId: ${verification?.sessionId}, Origin: ${origin}`);

        // Determine path and baseUrl based on source
        let path = '/community/register';
        let baseUrl = origin || '';

        if (source === 'qr-registration') {
            const sid = verification?.sessionId;
            path = sid ? `/register-client/${sid}` : '/register-client/unknown';
            // Always partner portal for QR — override even if origin is wrong
            baseUrl = origin || process.env.PARTNER_PORTAL_URL || 'https://partner.digitalbookofindia.com';
        } else if (source === 'partner' || baseUrl.includes('partner')) {
            path = '/dashboard/register';
            baseUrl = origin || process.env.PARTNER_PORTAL_URL || 'https://partner.digitalbookofindia.com';
        } else {
            baseUrl = origin || 'https://digitalbookofindia.com';
        }

        // Carry back whatever query the user started from (e.g. "?mode=kyc") so the
        // frontend resumes the exact same flow it left — without this, a KYC-mode
        // verification lands back on the plain registration URL, drops mode=kyc, and
        // the page restarts from scratch instead of resuming (reported as a verify loop).
        const returnQs = (verification?.returnQuery || '').replace(/^\?/, '');
        const extraParams = returnQs ? `${returnQs}&` : '';
        const finalRedirect = `${baseUrl}${path}?${extraParams}digilocker=success&refid=${finalRefid}`;

        console.log(`Redirecting user to: ${finalRedirect}`);

        // Redirect back to frontend with success
        res.redirect(finalRedirect);

    } catch (error) {
        console.error('Digilocker Callback Failure:', error.message);

        try {
            // Try to find the verification record to redirect correctly even on error
            const { refid } = req.query;
            const verification = await DigilockerVerification.findOne({ refid: refid || 'unknown' });
            const source = verification?.source || 'community';
            const origin = verification?.origin || '';

            let errBaseUrl = origin;
            let errPath = '/community/register';

            if (source === 'qr-registration') {
                const sid = verification?.sessionId;
                errPath = sid ? `/register-client/${sid}` : '/register-client/unknown';
                errBaseUrl = origin || process.env.PARTNER_PORTAL_URL || 'https://partner.digitalbookofindia.com';
            } else if (source === 'partner') {
                errPath = '/dashboard/register';
                errBaseUrl = origin || process.env.PARTNER_PORTAL_URL || 'https://partner.digitalbookofindia.com';
            } else {
                errBaseUrl = origin || 'https://digitalbookofindia.com';
            }

            const errReturnQs = (verification?.returnQuery || '').replace(/^\?/, '');
            const errExtraParams = errReturnQs ? `${errReturnQs}&` : '';
            console.error(`Redirecting to error page: ${errBaseUrl}${errPath}`);
            return res.redirect(`${errBaseUrl}${errPath}?${errExtraParams}digilocker=error&message=${encodeURIComponent(error.message)}`);
        } catch (redirectErr) {
            console.error('Even error redirect failed:', redirectErr.message);
            return res.redirect(`https://partner.digitalbookofindia.com/register-client/unknown?digilocker=error`);
        }
    }
};

exports.checkStatus = async (req, res) => {
    try {
        const { refid } = req.params;
        const v = await DigilockerVerification.findOne({ refid });
        if (!v) return res.status(404).json({ success: false });
        res.status(200).json({ success: true, status: v.status, data: v.data });
    } catch (error) {
        res.status(500).json({ success: false });
    }
};
