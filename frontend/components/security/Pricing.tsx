"use client";

import React, { useEffect, useState } from "react";
import { Tag, Clock } from "lucide-react";
import { getApiBase } from "@/lib/askDbi";
import { Section, type Accent } from "./parts";

// Price of each DBI everyday app. The admin sets it in the admin panel (Product Pricing).
// Until a price is set, the website says "Coming soon". Nothing is ever shown as free.
export type AppKey = "hercare" | "rakshak" | "medimate" | "tripkhata" | "yaaddilao";
type Price = { price: string; period: string; note: string };

export function usePrice(key: AppKey): { loaded: boolean; price: Price | null } {
    const [state, setState] = useState<{ loaded: boolean; price: Price | null }>({ loaded: false, price: null });
    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const res = await fetch(`${getApiBase()}/product-pricing`);
                const json = await res.json();
                const p: Price | undefined = json?.data?.[key];
                if (alive) setState({ loaded: true, price: p && p.price ? p : null });
            } catch {
                if (alive) setState({ loaded: true, price: null });
            }
        })();
        return () => {
            alive = false;
        };
    }, [key]);
    return state;
}

// Fixed price chip for the camera security products (CounterGuard, WatchGuard). Payment happens only in the DBI app.
export function SecurityPriceChip({ price, accent }: { price: string; accent: Accent }) {
    return (
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm" style={{ borderColor: accent.soft }}>
            <Tag size={13} style={{ color: accent.main }} />
            <span className="text-slate-500">Price:</span>
            <span style={{ color: accent.dark }}>{price}</span>
            <span className="font-medium text-slate-400">· request and pay in the DBI app</span>
        </div>
    );
}

// small pill under the hero
export function PriceChip({ appKey, accent }: { appKey: AppKey; accent: Accent }) {
    const { loaded, price } = usePrice(appKey);
    return (
        <div className="mt-3 inline-flex items-center gap-2 rounded-full border bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm" style={{ borderColor: accent.soft }}>
            <Tag size={13} style={{ color: accent.main }} />
            <span className="text-slate-500">Pricing:</span>
            {!loaded ? (
                <span className="text-slate-400">...</span>
            ) : price ? (
                <span style={{ color: accent.dark }}>
                    {price.price}
                    {price.period ? ` ${price.period}` : ""}
                </span>
            ) : (
                <span style={{ color: accent.dark }}>Coming soon</span>
            )}
        </div>
    );
}

export function PricingSection({ appKey, name, accent }: { appKey: AppKey; name: string; accent: Accent }) {
    const { loaded, price } = usePrice(appKey);
    return (
        <Section accent={accent} eyebrow="Pricing" title={`${name} pricing`}>
            <div className="mx-auto max-w-xl rounded-[2rem] border border-slate-200/80 bg-white p-8 text-center shadow-[0_18px_44px_-18px_rgba(15,42,92,0.35)]">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-md" style={{ background: `linear-gradient(135deg, ${accent.main}, ${accent.dark})` }}>
                    {price ? <Tag size={26} /> : <Clock size={26} />}
                </span>
                {!loaded ? (
                    <p className="mt-4 text-sm font-semibold text-slate-400">Loading...</p>
                ) : price ? (
                    <>
                        <p className="mt-4 text-4xl font-black tracking-tight text-[#0d1d3a]">{price.price}</p>
                        {price.period && <p className="mt-1 text-sm font-bold text-slate-500">{price.period}</p>}
                        {price.note && <p className="mt-3 text-sm font-medium text-slate-600">{price.note}</p>}
                    </>
                ) : (
                    <>
                        <p className="mt-4 text-3xl font-black tracking-tight text-[#0d1d3a]">
                            Coming <span className="font-serif font-normal italic" style={{ color: accent.main }}>soon</span>
                        </p>
                        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-600">
                            Pricing for {name} will be announced soon. Ask our AI or write to the DBI team to hear first.
                        </p>
                    </>
                )}
            </div>
        </Section>
    );
}
