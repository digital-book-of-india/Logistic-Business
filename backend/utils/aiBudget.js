// Protects the paid AI: a limit on how many AI answers one visitor can trigger, and an optional daily cap for the whole site.
// Only messages that really go to the AI are counted. Bank answers, saved answers, business-search intros and "not about Pincode Partner"
// replies are free and never counted. Kept in memory (no Redis needed); with several server instances each has its own count.
//
// .env (all optional):
//   BOT_AI_PER_IP       AI answers per visitor per 10 minutes   (default 12)
//   BOT_AI_DAILY_LIMIT  AI answers for the whole site per day   (default 0 = no daily cap)

const WINDOW_MS = 10 * 60 * 1000;
const perIp = new Map(); // ip -> timestamps of recent AI answers
let dayKey = "";
let dayCount = 0;

const num = (v, d) => {
    const n = parseInt(v, 10);
    return Number.isFinite(n) && n >= 0 ? n : d;
};

const ipOf = (req) => {
    const fwd = String((req.headers && req.headers["x-forwarded-for"]) || "").split(",")[0].trim();
    return fwd || req.ip || (req.socket && req.socket.remoteAddress) || "unknown";
};

const prune = (now) => {
    for (const [ip, list] of perIp) {
        const fresh = list.filter((t) => now - t < WINDOW_MS);
        if (fresh.length) perIp.set(ip, fresh);
        else perIp.delete(ip);
    }
};
setInterval(() => prune(Date.now()), 5 * 60 * 1000).unref();

// Call right before an AI request. { ok: true } and the request is counted, or { ok: false, message }.
exports.takeAiBudget = (req, now = Date.now()) => {
    const perIpLimit = num(process.env.BOT_AI_PER_IP, 12);
    const dailyLimit = num(process.env.BOT_AI_DAILY_LIMIT, 0);

    const today = new Date(now).toISOString().slice(0, 10);
    if (today !== dayKey) {
        dayKey = today;
        dayCount = 0;
    }
    if (dailyLimit > 0 && dayCount >= dailyLimit) {
        return { ok: false, message: "Pincode Partner Bot has answered a lot of questions today and needs a short break. Please try again tomorrow, or browse Pincode Partner directly." };
    }

    const ip = ipOf(req);
    const recent = (perIp.get(ip) || []).filter((t) => now - t < WINDOW_MS);
    if (perIpLimit > 0 && recent.length >= perIpLimit) {
        return { ok: false, message: "You have asked a lot of questions in a short time. Please wait a few minutes and try again." };
    }

    recent.push(now);
    perIp.set(ip, recent);
    dayCount += 1;
    return { ok: true };
};

exports._reset = () => {
    perIp.clear();
    dayKey = "";
    dayCount = 0;
};
