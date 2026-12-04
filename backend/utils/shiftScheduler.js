const cron = require('node-cron');
const Business = require('../models/Business');
const BusinessOpeningConfirmation = require('../models/BusinessOpeningConfirmation');
const GlobalSettings = require('../models/GlobalSettings');
const sendEmail = require('./sendEmail');

// Since we're not sure if moment is installed, we will use native JS Date for basic operations.

const sendPreShiftNotification = async (business, slot, scheduledTime, currentDayName) => {
    // Mock Notification logic for Email, Push, WhatsApp
    console.log(`[SHIFT NOTIFICATION] Sending to ${business.businessName} (${business.officialEmailAddress}, ${business.primaryContactNumber})`);
    
    const formattedTime = scheduledTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dayCapitalized = currentDayName ? currentDayName.charAt(0).toUpperCase() + currentDayName.slice(1) : 'Today';
    
    let hoursText = formattedTime;
    if (slot && slot.open && slot.close) {
        // Convert military time to standard 12-hour format for display
        const format12Hour = (timeStr) => {
            let [h, m] = timeStr.split(':');
            h = parseInt(h, 10);
            const ampm = h >= 12 ? 'PM' : 'AM';
            h = h % 12 || 12;
            return `${h}:${m} ${ampm}`;
        };
        hoursText = `${format12Hour(slot.open)} to ${format12Hour(slot.close)}`;
    }

    const message = `Hello ${business.businessName},\n\nYour business is scheduled to open today (${dayCapitalized}) for the shift: ${hoursText}. Please log in to your dashboard to confirm your opening time and go online to customers.\n\nThank you,\nDigital Book of India`;

    console.log(`[SHIFT NOTIFICATION] Message: ${message}`);
    
    // Real implementation
    if (business.officialEmailAddress) {
        try {
            await sendEmail({
                email: business.officialEmailAddress,
                subject: `Action Required: Confirm Your Shift Opening at ${formattedTime}`,
                message: message,
                html: `<div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f7f6;">
                        <h2 style="color: #333;">Business Opening Confirmation</h2>
                        <p>Hello <strong>${business.businessName}</strong>,</p>
                        <p>Your business is scheduled to open today (<strong>${dayCapitalized}</strong>) for the shift: <strong>${hoursText}</strong>.</p>
                        <p>Please log in to your dashboard to confirm your opening time so you appear "Online" to your customers.</p>
                        <a href="https://digitalbookofindia.com/profile" style="display: inline-block; padding: 10px 20px; background-color: #0ea5e9; color: white; text-decoration: none; border-radius: 5px; margin-top: 10px;">Go to Dashboard</a>
                        <p style="margin-top: 20px; font-size: 12px; color: #777;">Thank you,<br/>Digital Book of India Team</p>
                       </div>`
            });
        } catch (err) {
            console.error(`[SHIFT NOTIFICATION] Failed to send email to ${business.officialEmailAddress}`, err);
        }
    }
};

const runShiftScheduler = async () => {
    try {
        console.log('[SHIFT SCHEDULER] Running minute tick...');
        const now = new Date();
        const currentDayOfWeek = now.getDay();
        const currentDateString = now.toISOString().split('T')[0];

        const settings = await GlobalSettings.findOne() || { shiftNotificationLeadTimeMinutes: 15, autoCloseAfterShiftEnds: true };
        const leadTimeMs = settings.shiftNotificationLeadTimeMinutes * 60 * 1000;

        // 1. Pre-Shift Detection
        // Find all active businesses
        const activeBusinesses = await Business.find({ isActive: true, approvalStatus: 'approved' });
        
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const currentDayName = days[currentDayOfWeek];

        for (const business of activeBusinesses) {
            // Check if the business is officially closed today via weeklyOff or isOpen flag
            if (business.weeklyOff && business.weeklyOff.toLowerCase() === currentDayName) continue;
            if (!business.businessHours || !business.businessHours[currentDayName] || !business.businessHours[currentDayName].isOpen) continue;

            const slots = business.businessHours[currentDayName].slots || [];
            
            for (const slot of slots) {
                if (!slot.open || !slot.close) continue;

                const [startHour, startMinute] = slot.open.split(':').map(Number);
                const [endHour, endMinute] = slot.close.split(':').map(Number);

                const scheduledStartTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startHour, startMinute, 0);
                const scheduledEndTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endHour, endMinute, 0);

                const timeUntilStartMs = scheduledStartTime.getTime() - now.getTime();

                // If time until start is within the lead time (e.g. 15 mins) and the shift hasn't started yet
                if (timeUntilStartMs > 0 && timeUntilStartMs <= leadTimeMs) {
                    // Check if a confirmation already exists for this date and slot ID
                    const existingPrompt = await BusinessOpeningConfirmation.findOne({
                        shiftId: slot._id.toString(),
                        targetDate: currentDateString
                    });

                    if (!existingPrompt) {
                        await BusinessOpeningConfirmation.create({
                            businessId: business._id,
                            shiftId: slot._id.toString(),
                            targetDate: currentDateString,
                            scheduledStartTime,
                            scheduledEndTime,
                            status: 'pending'
                        });

                        await sendPreShiftNotification(business, slot, scheduledStartTime, currentDayName);
                    }
                }
            }
        }

        // 2. Reschedule Detection
        const rescheduledConfirmations = await BusinessOpeningConfirmation.find({
            status: 'rescheduled',
            targetDate: currentDateString
        }).populate('businessId');

        for (const conf of rescheduledConfirmations) {
            const timeUntilRescheduledMs = conf.scheduledStartTime.getTime() - now.getTime();
            if (timeUntilRescheduledMs > 0 && timeUntilRescheduledMs <= leadTimeMs) {
                console.log(`[SHIFT NOTIFICATION] Sending reminder for rescheduled shift to ${conf.businessId.businessName}`);
                await sendPreShiftNotification(conf.businessId, null, conf.scheduledStartTime, currentDayName);
                
                // Set back to pending so they can confirm it
                conf.status = 'pending';
                await conf.save();
            }
        }

        // 3. Auto-Close Logic
        if (settings.autoCloseAfterShiftEnds) {
            // Find all confirmed shifts that have ended
            const endedConfirmations = await BusinessOpeningConfirmation.find({
                status: 'confirmed',
                scheduledEndTime: { $lte: now }
            });

            for (const conf of endedConfirmations) {
                conf.status = 'completed';
                await conf.save();

                await Business.findByIdAndUpdate(conf.businessId, {
                    isCurrentlyOpen: false
                });
                console.log(`[SHIFT SCHEDULER] Auto-closed business ${conf.businessId}`);
            }
        }

    } catch (err) {
        console.error('[SHIFT SCHEDULER] Error:', err);
    }
};

const initShiftScheduler = () => {
    // Run every minute
    cron.schedule('* * * * *', runShiftScheduler);
    console.log('[SHIFT SCHEDULER] Initialized.');
};

module.exports = { initShiftScheduler, runShiftScheduler };
