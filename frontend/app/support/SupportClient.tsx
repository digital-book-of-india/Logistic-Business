



"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorGlow from "@/components/CursorGlow";
import ObfuscatedEmail from "@/components/ObfuscatedEmail";
import { motion } from "framer-motion";
import { 
    HelpCircle, MessageSquare, Phone, Mail, 
    Search, ChevronRight, Zap,
    Send, User, AlertCircle, Sparkles, CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useRouter, usePathname } from "next/navigation";

export default function SupportClient() {
    const { isLoggedIn, user, type } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [mounted, setMounted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        setMounted(true);
    }, []);

    const faqs = [
        {
            q: "What is Pincode Partner (Pincode Partner)?",
            a: "Pincode Partner is India's verified logistics and freight network, connecting shippers with transporters, FTL/PTL fleet operators, warehouses and courier partners through a verified online identity and nationwide visibility."
        },
        {
            q: "How can I register my business on Pincode Partner?",
            a: "You can register by clicking the 'Business Portal' button on the navbar, filling in your business details, and completing the physical and digital verification process."
        },
        {
            q: "Is verification mandatory for all listings?",
            a: "Yes, to maintain trust and accuracy, every business listed on Pincode Partner undergoes a rigorous verification process to ensure authenticity."
        },
        {
            q: "How long does the verification process take?",
            a: "Typically, the verification process is completed within 3 to 4 days after all necessary documents and location details are submitted."
        },
        {
            q: "What is the 'Accuracy Shield'?",
            a: "Accuracy Shield is our proprietary program that ensures business information (location, contact, timing) remains 100% accurate through regular updates and community feedback."
        },
        {
            q: "Can I list my business if I don't have a physical store?",
            a: "Pincode Partner is primarily focused on physical discovery. However, service-based professionals can list their operating areas to be discoverable by local customers."
        },
        {
            q: "How do I update my business hours or location?",
            a: "You can update your details anytime through your Business Dashboard. Changes will be reflected once they are briefly reviewed by our moderation team."
        },
        {
            q: "What are the benefits of joining the Pincode Partner Community?",
            a: "Members get access to networking forums, early-bird ad credits, participation in national sales, and priority support for business expansion."
        },
        {
            q: "How does Pincode Partner help in local discovery?",
            a: "Our proximity-based search engine ensures that your business appears to customers who are physically near your location or searching for services in your specific area."
        },
        {
            q: "Is there a cost to list my business?",
            a: "We offer various plans, including a basic listing option. For advanced features like priority search and detailed analytics, you can explore our premium enterprise solutions."
        },
        {
            q: "How can I report a data error on a listing?",
            a: "You can use the 'Report Data Error' link found on any business listing page or in the footer to help us maintain the highest data quality."
        },
        {
            q: "What should I do if I forget my login credentials?",
            a: "You can use the 'Forgot Password' link on the login page to reset your credentials via your registered email or phone number."
        }
    ];

    const filteredFaqs = faqs.filter(
        (f) =>
            f.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.a.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        
        if (!isLoggedIn) {
            toast.error("Please log in to submit a support ticket.");
            router.push(`/login?redirect=${pathname}`);
            return;
        }

        setIsSubmitting(true);
        
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            const formData = new FormData(e.currentTarget);
            const payload = {
                name: formData.get("name"),
                email: formData.get("email"),
                message: formData.get("message"),
                submittedBy: user?._id || user?.id,
                submittedByModel: type === "business" ? "Business" : "User"
            };

            const res = await fetch(`${API_URL}/support/tickets`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Server error");

            toast.success("Problem reported successfully! Our team will get back to you.");
            e.currentTarget.reset();
        } catch {
            toast.error("Failed to submit report. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div 
            suppressHydrationWarning
            className="min-h-screen bg-white relative overflow-hidden select-none text-[#0b192c] font-sans antialiased"
        >
            {/* Safe Client Only Cursor Glow */}
            {mounted && <CursorGlow />}

            {/* Ambient Geometry Bubbles */}
            <div className="absolute -top-12 -right-14 w-60 sm:w-80 h-60 sm:h-80 rounded-full bg-[#cadbec]/75 pointer-events-none -z-0" />
            <div className="absolute top-[24%] -left-20 w-64 sm:w-88 h-64 sm:h-88 rounded-full bg-[#d2e2f0]/65 pointer-events-none -z-0" />
            <div className="absolute top-[55%] -right-24 w-68 sm:w-92 h-68 sm:h-92 rounded-full bg-[#d6e5f3]/65 pointer-events-none -z-0" />
            <div className="absolute bottom-16 -left-16 w-52 sm:w-72 h-52 sm:h-72 rounded-full bg-[#cee0f0]/60 pointer-events-none -z-0" />

            <Navbar />
            
            <main className="pt-28 sm:pt-36 lg:pt-40 pb-24 relative z-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
                    
                    {/* Top Decorative Rule & Subtitle Header */}
                    <div className="flex items-center justify-center gap-4 sm:gap-8 mb-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-blue-300 to-blue-500" />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center px-4"
                        >
                            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[10.5px] font-black uppercase tracking-[0.22em] text-[#1d4ed8] shadow-xs">
                                <Sparkles size={12} className="text-amber-500 fill-amber-500" />
                                <span>HELP &amp; RESOLUTION DESK</span>
                            </span>
                        </motion.div>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-blue-300 to-blue-500" />
                    </div>

                    {/* Hero Header Section */}
                    <div className="text-center mb-12 sm:mb-16 space-y-3.5 max-w-3xl mx-auto">
                        <motion.h1 
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-3xl sm:text-5xl lg:text-[56px] font-display font-black text-[#0b192c] uppercase tracking-tight leading-[1.12]"
                        >
                            Support <span className="text-[#2563eb] font-serif italic normal-case font-bold tracking-normal">&amp; FAQs</span>
                        </motion.h1>

                        <motion.p 
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-sm sm:text-base lg:text-[17px] text-slate-600 max-w-2xl mx-auto leading-[1.8] font-medium"
                        >
                            Have queries about registering as a transporter, courier partner or warehouse, verification, or community benefits? Find instant answers or submit a ticket.
                        </motion.p>
                    </div>

                    {/* Elevated Search Bar */}
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="max-w-2xl mx-auto mb-16 relative"
                    >
                        <div className="relative flex items-center rounded-2xl sm:rounded-full bg-white border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.06)] hover:border-blue-400 focus-within:border-blue-500 focus-within:shadow-[0_12px_36px_rgba(37,99,235,0.12)] transition-all overflow-hidden p-1.5">
                            <div className="pl-4 pr-2 text-[#2563eb]">
                                <Search size={20} />
                            </div>
                            <Input 
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search help articles (e.g. verification, listing, plans)..." 
                                className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-xs sm:text-sm font-semibold text-[#0b192c] placeholder:text-slate-400 h-11 bg-transparent px-2"
                            />
                            {searchQuery && (
                                <button 
                                    onClick={() => setSearchQuery("")}
                                    className="px-3 py-1 text-[11px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-wider transition-colors cursor-pointer"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </motion.div>

                    {/* Main Split Section: FAQs (Left) & Report a Problem (Right) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                        
                        {/* FAQ Section (7 cols) */}
                        <div className="lg:col-span-7">
                            <div className="flex items-center gap-3.5 mb-6">
                                <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200/80 flex items-center justify-center text-[#2563eb] shadow-xs">
                                    <MessageSquare size={20} />
                                </div>
                                <div>
                                    <h2 className="text-xl sm:text-2xl font-display font-black text-[#0b192c]">
                                        Frequently Asked Questions
                                    </h2>
                                    <p className="text-xs text-slate-500 font-semibold">Immediate answers to common queries</p>
                                </div>
                            </div>

                            {filteredFaqs.length === 0 ? (
                                <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-8 shadow-xs">
                                    <p className="text-[#0b192c] font-black text-base mb-1">No matching questions found</p>
                                    <p className="text-xs text-slate-500">Try searching for keywords like &quot;verification&quot;, &quot;listing&quot;, or &quot;cost&quot;.</p>
                                </div>
                            ) : (
                                <Accordion type="single" collapsible className="w-full space-y-3.5">
                                    {filteredFaqs.map((faq, i) => (
                                        <AccordionItem 
                                            key={i} 
                                            value={`item-${i}`}
                                            className="border border-slate-200/90 rounded-2xl bg-white shadow-[0_4px_16px_rgba(15,23,42,0.02)] hover:border-blue-300 transition-all duration-300 overflow-hidden px-6"
                                        >
                                            <AccordionTrigger className="text-left font-display font-bold text-sm sm:text-base text-[#0b192c] hover:text-[#2563eb] hover:no-underline py-5 transition-colors">
                                                {faq.q}
                                            </AccordionTrigger>
                                            {/* forceMount keeps the answer in the server HTML (Radix hides it with the
                                                `hidden` attribute while closed) so crawlers / AI fetchers can read it */}
                                            <AccordionContent forceMount className="text-slate-600 text-xs sm:text-[13.5px] leading-relaxed pb-5 font-medium border-t border-slate-100 pt-3">
                                                {faq.a}
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            )}
                        </div>

                        {/* Report Form Column (5 cols) */}
                        <div className="lg:col-span-5">
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className="sticky top-32 p-7 sm:p-9 rounded-[2.4rem] bg-gradient-to-b from-white via-white to-blue-50/30 border border-slate-200/90 shadow-[0_16px_40px_rgba(15,23,42,0.06)] relative overflow-hidden"
                            >
                                <div className="absolute -right-8 -top-8 w-28 h-28 bg-blue-100/50 rounded-full blur-xl pointer-events-none" />

                                <div className="relative z-10">
                                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[10px] font-black uppercase tracking-wider text-[#1d4ed8] w-fit mb-4">
                                        <HelpCircle size={12} />
                                        <span>DIRECT ASSISTANCE</span>
                                    </div>

                                    <h2 className="text-2xl sm:text-3xl font-display font-black text-[#0b192c] tracking-tight mb-2">
                                        Report a <span className="text-[#2563eb]">Problem</span>
                                    </h2>

                                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-6 font-medium">
                                        Encountered an issue with your account or listing? Describe it below or reach out to{" "}
                                        <ObfuscatedEmail user="support" domain="pincodepartner.com" className="text-[#2563eb] font-bold underline" />.
                                    </p>

                                    <form onSubmit={handleSubmit} className="space-y-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 ml-1 flex items-center gap-1.5">
                                                <User size={12} className="text-[#2563eb]" /> Full Name
                                            </label>
                                            <Input 
                                                name="name"
                                                required
                                                placeholder="Amit Sharma" 
                                                className="h-11 rounded-xl bg-white border border-slate-200 focus-visible:ring-1 focus-visible:ring-blue-500 text-xs sm:text-sm font-semibold text-[#0b192c]"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 ml-1 flex items-center gap-1.5">
                                                <Mail size={12} className="text-[#2563eb]" /> Email Address
                                            </label>
                                            <Input 
                                                name="email"
                                                required
                                                type="email"
                                                placeholder="you@example.com" 
                                                className="h-11 rounded-xl bg-white border border-slate-200 focus-visible:ring-1 focus-visible:ring-blue-500 text-xs sm:text-sm font-semibold text-[#0b192c]"
                                            />
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 ml-1 flex items-center gap-1.5">
                                                <AlertCircle size={12} className="text-[#2563eb]" /> Describe the Issue
                                            </label>
                                            <Textarea 
                                                name="message"
                                                required
                                                rows={4}
                                                placeholder="Please specify your query or report details..." 
                                                className="rounded-xl bg-white border border-slate-200 focus-visible:ring-1 focus-visible:ring-blue-500 text-xs sm:text-sm font-medium text-[#0b192c] resize-none p-3"
                                            />
                                        </div>

                                        <motion.div
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.97 }}
                                            transition={{ type: "spring", stiffness: 400, damping: 17 }}
                                            className="pt-2"
                                        >
                                            <Button 
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="w-full h-13 rounded-2xl bg-[#2563eb] hover:bg-blue-700 text-white font-display font-black text-xs uppercase tracking-wider shadow-[0_10px_25px_rgba(37,99,235,0.25)] hover:shadow-[0_15px_30px_rgba(37,99,235,0.35)] transition-all cursor-pointer border border-blue-400/40"
                                            >
                                                {isSubmitting ? (
                                                    <span className="flex items-center gap-2">
                                                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                                        Sending Report...
                                                    </span>
                                                ) : (
                                                    <span className="flex items-center gap-2">
                                                        <Send size={15} />
                                                        Submit Support Ticket
                                                    </span>
                                                )}
                                            </Button>
                                        </motion.div>
                                    </form>

                                    {/* Direct Helpline Footer */}
                                    <div className="mt-8 pt-6 border-t border-slate-100 flex items-center gap-3.5">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                                            <Phone size={18} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Direct Helpline</p>
                                            <a href="tel:+919818073779" className="text-xs sm:text-sm font-black text-[#0b192c] hover:text-[#2563eb] transition-colors">
                                                +91 98180 73779
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                    </div>

                </div>
            </main>

            <Footer />
        </div>
    );
}