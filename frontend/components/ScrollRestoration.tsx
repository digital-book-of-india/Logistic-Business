"use client";

/**
 * Fixes back/forward navigation losing the scroll position.
 *
 * Next's App Router restores scroll on popstate, but it does it once, immediately —
 * before pages that fetch their data client-side (search, explore, category and
 * business listings all do) have rendered their content. The document is still
 * short at that moment, the restore is clamped near the top, and by the time the
 * list paints the user is left wherever that clamp landed ("kahi bhi").
 *
 * This component:
 *  - continuously records window.scrollY per URL in sessionStorage,
 *  - on a real back/forward (popstate) navigation, re-applies the saved position
 *    (synchronously, before the browser paints, via useLayoutEffect) and keeps
 *    re-applying while the page grows (async content loading) until it lands,
 *    the user takes over, or a 2s safety cap is hit,
 *  - if the very first attempt can't reach the saved position yet (the page is
 *    still short), the page is hidden for that sliver of time — capped at
 *    300ms — instead of letting the user see it snap into place mid-jump.
 *
 * Forward navigations (clicking a card / link) are left untouched — Next already
 * scrolls those to the top.
 */

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const key = (url: string) => `dbi:scroll:${url}`;

// useLayoutEffect warns during SSR (no DOM/paint exists there); this component
// is client-only behavior (renders null), so fall back to useEffect on the server.
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function ScrollRestorationInner() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    // Back/forward is detected by elimination: a route change that was NOT
    // preceded by a pushState / URL-changing replaceState is a history traversal.
    // (Listening for popstate doesn't work — Next commits the restored route,
    // and runs the effect below, before our popstate listener fires.)
    // Starts true so the initial load is never treated as a restore.
    const pushedRef = useRef(true);
    // Decision for the current URL, kept in a ref so StrictMode's double effect
    // run and same-URL re-runs reuse it instead of re-deciding.
    const decisionRef = useRef<{ url: string; pop: boolean } | null>(null);

    useEffect(() => {
        // The browser's own auto-restore and Next's restore would otherwise both
        // fight this component for the same scroll position on every back/forward
        // navigation, producing a visible double jump ("page looks like it loads
        // twice"). Taking manual control removes the browser's layer; the rest of
        // this file already accounts for Next's single, early restore.
        const prevScrollRestoration = window.history.scrollRestoration;
        if ("scrollRestoration" in window.history) {
            window.history.scrollRestoration = "manual";
        }

        const origPush = window.history.pushState;
        const origReplace = window.history.replaceState;
        window.history.pushState = function (...args: Parameters<typeof origPush>) {
            pushedRef.current = true;
            return origPush.apply(this, args);
        };
        window.history.replaceState = function (...args: Parameters<typeof origReplace>) {
            // Next also calls replaceState (same URL) while restoring a history
            // entry — only a replace that changes the URL is a real navigation.
            const next = args[2];
            if (next != null && new URL(String(next), window.location.href).href !== window.location.href) {
                pushedRef.current = true;
            }
            return origReplace.apply(this, args);
        };

        return () => {
            window.history.pushState = origPush;
            window.history.replaceState = origReplace;
            if ("scrollRestoration" in window.history) {
                window.history.scrollRestoration = prevScrollRestoration;
            }
        };
    }, []);

    useIsomorphicLayoutEffect(() => {
        const qs = searchParams?.toString();
        const url = qs ? `${pathname}?${qs}` : pathname;

        // ---- record the scroll position for this URL as the user scrolls ----
        let saveRaf = 0;
        let restoring = false;
        const save = () => {
            // While we're chasing the saved position the page is still short and
            // our own scrollTo gets clamped — don't record those values.
            if (restoring) return;
            cancelAnimationFrame(saveRaf);
            saveRaf = requestAnimationFrame(() => {
                if (restoring) return;
                // The URL already changed (navigation in progress) — this scroll
                // belongs to the next page, not the one we're recording.
                if (decodeURI(window.location.pathname) + window.location.search !== decodeURI(url)) return;
                try {
                    sessionStorage.setItem(key(url), String(window.scrollY));
                } catch {
                    /* storage unavailable — nothing we can do */
                }
            });
        };
        window.addEventListener("scroll", save, { passive: true });

        // ---- only act on genuine back/forward navigations ----
        if (decisionRef.current?.url !== url) {
            decisionRef.current = { url, pop: !pushedRef.current };
            pushedRef.current = false;
        }
        const decision = decisionRef.current;
        const wasPop = decision.pop;

        let cancelled = false;
        let ro: ResizeObserver | null = null;
        let stopTimer = 0;
        let settleTimer = 0;
        const userEvents = ["wheel", "touchstart", "keydown", "pointerdown"];
        let userIntent: (() => void) | null = null;

        let revealTimer = 0;
        let revealed = true;
        const reveal = () => {
            if (revealed) return;
            revealed = true;
            clearTimeout(revealTimer);
            document.documentElement.style.visibility = "";
        };

        const cleanup = () => {
            cancelled = true;
            restoring = false;
            ro?.disconnect();
            ro = null;
            clearTimeout(stopTimer);
            clearTimeout(settleTimer);
            reveal();
            if (userIntent) {
                userEvents.forEach((evt) => window.removeEventListener(evt, userIntent!));
                userIntent = null;
            }
        };

        if (wasPop) {
            let target = 0;
            try {
                target = parseInt(sessionStorage.getItem(key(url)) || "0", 10) || 0;
            } catch {
                target = 0;
            }

            if (target > 0) {
                restoring = true;
                revealed = false;
                // Restore is over (landed, user took over, or cap hit) — unlike the
                // effect cleanup, this also drops the restore decision.
                const finish = () => {
                    decision.pop = false;
                    cleanup();
                };
                // If the saved position can't be reached yet (page is still short —
                // async content hasn't painted), landing exactly there would be a
                // visible jump. Hide the page for that sliver of time instead and
                // reveal only once we're actually at the right spot — capped short
                // so a stubborn page never just stays blank.
                const maybeReveal = () => {
                    if (!revealed && Math.abs(window.scrollY - target) <= 4) reveal();
                };
                const apply = () => {
                    if (cancelled) return;
                    window.scrollTo({
                        top: target,
                        left: 0,
                        behavior: "instant" as ScrollBehavior,
                    });
                    maybeReveal();
                };

                // A single jump, not a volley of them: each call just (re)arms a
                // short quiet-period timer, so a burst of resizes while content
                // streams in (images, fetched lists) collapses into one landing
                // instead of visibly snapping the page several times in a row.
                const scheduleApply = (delay: number) => {
                    clearTimeout(settleTimer);
                    settleTimer = window.setTimeout(apply, delay);
                };

                apply(); // synchronous, runs before this paint — covers pages whose
                         // content is already tall enough (the common case).
                if (!revealed) {
                    document.documentElement.style.visibility = "hidden";
                    revealTimer = window.setTimeout(reveal, 300);
                }
                requestAnimationFrame(apply);
                scheduleApply(120);

                // Re-apply while the document keeps growing (data still loading).
                if (typeof ResizeObserver !== "undefined") {
                    ro = new ResizeObserver(() => scheduleApply(120));
                    ro.observe(document.documentElement);
                    ro.observe(document.body);
                }

                // Stop chasing if the user starts scrolling themselves.
                userIntent = () => finish();
                userEvents.forEach((evt) =>
                    window.addEventListener(evt, userIntent!, { passive: true })
                );

                // Safety cap so we never fight the page forever.
                stopTimer = window.setTimeout(finish, 2000);
            }
        }

        return () => {
            window.removeEventListener("scroll", save);
            cancelAnimationFrame(saveRaf);
            cleanup();
            // Don't save here: by the time this cleanup runs Next has already
            // scrolled the new route to the top, so window.scrollY is 0 and
            // would overwrite this page's real position. The scroll listener
            // above has already recorded it.
        };
    }, [pathname, searchParams]);

    return null;
}

export default function ScrollRestoration() {
    // useSearchParams needs a Suspense boundary during prerender.
    return <ScrollRestorationInner />;
}
