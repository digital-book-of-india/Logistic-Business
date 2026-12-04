"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Phone, BadgeCheck, IndianRupee, Truck } from "lucide-react";
import { coverUrl, type BotListing } from "@/lib/askDbi";

export default function AskListingCards({ listings, onNavigate }: { listings: BotListing[]; onNavigate?: () => void }) {
  return (
    <div className="mt-2 flex flex-col gap-2 w-full">
      {listings.map((l) => {
        const img = coverUrl(l.coverImage);
        return (
          <div
            key={l.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex"
          >
            <div className="w-24 sm:w-28 shrink-0 bg-slate-100 relative">
              {img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={img}
                  alt={l.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = "none";
                  }}
                />
              ) : null}
            </div>
            <div className="flex-1 min-w-0 p-3">
              <div className="flex items-center gap-1.5">
                <p className="font-bold text-slate-900 text-xs sm:text-sm truncate">{l.name}</p>
              </div>
              <p className="text-[11px] text-blue-700 font-semibold truncate">{l.category}</p>
              <p className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 shrink-0" />
                {[l.city, l.state].filter(Boolean).join(", ") || l.address}
                {l.distanceKm != null && (
                  <span className="text-blue-600 font-semibold shrink-0">
                    · {l.distanceKm} km away
                  </span>
                )}
                {l.routeOffKm != null && (
                  <span className="text-orange-600 font-semibold shrink-0">
                    · {l.routeOffKm} km off route
                  </span>
                )}
              </p>
              {l.logistics && (
                <div className="mt-1.5 space-y-1">
                  {l.logistics.services.length > 0 && (
                    <p className="text-[10.5px] text-slate-600 line-clamp-1">
                      {l.logistics.services.slice(0, 3).join(" · ")}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <IndianRupee className="w-2.5 h-2.5" /> {l.logistics.pricing}
                    </span>
                    {l.logistics.doorToDoor && (
                      <span className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                        <Truck className="w-2.5 h-2.5" /> Door-to-door
                      </span>
                    )}
                    {l.logistics.coverage.length > 0 && (
                      <span className="text-[10.5px] text-slate-500">{l.logistics.coverage.join(", ")}</span>
                    )}
                  </div>
                </div>
              )}
              <div className="mt-2 flex items-center gap-2">
                <Link
                  href={`/business/${l.id}`}
                  onClick={() => onNavigate?.()}
                  className="text-[11px] font-bold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-full"
                >
                  View
                </Link>
                {l.routeOffKm != null && (
                  <button
                    type="button"
                    onClick={() => {
                      // the map is already open with the route: it re-routes to this place
                      window.dispatchEvent(new CustomEvent("dbi-route-to", { detail: { id: l.id } }));
                      onNavigate?.();
                    }}
                    className="text-[11px] font-bold text-white bg-orange-500 hover:bg-orange-600 px-3 py-1.5 rounded-full cursor-pointer"
                  >
                    Add stop
                  </button>
                )}
                {l.phone && (
                  <a
                    href={`tel:${l.phone}`}
                    className="text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-full flex items-center gap-1"
                  >
                    <Phone className="w-3 h-3" /> Call
                  </a>
                )}
              </div>
            </div>
          </div>
        );
      })}
      <Link
        href="/search"
        onClick={() => onNavigate?.()}
        className="text-[11px] font-bold text-blue-700 hover:underline self-start px-1"
      >
        Search more businesses →
      </Link>
    </div>
  );
}
