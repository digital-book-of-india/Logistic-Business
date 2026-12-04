/**
 * Listing order for search / browse results:
 *   1. has a photo + open right now
 *   2. has a photo + closed right now
 *   3. no photo + open right now
 *   4. no photo + closed right now   (businesses without any image go to the very bottom)
 * Inside each group the original order is kept (the sort is stable).
 *
 * "Open right now" is worked out from the business's weekly hours in Indian time (IST).
 * Businesses that have no hours at all fall back to their stored isCurrentlyOpen flag.
 */
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

const toMinutes = (hhmm) => {
    const m = /^(\d{1,2}):(\d{2})/.exec(hhmm || '');
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

const nowInIndia = (now = new Date()) => {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Kolkata',
        weekday: 'long',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    }).formatToParts(now);
    const get = (t) => (parts.find((p) => p.type === t) || {}).value || '';
    return {
        day: DAYS.indexOf(get('weekday').toLowerCase()),
        minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute'))
    };
};

const slotOpen = (slot, minutes) => {
    const open = toMinutes(slot && slot.open);
    const close = toMinutes(slot && slot.close);
    if (open === null || close === null) return false;
    if (open === 0 && (close === 1439 || close === 0)) return true; // open 24 hours
    if (close === 1439) return minutes >= open; // "until midnight"
    return close > open ? minutes >= open && minutes < close : minutes >= open || minutes < close;
};

const hasAnySlot = (hours) =>
    !!hours && Object.values(hours).some((d) => d && Array.isArray(d.slots) && d.slots.length > 0);

const isOpenNow = (business, now = new Date()) => {
    const hours = business.businessHours;
    if (!hasAnySlot(hours)) return !!business.isCurrentlyOpen;
    const { day, minutes } = nowInIndia(now);
    const today = hours[DAYS[day]];
    if (!today || today.isOpen === false) return false;
    return (today.slots || []).some((s) => slotOpen(s, minutes));
};

const hasImage = (business) =>
    !!(business.coverImage || (Array.isArray(business.gallery) && business.gallery.length > 0));

const groupOf = (business, now) => (hasImage(business) ? 0 : 2) + (isOpenNow(business, now) ? 0 : 1);

// tierOf (optional): 0 = best match, 1 = weaker match. Relevance comes first, then photo / open-now.
const rankBusinesses = (businesses, now = new Date(), tierOf = null) => {
    const keyed = businesses.map((b, i) => ({ b, i, g: (tierOf ? tierOf(b) * 10 : 0) + groupOf(b, now) }));
    keyed.sort((x, y) => x.g - y.g || x.i - y.i);
    return keyed.map((k) => k.b);
};

module.exports = { rankBusinesses, isOpenNow, hasImage };
