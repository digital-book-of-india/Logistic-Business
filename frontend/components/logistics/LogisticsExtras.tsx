"use client";

import { useEffect, useState } from "react";
import { Navigation, PackageCheck, ShieldCheck } from "lucide-react";
import { pricingHeadline, type LogisticsListingCard } from "@/components/logistics/LogisticsPartnerCard";

// Logistics partners are ordinary businesses (category "Logistics & Transportation") with an extra
// logistics profile. The generic listing cards (/city, /search, /wishlist) use this block so a
// logistics partner shows the same details here as on the business page.
export const isLogisticsCategory = (cat?: string) => /logistics/i.test(cat || "");

const API = process.env.NEXT_PUBLIC_API_URL || "/api";

// One request for all cards on the page (and for later pages in the same session).
let cache: Map<string, LogisticsListingCard> | null = null;
let inflight: Promise<Map<string, LogisticsListingCard>> | null = null;

function loadLogistics(): Promise<Map<string, LogisticsListingCard>> {
    if (cache) return Promise.resolve(cache);
    if (!inflight) {
        inflight = fetch(`${API}/logistics/listings`)
            .then((r) => r.json())
            .then((j) => {
                const m = new Map<string, LogisticsListingCard>();
                (j?.success && Array.isArray(j.data) ? j.data : []).forEach((x: LogisticsListingCard) => m.set(String(x.businessId), x));
                cache = m;
                return m;
            })
            .catch(() => {
                inflight = null; // allow a retry later
                return new Map<string, LogisticsListingCard>();
            });
    }
    return inflight;
}

export default function LogisticsExtras({ id }: { id: string }) {
    const [data, setData] = useState<LogisticsListingCard | null>(cache?.get(id) ?? null);

    useEffect(() => {
        let alive = true;
        loadLogistics().then((m) => {
            if (alive) setData(m.get(id) ?? null);
        });
        return () => {
            alive = false;
        };
    }, [id]);

    if (!data) return null;
    const services = (data.servicesOffered || []).slice(0, 2);
    const extra = Math.max((data.servicesOffered || []).length - services.length, 0);
    const price = pricingHeadline(data.pricingEntries);
    const coverage = (data.serviceCoverage || []).join(" / ");
    const insured = data.insurance === "Transit insurance available";

    return (
        <div className="overflow-hidden rounded-xl border border-blue-100 bg-blue-50/40">
            <div className="space-y-2 p-2.5">
                {services.length > 0 && (
                    <div className="flex items-center gap-1.5 overflow-hidden">
                        {services.map((s) => (
                            <span
                                key={s}
                                className="min-w-0 truncate rounded-md border border-blue-100 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-blue-700"
                            >
                                {s}
                            </span>
                        ))}
                        {extra > 0 && (
                            <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                                +{extra}
                            </span>
                        )}
                    </div>
                )}
                {(coverage || data.doorToDoorService || insured) && (
                    <ul className="space-y-1 text-[11px] font-semibold text-slate-600">
                        {coverage && (
                            <li className="flex items-center gap-1.5">
                                <Navigation size={12} className="shrink-0 text-blue-500" />
                                <span className="truncate">{coverage}</span>
                            </li>
                        )}
                        {(data.doorToDoorService || insured) && (
                            <li className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                {data.doorToDoorService && (
                                    <span className="flex items-center gap-1.5">
                                        <PackageCheck size={12} className="shrink-0 text-blue-500" /> Door-to-door
                                    </span>
                                )}
                                {insured && (
                                    <span className="flex items-center gap-1.5">
                                        <ShieldCheck size={12} className="shrink-0 text-emerald-500" /> Insured
                                    </span>
                                )}
                            </li>
                        )}
                    </ul>
                )}
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-blue-100 bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-500">
                <span>{price.detail ? "Indicative rate" : "Pricing"}</span>
                <span className="truncate text-right font-black text-[#0d1d3a]">
                    {price.label}
                    {price.detail ? <span className="font-semibold text-slate-400"> / {price.detail}</span> : null}
                </span>
            </div>
        </div>
    );
}
