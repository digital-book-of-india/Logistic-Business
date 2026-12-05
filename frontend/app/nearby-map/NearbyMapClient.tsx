"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Suspense } from "react";

function MapLoader({ label }: { label: string }) {
    return (
        <div className="fixed inset-0 bg-[#f3f7fb] flex flex-col items-center justify-center gap-6 overflow-hidden">
            <div className="absolute top-1/4 left-[10%] w-[420px] h-[420px] rounded-full bg-[#cce1f8]/50 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-1/4 right-[10%] w-[380px] h-[380px] rounded-full bg-[#dbe8f7]/60 blur-[110px] pointer-events-none" />
            <div className="relative w-20 h-20">
                <div className="absolute inset-0 rounded-full border-4 border-[#2563eb]/20 animate-ping" />
                <div className="absolute inset-3 rounded-full bg-white border border-slate-200/90 shadow-[0_10px_28px_-4px_rgba(37,99,235,0.25)]" />
                <div className="absolute inset-[30px] rounded-full bg-[#2563eb]" />
            </div>
            <p className="relative text-slate-600 text-sm font-semibold animate-pulse">{label}</p>
        </div>
    );
}

const NearbyMap = dynamic(() => import("@/components/NearbyMap"), {
    ssr: false,
    loading: () => <MapLoader label="Initializing 3D Map View..." />
});

export default function NearbyMapClient() {
    const router = useRouter();

    // With neither map key set there is nothing to draw, and Mapbox would throw (the global error boundary shows
    // that as "server maintenance"). Say what is actually wrong instead of crashing the page.
    // The Mappls key is the primary map; the Mapbox token is only its fallback.
    if (!process.env.NEXT_PUBLIC_MAPPLS_MAP_KEY && !process.env.NEXT_PUBLIC_MAPBOX_TOKEN) {
        return (
            <div className="min-h-screen bg-[#f3f7fb] flex items-center justify-center px-4">
                <h1 className="sr-only">Nearby Logistics Partner Map — Pincode Partner</h1>
                <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-[0_14px_40px_-22px_rgba(13,29,58,0.3)] p-8 text-center">
                    <p className="text-lg font-black text-[#0d1d3a]">Map is unavailable right now</p>
                    <p className="mt-2 text-sm text-slate-500">
                        The map service is not configured. Please try again later or search logistics partners instead.
                    </p>
                    <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                            type="button"
                            onClick={() => router.push("/search")}
                            className="h-11 px-6 rounded-xl bg-[#2563eb] text-white text-sm font-bold hover:bg-[#1d4ed8] cursor-pointer"
                        >
                            Search logistics partners
                        </button>
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="h-11 px-6 rounded-xl border border-slate-200 bg-white text-sm font-bold text-[#0d1d3a] hover:border-blue-200 cursor-pointer"
                        >
                            Go back
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <Suspense fallback={<MapLoader label="Loading Map Infrastructure..." />}>
            <div className="min-h-screen bg-[#f3f7fb] overflow-hidden">
                <h1 className="sr-only">Nearby Logistics Partner Map — Pincode Partner</h1>
                <NearbyMap onClose={() => router.back()} />
            </div>
        </Suspense>
    );
}
