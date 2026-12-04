const axios = require('axios');

// No confirmed production Marketplace domain exists yet (it's still on
// localhost in its own config) -- unlike dbi-api.service.ts on the
// marketplace side, which can safely hardcode our live domain, this stays
// env-driven so it can be pointed at the real deployment once one exists.
const MARKETPLACE_API_URL = process.env.MARKETPLACE_API_URL || 'http://localhost:5003/api/v1';

const api = axios.create({
    baseURL: MARKETPLACE_API_URL,
    timeout: 10000
});

/**
 * Fetches the user profile from the Marketplace using their JWT token.
 * Mirrors the Marketplace backend's own dbiApiService.verifySession, so a
 * token issued by either platform can be resolved by the other without
 * either one storing the other's passwords.
 */
exports.verifySession = async (token) => {
    try {
        const response = await api.get('/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
        });
        // Marketplace wraps the profile as { success, data }; callers need
        // the flat profile object (id/userId, email, name, phone, ...).
        return response.data.data;
    } catch (err) {
        console.error('Error verifying session with Marketplace:', err?.response?.data || err.message);
        throw new Error('Unauthorized or expired session on Marketplace');
    }
};
