"use client";
import { useState, useEffect, Suspense } from "react";
import { Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";
import { useRouter } from "next/navigation";
import RegisterPageContent from "./components/RegisterPageContent";
import { isPlanKey } from "@/lib/plans";

export default function CommunityRegisterClient() {
    const router = useRouter();
    // The form is not shown until it is known that a plan was chosen: with none, the person goes to the plans page first,
    // so the form never flashes on the screen. KYC, update and the DigiLocker return open the form straight away.
    const [ready, setReady] = useState(false);
    useEffect(() => {
        const q = new URLSearchParams(window.location.search);
        const mode = q.get("mode");
        if (isPlanKey(q.get("plan")) || mode === "kyc" || mode === "update" || q.get("digilocker")) {
            setReady(true);
            return;
        }
        router.replace("/mapping-plans?from=register");
    }, [router]);

    useEffect(() => {
        const checkAuth = async () => {
            // KYC / update screens are for logged-in businesses, never redirect them away
            const mode = new URLSearchParams(window.location.search).get('mode');
            if (mode === 'kyc' || mode === 'update') return;
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
                    credentials: 'include'
                });
                const data = await res.json();
                if (data.success && data.data) {
                    const isBusiness = !!data.data.businessName || !!data.data.officialEmailAddress;
                    router.push(isBusiness ? '/profile' : '/user-profile');
                    return;
                }
            } catch (err) {
            }
        };
        checkAuth();
    }, [router]);

    return (
        <div className="min-h-screen bg-slate-50 relative overflow-hidden text-slate-900 font-sans flex flex-col">
            <CursorGlow />
            <Navbar />
            <div className="flex-1">
                <Suspense fallback={
                    <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
                        <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto" />
                    </div>
                }>
                    {ready ? (
                        <RegisterPageContent />
                    ) : (
                        <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
                            <Loader2 className="w-16 h-16 text-primary animate-spin mx-auto" />
                        </div>
                    )}
                </Suspense>
            </div>
            <Footer />
        </div>
    );
}
