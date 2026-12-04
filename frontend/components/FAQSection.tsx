



"use client";

import { motion } from "framer-motion";
import { type ReactNode, useState } from "react";
import { Plus, Minus, ArrowRight } from "lucide-react";
import Link from "next/link";
import { websiteRef } from "@/lib/schema";
import ObfuscatedEmail from "@/components/ObfuscatedEmail";

// Renders an FAQ answer as text, swapping any raw "user@domain" email
// substring for the obfuscated ObfuscatedEmail component so no plaintext
// email ever sits in the rendered HTML
const EMAIL_PATTERN = /([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
function renderAnswer(text: string) {
    const parts: (string | ReactNode)[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let key = 0;
    EMAIL_PATTERN.lastIndex = 0;
    while ((match = EMAIL_PATTERN.exec(text)) !== null) {
        if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
        parts.push(<ObfuscatedEmail key={key++} user={match[1]} domain={match[2]} />);
        lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) parts.push(text.slice(lastIndex));
    return parts;
}

const faqs = [
    { q: "What is Digital Book of India?", a: "Digital Book of India is a comprehensive digital directory that connects local businesses with customers across India through interactive maps and detailed listings." },
    { q: "How can I register my business?", a: "Simply sign up, fill in your business details, and your listing will be live in 3 to 4 days. For final confirmation, you will receive a verification code by letter at your office location to finalize the approval." },
    { q: "Is there a membership fee?", a: "Basic listings start at just ₹10/- per day (billed annually at ₹3,540). Premium features and enhanced visibility options are available through our affordable plans." },
    { q: "How can I get listed in the business directory?", a: "Customers can discover your business through search, map exploration, category browsing, and personalized recommendations." },
    { q: "How do I verify my business profile?", a: "It's an optional identity verification step during business registration, done through DigiLocker, that confirms the business owner's identity. It's not required to create a basic listing, but verified businesses display a verification badge that helps build customer trust." },
    { q: "Can I promote my business on the platform?", a: "Yes! We offer various advertising options to boost your business visibility across our platform (Coming Soon)." },
    { q: "What industries are covered?", a: "Any legitimate business can list on Digital Book of India — from restaurants and salons to tech companies and logistics services." },
    { q: "How can I contact support?", a: "You can reach our support team through the Contact page, where you'll also find our email address." },
    { q: "How often is the information updated?", a: "Business information is updated in real-time by business owners. Our team also performs periodic verification." },
    { q: "Can DBI Insights help identify new businesses?", a: "Yes, DBI Insights provides analytics on emerging businesses and market trends in your location." },
    { q: "Is my business data secure on your platform?", a: "Absolutely. We use industry-standard encryption and security protocols to ensure your business and customer data remains private and protected." },
    { q: "What is DBI's refund policy?", a: "If you cancel within 24 hours of payment and before your listing goes live, we'll consider a refund. Once a listing is approved and live, subscription payments are non-refundable, though you can upgrade or downgrade your plan at renewal." },
    { q: "How does the nearby map work?", a: "The Nearby Map uses your device's location (with your permission) to show verified businesses around you, so you can discover options close by without typing a search query." },
    { q: "Can I use Digital Book of India on mobile?", a: "Yes — DBI is fully responsive and works on all major mobile browsers, including Chrome, Safari, and Firefox, with support for voice search and GPS auto-detection. Dedicated Android and iOS apps are in development." },
];

export default function FAQSection() {
    const [openIndex, setOpenIndex] = useState<string | null>(null);

    const toggleItem = (val: string) => {
        setOpenIndex(prev => (prev === val ? null : val));
    };

    // Exactly 8 prominent FAQs matching WhatsApp reference image layout
    const displayFaqs = faqs.slice(0, 8);
    const midpoint = Math.ceil(displayFaqs.length / 2);
    const left = displayFaqs.slice(0, midpoint);
    const right = displayFaqs.slice(midpoint);

    const faqJsonLd = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        isPartOf: websiteRef,
        mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: {
                "@type": "Answer",
                text: faq.a,
            },
        })),
    };

    return (
        <section 
            className="pt-5 sm:pt-7 lg:pt-8 pb-8 sm:pb-10 bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f3f7fb] relative overflow-hidden select-none" 
            id="faq"
        >
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
            />

            {/* Ambient Background Lighting */}
            <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-[#eaf1f8] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/2 left-[5%] -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#cce1f8]/40 blur-[140px] pointer-events-none -z-0" />
            <div className="absolute top-1/3 right-[5%] w-[450px] h-[450px] rounded-full bg-[#dbe8f7]/50 blur-[130px] pointer-events-none -z-0" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                    
                    {/* LEFT COLUMN: Header & Info[cite: 9, 10] */}
                    <motion.div 
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55 }}
                        className="lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left lg:sticky lg:top-24 pt-0"
                    >
                        {/* Curved Soft Sky-Blue Capsule[cite: 9, 10] */}
                        <span className="inline-block rounded-full px-3.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] bg-[#dbeafe]/80 border border-[#bfdbfe]/80 text-[#1d4ed8] shadow-sm mb-3">
                            FAQ
                        </span>

                        {/* Heading[cite: 9, 10] */}
                        <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-[#0d1d3a] font-display leading-[1.12]">
                            Frequently Asked <br className="hidden sm:block" />
                            <span className="text-[#2563eb]">Questions</span>
                        </h2>

                        {/* Subtitle[cite: 9, 10] */}
                        <p className="mt-3 text-xs sm:text-sm text-slate-500 font-medium leading-relaxed max-w-sm mx-auto lg:mx-0">
                            Find quick answers to the most common questions about Digital Book of India and our services.
                        </p>

                        {/* View All FAQs Button[cite: 9, 10] */}
                        <div className="mt-5 sm:mt-7">
                            <Link
                                href="/faq"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-bold shadow-sm hover:shadow-md hover:border-blue-400 active:scale-95 transition-all duration-300"
                            >
                                <span>View All FAQs</span>
                                <ArrowRight className="w-4 h-4 text-slate-500" />
                            </Link>
                        </div>
                    </motion.div>

                    {/* RIGHT COLUMN: 2 Minimalist Columns of FAQs (Directly aligned with top of FAQ badge)[cite: 9, 10] */}
                    <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-0 lg:pt-1">
                        
                        {/* Left Sub-Column[cite: 9, 10] */}
                        <div className="flex flex-col">
                            {left.map((faq, i) => {
                                const id = `l-${i}`;
                                const isOpen = openIndex === id;
                                return (
                                    <div 
                                        key={id} 
                                        className="border-b border-slate-200/80 py-3 sm:py-3.5 transition-colors"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleItem(id)}
                                            className="w-full flex items-center justify-between text-left gap-3 group focus:outline-none"
                                        >
                                            <span className={`text-[13px] sm:text-[14px] font-semibold transition-colors duration-200 leading-snug ${
                                                isOpen ? "text-[#2563eb]" : "text-slate-700 group-hover:text-slate-900"
                                            }`}>
                                                {faq.q}
                                            </span>
                                            <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-slate-400 group-hover:text-blue-600 transition-colors">
                                                {isOpen ? (
                                                    <Minus size={15} strokeWidth={2.2} className="text-[#2563eb]" />
                                                ) : (
                                                    <Plus size={15} strokeWidth={2.2} />
                                                )}
                                            </span>
                                        </button>

                                        {isOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.25 }}
                                                className="pt-2.5 pb-1 text-xs sm:text-[13px] text-slate-500 font-normal leading-relaxed"
                                            >
                                                {renderAnswer(faq.a)}
                                            </motion.div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Right Sub-Column[cite: 9, 10] */}
                        <div className="flex flex-col">
                            {right.map((faq, i) => {
                                const id = `r-${i}`;
                                const isOpen = openIndex === id;
                                return (
                                    <div 
                                        key={id} 
                                        className="border-b border-slate-200/80 py-3 sm:py-3.5 transition-colors"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleItem(id)}
                                            className="w-full flex items-center justify-between text-left gap-3 group focus:outline-none"
                                        >
                                            <span className={`text-[13px] sm:text-[14px] font-semibold transition-colors duration-200 leading-snug ${
                                                isOpen ? "text-[#2563eb]" : "text-slate-700 group-hover:text-slate-900"
                                            }`}>
                                                {faq.q}
                                            </span>
                                            <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-slate-400 group-hover:text-blue-600 transition-colors">
                                                {isOpen ? (
                                                    <Minus size={15} strokeWidth={2.2} className="text-[#2563eb]" />
                                                ) : (
                                                    <Plus size={15} strokeWidth={2.2} />
                                                )}
                                            </span>
                                        </button>

                                        {isOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.25 }}
                                                className="pt-2.5 pb-1 text-xs sm:text-[13px] text-slate-500 font-normal leading-relaxed"
                                            >
                                                {renderAnswer(faq.a)}
                                            </motion.div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                    </div>

                </div>
            </div>
        </section>
    );
}