"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CityListings, { type CardItem } from "@/components/CityListings";
import { useAuth } from "@/hooks/useAuth";

// The businesses the visitor saved with the heart icon (stored on this device, ids in
// localStorage "dbi_favorites"). Only for logged-in visitors, the same rule as the heart itself.
export default function WishlistClient() {
    const router = useRouter();
    const { isLoggedIn, loading: authLoading } = useAuth();
    const [items, setItems] = useState<CardItem[] | null>(null);

    useEffect(() => {
        if (authLoading) return;
        if (!isLoggedIn) {
            router.replace("/login?redirect=/wishlist");
            return;
        }
        let cancelled = false;
        let ids: string[] = [];
        try {
            const saved = JSON.parse(localStorage.getItem("dbi_favorites") || "[]");
            if (Array.isArray(saved)) ids = saved.filter((x) => typeof x === "string");
        } catch {}

        const API = process.env.NEXT_PUBLIC_API_URL || "/api";
        Promise.all(
            ids.map((id) =>
                fetch(`${API}/business/public/${id}`)
                    .then((r) => r.json())
                    .then((d) => (d?.success && d.data ? (d.data as CardItem) : null))
                    .catch(() => null)
            )
        ).then((list) => {
            if (!cancelled) setItems(list.filter(Boolean) as CardItem[]);
        });
        return () => {
            cancelled = true;
        };
    }, [authLoading, isLoggedIn, router]);

    const loading = authLoading || !isLoggedIn || items === null;

    return (
        <div className="min-h-screen bg-[#f8fafc] text-[#0d1d3a]">
            <Navbar />
            <main className="mx-auto w-full max-w-[1440px] px-4 pb-16 pt-28 font-sans sm:px-6 sm:pt-32 lg:px-10">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-[#2563eb]">
                    <Heart size={14} /> Saved
                </div>
                <h1 className="mt-2 text-2xl font-black tracking-tight text-[#0d1d3a] sm:text-3xl">
                    My <span className="text-[#2563eb]">Wishlist</span>
                </h1>

                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="h-8 w-8 animate-spin text-[#2563eb]" />
                    </div>
                ) : items && items.length === 0 ? (
                    <div className="mt-8 rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-14 text-center">
                        <Heart size={32} className="mx-auto text-slate-300" />
                        <p className="mt-3 text-sm font-bold text-[#0d1d3a]">No saved logistics partners yet</p>
                        <p className="mt-1 text-sm text-slate-500">Tap the heart on a transporter, courier partner, or warehouse to save it here.</p>
                        <Link
                            href="/business"
                            className="mt-5 inline-flex rounded-xl bg-[#2563eb] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1d4ed8]"
                        >
                            Find logistics partners
                        </Link>
                    </div>
                ) : (
                    <>
                        <p className="mt-1 text-sm text-slate-500">
                            {items?.length} saved {items?.length === 1 ? "logistics partner" : "logistics partners"}
                        </p>
                        <CityListings
                            items={items || []}
                            onFavoritesChange={(ids) =>
                                setItems((prev) => (prev ? prev.filter((b) => ids.includes(b._id)) : prev))
                            }
                        />
                    </>
                )}
            </main>
            <Footer />
        </div>
    );
}
