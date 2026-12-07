"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Crown } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { PlanKey, isPlanKey, familyOf, cycleOf, familyInfo, priceOf, withGst, rupees } from "@/lib/plans";

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (typeof window === "undefined") return resolve(false);
        if ((window as any).Razorpay) return resolve(true);
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
};

export default function SubscriptionButton({ businessId, planType, onSuccess }: { businessId?: string, planType?: string | null, onSuccess?: () => void }) {
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();

    const plan = isPlanKey(planType) ? (planType as PlanKey) : null;
    const family = plan ? familyOf(plan) : null;
    const cycle = plan ? cycleOf(plan) : null;
    const info = family ? familyInfo(family) : null;
    const priceLabel = info && cycle ? `${rupees(withGst(priceOf(family!, cycle)).total)}` : null;
    const buttonLabel = info && cycle
        ? `Buy ${info.title} (${cycle === "yearly" ? "Yearly" : "Monthly"}) — ${priceLabel}`
        : "Activate Subscription";

    const handleSubscribe = async () => {
        setLoading(true);

        const resScript = await loadRazorpayScript();
        if (!resScript) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Razorpay SDK failed to load. Are you online?",
            });
            setLoading(false);
            return;
        }

        try {
            const getCookie = (name: string) => {
                const value = `; ${document.cookie}`;
                const parts = value.split(`; ${name}=`);
                if (parts.length === 2) return parts.pop()?.split(';').shift();
                return null;
            };

            const token = getCookie('token') || localStorage.getItem('token') || sessionStorage.getItem('token');
            const apiUrl = process.env.NEXT_PUBLIC_API_URL;

            const createRes = await fetch(`${apiUrl}/subscription/create`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ planType })
            });
            
            const createData = await createRes.json();
            
            if (!createData.success) {
                toast({
                    variant: "destructive",
                    title: "Failed",
                    description: createData.error || "Failed to create subscription",
                });
                setLoading(false);
                return;
            }

            const options = {
                key: createData.keyId,
                subscription_id: createData.subscriptionId,
                name: "Pincode Partner",
                description: createData.planLabel || (info ? `${info.title} (${cycle})` : "Subscription"),
                image: "/assets/icon-square-512.png",
                handler: async function (response: any) {
                    try {
                        const verifyRes = await fetch(`${apiUrl}/subscription/verify`, {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_subscription_id: response.razorpay_subscription_id,
                                razorpay_signature: response.razorpay_signature,
                                planType: createData.planType || planType
                            })
                        });

                        const verifyData = await verifyRes.json();

                        if (verifyData.success) {
                            toast({
                                title: "Success!",
                                description: `Your ${info ? info.title.toLowerCase() : ""} subscription is now active.`,
                            });
                            if (onSuccess) onSuccess();
                        } else {
                            toast({
                                variant: "destructive",
                                title: "Verification Failed",
                                description: verifyData.error || "Payment verification failed",
                            });
                        }
                    } catch (err) {
                        toast({
                            variant: "destructive",
                            title: "Error",
                            description: "Payment verification failed",
                        });
                    }
                },
                theme: {
                    color: "#f59e0b",
                },
            };
            
            const rzp1 = new (window as any).Razorpay(options);
            rzp1.on('payment.failed', function (response: any) {
                toast({
                    variant: "destructive",
                    title: "Payment Failed",
                    description: response.error.description,
                });
            });
            rzp1.open();

        } catch (err) {
            toast({
                variant: "destructive",
                title: "Error",
                description: "Something went wrong.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Button 
            onClick={handleSubscribe} 
            disabled={loading}
            className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-white font-semibold flex items-center gap-2"
        >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crown className="h-4 w-4" />}
            {buttonLabel}
        </Button>
    );
}
