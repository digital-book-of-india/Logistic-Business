"use client";

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const SESSION_KEY = 'dbi_analytics_session';
const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // idle > 30 min starts a new session
const HEARTBEAT_MS = 30 * 1000;

const getApiUrl = () => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

// Session id lives in localStorage (shared across tabs) with a rolling
// last-active timestamp so a returning visitor gets a fresh session.
function getSessionId(): string {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (raw) {
            const stored = JSON.parse(raw);
            if (stored?.id && Date.now() - stored.lastActive < IDLE_TIMEOUT_MS) {
                stored.lastActive = Date.now();
                localStorage.setItem(SESSION_KEY, JSON.stringify(stored));
                return stored.id;
            }
        }
    } catch {
        // corrupted storage — start a fresh session
    }
    const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    try {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ id, lastActive: Date.now() }));
    } catch {
        // storage unavailable (private mode) — session still tracked in memory for this load
    }
    return id;
}

function send(payload: Record<string, unknown>, useBeacon = false) {
    try {
        const url = `${getApiUrl()}/analytics/record-visit`;
        const body = JSON.stringify({ sessionId: getSessionId(), ...payload });

        if (useBeacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
            navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
            return;
        }

        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
            keepalive: true
        }).catch(() => {
            // analytics must never break the site
        });
    } catch {
        // ignore — tracking failures are non-fatal
    }
}

export default function AnalyticsTracker() {
    const pathname = usePathname();
    const isFirstView = useRef(true);

    // Page view on hard load and on every SPA route change
    useEffect(() => {
        if (!pathname) return;
        send({
            event: 'pageview',
            path: pathname,
            pageTitle: typeof document !== 'undefined' ? document.title : '',
            referrer: isFirstView.current && typeof document !== 'undefined' ? document.referrer : ''
        });
        isFirstView.current = false;
    }, [pathname]);

    // Heartbeat keeps session duration accurate; exit beacon closes the session
    useEffect(() => {
        const heartbeat = setInterval(() => {
            if (document.visibilityState === 'visible') {
                send({ event: 'heartbeat' });
            }
        }, HEARTBEAT_MS);

        const onPageHide = () => send({ event: 'exit' }, true);
        window.addEventListener('pagehide', onPageHide);

        return () => {
            clearInterval(heartbeat);
            window.removeEventListener('pagehide', onPageHide);
        };
    }, []);

    return null;
}
