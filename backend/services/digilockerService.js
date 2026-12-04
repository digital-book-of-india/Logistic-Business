const axios = require('axios');
const jwt = require('jsonwebtoken');
const FormData = require('form-data');

class DigilockerService {
    constructor() {
        this.token = (process.env.DIGILOCKER_TOKEN || '').trim().replace(/^["']|["']$/g, '');
        this.apiBase = (process.env.DIGILOCKER_API_BASE || 'https://api.verifya2z.com/api/v1/verification/digilocker').trim();
        this.partnerId = (process.env.GST_PARTNER_ID || '').trim();
        this.userAgent = 'PaySprint';
    }

    _generateToken(refid) {
        const timestamp = Math.floor(Date.now() / 1000);
        const jwtPayload = {
            timestamp: timestamp,
            partnerId: this.partnerId,
            reqid: refid
        };
        try {
            return jwt.sign(jwtPayload, this.token, { algorithm: 'HS256', noTimestamp: true });
        } catch (err) {
            console.error('JWT Signing Error:', err.message);
            throw new Error('Failed to generate security token');
        }
    }

    async initiateSession(refid, redirectUrl) {
        try {
            const dynamicToken = this._generateToken(refid);
            const params = new URLSearchParams();
            params.append('refid', refid);
            params.append('redirect_url', redirectUrl);

            const response = await axios.post(`${this.apiBase}/initiate_session`, params, {
                headers: {
                    'Token': dynamicToken,
                    'User-Agent': this.userAgent,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });
            return response.data;
        } catch (error) {
            console.error('Digilocker Service Error (initiateSession):', error.response?.data || error.message);
            throw error;
        }
    }

    async getAccessToken(refid) {
        try {
            const dynamicToken = this._generateToken(refid);
            const params = new URLSearchParams();
            params.append('refid', refid);
            params.append('reqid', refid); 

            const response = await axios.post(`${this.apiBase}/access_token`, params, {
                headers: {
                    'Token': dynamicToken,
                    'User-Agent': this.userAgent,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    }

    async getIssuedFiles(refid) {
        try {
            const dynamicToken = this._generateToken(refid);
            const params = new URLSearchParams();
            params.append('refid', refid);
            params.append('reqid', refid);

            const response = await axios.post(`${this.apiBase}/issued_files`, params, {
                headers: {
                    'Token': dynamicToken,
                    'User-Agent': this.userAgent,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    }

    async downloadXML(refid, uri) {
        try {
            const dynamicToken = this._generateToken(refid);
            const params = new URLSearchParams();
            params.append('refid', refid);
            params.append('reqid', refid);
            params.append('uri', uri);

            const response = await axios.post(`${this.apiBase}/download_xml`, params, {
                headers: {
                    'Token': dynamicToken,
                    'User-Agent': this.userAgent,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            });
            return response.data;
        } catch (error) {
             throw error;
        }
    }
}

module.exports = new DigilockerService();
