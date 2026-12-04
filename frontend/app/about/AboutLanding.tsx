"use client";

import { useEffect } from "react";
import "./about.css";
import { ABOUT_HTML } from "./aboutHtml";

// The About page body (HTML + scoped CSS) comes from the old about-subdomain page. It is rendered on
// the server like any other component, so crawlers get all of the text. Only the auto-scrolling
// industries marquee needs JavaScript, which is the same logic the old page had inline.
export default function AboutLanding() {
    useEffect(() => {
        const marquee = document.querySelector<HTMLElement>(".about-landing .ind-marquee");
        const track = document.querySelector<HTMLElement>(".about-landing .ind-track");
        if (!marquee || !track) return;

        // duplicate the content once so the loop wraps seamlessly (guard against running twice in dev)
        if (!track.dataset.duplicated) {
            track.innerHTML += track.innerHTML;
            track.dataset.duplicated = "1";
        }

        const SPEED = 2; // px per frame
        const RESUME_AFTER = 1800; // ms of idle before auto-scroll resumes
        let pos = 1;
        let paused = false;
        let resumeTimer: ReturnType<typeof setTimeout> | undefined;
        let dragging = false;
        let lastX = 0;
        let raf = 0;

        const pause = () => {
            paused = true;
            if (resumeTimer) clearTimeout(resumeTimer);
            resumeTimer = setTimeout(() => { paused = false; }, RESUME_AFTER);
        };
        const onDown = (e: PointerEvent) => {
            if (e.pointerType === "mouse") { dragging = true; lastX = e.clientX; pause(); }
        };
        const onMove = (e: PointerEvent) => {
            if (!dragging) return;
            marquee.scrollLeft -= e.clientX - lastX;
            lastX = e.clientX;
            pause();
        };
        const onUp = () => { dragging = false; };

        marquee.addEventListener("wheel", pause, { passive: true });
        marquee.addEventListener("touchstart", pause, { passive: true });
        marquee.addEventListener("touchmove", pause, { passive: true });
        marquee.addEventListener("pointerdown", onDown);
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);

        const tick = () => {
            const half = track.scrollWidth / 2;
            if (half > 0) {
                if (paused) {
                    pos = marquee.scrollLeft;
                    if (pos >= half + 1) { pos -= half; marquee.scrollLeft = pos; }
                    else if (pos < 1) { pos += half; marquee.scrollLeft = pos; }
                } else {
                    pos += SPEED;
                    if (pos >= half + 1) pos -= half;
                    marquee.scrollLeft = pos;
                }
            }
            raf = requestAnimationFrame(tick);
        };
        marquee.scrollLeft = pos;
        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            if (resumeTimer) clearTimeout(resumeTimer);
            marquee.removeEventListener("wheel", pause);
            marquee.removeEventListener("touchstart", pause);
            marquee.removeEventListener("touchmove", pause);
            marquee.removeEventListener("pointerdown", onDown);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
        };
    }, []);

    return (
        <div
            className="about-landing"
            // room for the fixed site navbar
            style={{ paddingTop: 80 }}
            dangerouslySetInnerHTML={{ __html: ABOUT_HTML }}
        />
    );
}
