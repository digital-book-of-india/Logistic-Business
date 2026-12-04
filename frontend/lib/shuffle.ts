"use client";

import { useEffect, useState } from "react";

// Listings are reshuffled every 5 minutes so every business gets a chance to appear on top.
export const SHUFFLE_WINDOW_MS = 5 * 60 * 1000;

export const currentShuffleSeed = () => Math.floor(Date.now() / SHUFFLE_WINDOW_MS);

// Small deterministic PRNG so everyone sees the same order inside one 5-minute window.
function mulberry32(a: number) {
    return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function seededShuffle<T>(items: T[], seed: number): T[] {
    const arr = items.slice();
    const rand = mulberry32(seed * 2654435761);
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Returns the current shuffle seed and updates it exactly when the next 5-minute window starts.
export function useShuffleSeed(): number {
    const [seed, setSeed] = useState<number>(() => currentShuffleSeed());
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        const schedule = () => {
            const wait = SHUFFLE_WINDOW_MS - (Date.now() % SHUFFLE_WINDOW_MS) + 50;
            timer = setTimeout(() => {
                setSeed(currentShuffleSeed());
                schedule();
            }, wait);
        };
        setSeed(currentShuffleSeed());
        schedule();
        return () => clearTimeout(timer);
    }, []);
    return seed;
}
