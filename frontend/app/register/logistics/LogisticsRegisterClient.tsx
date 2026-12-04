"use client";

import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LogisticsForm from "@/components/logistics/LogisticsForm";

export default function LogisticsRegisterClient() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
            <Navbar />
            <div className="flex-1">
                <Suspense fallback={
                    <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
                        <Loader2 className="w-14 h-14 text-blue-600 animate-spin mx-auto" />
                    </div>
                }>
                    <LogisticsForm />
                </Suspense>
            </div>
            <Footer />
        </div>
    );
}
