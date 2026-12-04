// Open / Closed worked out from the business's weekly hours, in Indian time (IST),
// so it is correct whatever the visitor's or the server's timezone is.

type Slot = { open?: string; close?: string };
type Day = { isOpen?: boolean; slots?: Slot[] };
export type WeeklyHours = Record<string, Day> | null | undefined;

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const toMinutes = (hhmm?: string): number | null => {
    if (!hhmm) return null;
    const m = /^(\d{1,2}):(\d{2})/.exec(hhmm);
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]);
};

// current weekday index (0 = Sunday) and minutes since midnight in IST
function nowInIndia(now: Date) {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        weekday: "long",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value || "";
    const day = DAYS.indexOf(get("weekday").toLowerCase());
    const hour = Number(get("hour")) % 24;
    return { day, minutes: hour * 60 + Number(get("minute")) };
}

const hasSlots = (hours: WeeklyHours) =>
    !!hours && Object.values(hours).some((d) => d && Array.isArray(d.slots) && d.slots.length > 0);

const slotOpen = (slot: Slot, minutes: number) => {
    const open = toMinutes(slot.open);
    const close = toMinutes(slot.close);
    if (open === null || close === null) return false;
    // 00:00 to 23:59 (or 00:00 to 00:00) means open all day, 24 hours
    if (open === 0 && (close === 1439 || close === 0)) return true;
    // a closing time of 23:59 means 'until midnight'
    if (close === 1439) return minutes >= open;
    // a slot like 18:00-02:00 runs past midnight
    return close > open ? minutes >= open && minutes < close : minutes >= open || minutes < close;
};

// true when a slot spans the whole day (00:00-23:59 or 00:00-00:00), i.e. "open 24 hours"
export function isAllDaySlot(open?: string, close?: string): boolean {
    const o = toMinutes(open);
    const c = toMinutes(close);
    if (o === null || c === null) return false;
    return o === 0 && (c === 1439 || c === 0);
}

// true / false when the hours are known, null when the business has no hours at all
export function openNowFromHours(hours: WeeklyHours, now: Date = new Date()): boolean | null {
    if (!hasSlots(hours)) return null;
    const { day, minutes } = nowInIndia(now);
    const today = hours![DAYS[day]];
    if (!today || today.isOpen === false) return false;
    return (today.slots || []).some((s) => slotOpen(s, minutes));
}

// Hours win; the stored flag is only used for businesses that have no hours.
export function isOpenNow(business: { businessHours?: WeeklyHours; isCurrentlyOpen?: boolean }): boolean {
    const fromHours = openNowFromHours(business.businessHours);
    return fromHours === null ? !!business.isCurrentlyOpen : fromHours;
}
