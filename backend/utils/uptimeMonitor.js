const axios = require('axios');
const fs = require('fs');
const path = require('path');
const sendEmail = require('./sendEmail');

const STATUS_FILE = path.join(__dirname, '../uptime-status.json');
const RECIPIENTS = ['harsh.bizz@gmail.com', 'prabhjotwork2004@gmail.com'];

const SITES = [
    { name: 'Main Frontend', url: 'https://digitalbookofindia.com' },
    { name: 'Admin Portal', url: 'https://admin.digitalbookofindia.com' },
    { name: 'Partner Portal', url: 'https://partner.digitalbookofindia.com' },
    { name: 'Backend API', url: process.env.API_BASE_URL || 'https://api.digitalbookofindia.com' }
];

/**
 * Loads the previous status from JSON file
 */
function loadStatus() {
    try {
        if (fs.existsSync(STATUS_FILE)) {
            return JSON.parse(fs.readFileSync(STATUS_FILE, 'utf8'));
        }
    } catch (err) {
        console.error('[UPTIME] Error loading status file:', err.message);
    }
    return {};
}

/**
 * Saves the current status to JSON file
 */
function saveStatus(status) {
    try {
        fs.writeFileSync(STATUS_FILE, JSON.stringify(status, null, 2));
    } catch (err) {
        console.error('[UPTIME] Error saving status file:', err.message);
    }
}

/**
 * Checks the status of a single URL
 */
async function checkUrl(url) {
    try {
        const res = await axios.get(url, { timeout: 15000, validateStatus: (status) => status < 500 });
        return true;
    } catch (err) {
        return false;
    }
}

/**
 * Main monitoring function
 */
async function monitorUptime() {
    console.log(`[UPTIME] Running check at ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`);
    const prevStatus = loadStatus();
    const currentStatus = {};

    for (const site of SITES) {
        const isUp = await checkUrl(site.url);
        currentStatus[site.url] = isUp ? 'UP' : 'DOWN';

        const lastKnown = prevStatus[site.url];

        if (lastKnown && lastKnown !== currentStatus[site.url]) {
            // Status changed!
            const newStatus = currentStatus[site.url];
            console.log(`[UPTIME] ALERT: ${site.name} (${site.url}) is now ${newStatus}`);
            
            const subject = newStatus === 'DOWN' 
                ? `🚨 CRITICAL: ${site.name} is DOWN` 
                : `✅ RESTORED: ${site.name} is UP`;

            const html = `
                <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                    <h2 style="color: ${newStatus === 'DOWN' ? '#ef4444' : '#10b981'};">
                        ${site.name} is ${newStatus}
                    </h2>
                    <p><strong>URL:</strong> <a href="${site.url}">${site.url}</a></p>
                    <p><strong>Time:</strong> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} (IST)</p>
                    <p style="color: #666; font-size: 14px;">
                        ${newStatus === 'DOWN' 
                            ? 'The site is currently unreachable. Please investigate immediately.' 
                            : 'The site has recovered and is responding normally again.'}
                    </p>
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
                    <p style="font-size: 12px; color: #999;">Automated Uptime Monitor • Digital Book of India</p>
                </div>
            `;

            for (const email of RECIPIENTS) {
                try {
                    await sendEmail({ email, subject, html });
                } catch (err) {
                    console.error(`[UPTIME] Failed to send email to ${email}:`, err.message);
                }
            }
        }
    }

    saveStatus(currentStatus);
}

module.exports = { monitorUptime };
