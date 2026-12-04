"use client";

import { useRef } from "react";

interface OtpInputProps {
    value: string;
    onChange: (value: string) => void;
    length?: number;
    danger?: boolean;
    autoFocus?: boolean;
}

// Segmented numeric code input with paste, backspace and arrow-key support.
export default function OtpInput({ value, onChange, length = 6, danger, autoFocus }: OtpInputProps) {
    const refs = useRef<(HTMLInputElement | null)[]>([]);
    const digits = Array.from({ length }, (_, i) => value[i] || "");
    const last = length - 1;

    const update = (next: string) => onChange(next.replace(/\D/g, "").slice(0, length));

    const handleChange = (i: number, raw: string) => {
        const d = raw.replace(/\D/g, "");
        if (!d) return;
        if (d.length > 1) {
            update(value.slice(0, i) + d);
            refs.current[Math.min(i + d.length, last)]?.focus();
            return;
        }
        const arr = [...digits];
        arr[i] = d;
        update(arr.join(""));
        if (i < last) refs.current[i + 1]?.focus();
    };

    const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace") {
            e.preventDefault();
            const arr = [...digits];
            if (arr[i]) {
                arr[i] = "";
            } else if (i > 0) {
                arr[i - 1] = "";
                refs.current[i - 1]?.focus();
            }
            onChange(arr.join("").slice(0, length));
        } else if (e.key === "ArrowLeft" && i > 0) {
            refs.current[i - 1]?.focus();
        } else if (e.key === "ArrowRight" && i < last) {
            refs.current[i + 1]?.focus();
        }
    };

    const focusRing = danger ? "focus:border-red-400 focus:ring-red-100" : "focus:border-blue-400 focus:ring-blue-100";

    return (
        <div className="flex justify-center gap-2 sm:gap-3">
            {digits.map((d, i) => (
                <input
                    key={i}
                    ref={el => { refs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={i === 0 ? "one-time-code" : "off"}
                    autoFocus={autoFocus && i === 0}
                    maxLength={length}
                    value={d}
                    aria-label={`Digit ${i + 1}`}
                    onChange={e => handleChange(i, e.target.value)}
                    onKeyDown={e => handleKeyDown(i, e)}
                    onFocus={e => e.target.select()}
                    onPaste={e => {
                        e.preventDefault();
                        const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
                        if (pasted) {
                            update(pasted);
                            refs.current[Math.min(pasted.length, last)]?.focus();
                        }
                    }}
                    className={`w-11 h-[52px] sm:w-14 sm:h-16 rounded-xl sm:rounded-2xl text-center text-xl sm:text-2xl font-black text-[#0d1d3a] outline-none transition-all border focus:ring-4 focus:bg-white ${focusRing} ${d
                        ? (danger ? "bg-red-50/60 border-red-200" : "bg-blue-50/60 border-blue-200")
                        : "bg-slate-50 border-slate-200"
                        } shadow-[inset_0_2px_4px_rgba(15,23,42,0.04)]`}
                />
            ))}
        </div>
    );
}
