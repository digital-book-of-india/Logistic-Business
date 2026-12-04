"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";
import GoogleAuthProviderWrapper from "@/components/GoogleAuthProvider";

import { CartProvider } from "@/context/CartContext";
import FloatingCartBar from "@/components/FloatingCartBar";
import dynamic from "next/dynamic";
import { Suspense } from "react";
import { MotionConfig } from "framer-motion";

// Chat widget is not needed for first paint/interaction — its ~60KB FAQ
// database is kept out of the initial JS bundle and loaded only once the
// browser is idle after hydration.
const BusinessPopup = dynamic(() => import("@/components/BusinessPopup"), { ssr: false });

export default function Providers({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(() => new QueryClient());

    return (
        <ThemeProvider>
            <CartProvider>
                <QueryClientProvider client={queryClient}>
                    <GoogleAuthProviderWrapper>
                        <TooltipProvider>
                            <MotionConfig reducedMotion="user">
                                <Toaster />
                                <Sonner />
                                {children}
                                <FloatingCartBar />
                                <BusinessPopup />
                            </MotionConfig>
                        </TooltipProvider>
                    </GoogleAuthProviderWrapper>
                </QueryClientProvider>
            </CartProvider>
        </ThemeProvider>
    );
}
