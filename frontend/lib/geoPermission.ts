// The browser's location prompt must only appear where location is really needed.
// Everything else reads the position quietly, and only when the visitor has already allowed it.

const ASKED_KEY = "dbi_location_asked";

// true only when the visitor already said "Allow" for this site (never shows a prompt)
export async function isLocationGranted(): Promise<boolean> {
    if (typeof navigator === "undefined" || !navigator.geolocation) return false;
    try {
        const status = await navigator.permissions.query({ name: "geolocation" as PermissionName });
        return status.state === "granted";
    } catch {
        return false; // browser can't tell without asking, so stay silent
    }
}

// Pages that do ask (the home page) ask once, then stay quiet for 30 days, even across new tabs
// and browser restarts. (A browser session flag asked again on every new tab.)
const ASK_AGAIN_AFTER_MS = 30 * 24 * 60 * 60 * 1000;

export function shouldAskLocationOnce(): boolean {
    try {
        const last = Number(localStorage.getItem(ASKED_KEY) || 0);
        if (last && Date.now() - last < ASK_AGAIN_AFTER_MS) return false;
        localStorage.setItem(ASKED_KEY, String(Date.now()));
    } catch {
        /* storage blocked: fall through and ask */
    }
    return true;
}
