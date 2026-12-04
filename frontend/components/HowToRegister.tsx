

"use client";

import { motion, useInView } from "framer-motion";
import { User, MapPin, Clock, ShieldCheck, FileText, Camera, Users, Building2, ArrowRight, CreditCard } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";

const STEPS = [
    { id: "1", title: "Identity", desc: "Add your business name, category and basic profile.", icon: Building2 },
    { id: "2", title: "Contact", desc: "Verify your phone and email, and add your business address.", icon: MapPin },
    { id: "3", title: "Plan & Payment", desc: "Choose a monthly or yearly plan that fits your business and pay securely.", icon: CreditCard },
    { id: "4", title: "Fleet & Lanes", desc: "Set your operating hours, corridors, and vehicle capacity.", icon: Clock },
    { id: "5", title: "Verification", desc: "Verify with Aadhaar (DigiLocker) and your GST details.", icon: ShieldCheck },
    { id: "6", title: "Documents", desc: "Upload PAN, MSME and other supporting documents.", icon: FileText },
    { id: "7", title: "Face ID", desc: "Complete the owner face check for added trust & security.", icon: User },
    { id: "8", title: "Gallery", desc: "Upload your cover photo, business photos and catalog.", icon: Camera },
    { id: "9", title: "Network", desc: "Join the Digital Book of Logistics network to connect with shippers.", icon: Users },
];

export default function HowToRegister() {
    const containerRef = useRef<HTMLDivElement>(null);
    const isInView = useInView(containerRef, { amount: 0.2, once: true });
    const [activeStep, setActiveStep] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        if (!isInView) return;
        
        const interval = setInterval(() => {
            if (!isHovered) {
                setActiveStep((prev) => (prev >= STEPS.length - 1 ? 0 : prev + 1));
            }
        }, 2200);
        
        return () => clearInterval(interval);
    }, [isInView, isHovered]);

    return (
        <section 
            className="py-5 sm:py-7 lg:py-8 bg-gradient-to-b from-[#f3f7fb] via-[#eaf2fb] to-[#f3f7fb] relative overflow-hidden select-none" 
            id="how-to-register" 
            ref={containerRef}
        >
            {/* Background Ambient Glows */}
            <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-[#eaf1f8] to-transparent pointer-events-none -z-0" />
            <div className="absolute top-1/3 left-[5%] w-[500px] h-[500px] rounded-full bg-[#cce1f8]/45 blur-[140px] pointer-events-none -z-0" />
            <div className="absolute top-1/2 right-[5%] w-[450px] h-[450px] rounded-full bg-[#dbe8f7]/55 blur-[130px] pointer-events-none -z-0" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1440px] relative z-10">
                {/* Header (Tightened Spacing) */}
                <div className="text-center mb-8 sm:mb-10 space-y-2.5">
                    <motion.div 
                        initial={{ opacity: 0, y: 15 }} 
                        whileInView={{ opacity: 1, y: 0 }} 
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className="inline-block rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] bg-white/95 border border-slate-200/90 shadow-sm text-slate-700">
                            Partner Onboarding
                        </span>
                        
                        <h2 className="text-3xl sm:text-5xl lg:text-[50px] font-black tracking-tight text-[#0d1d3a] font-display mt-3 leading-tight">
                            Register Your Fleet in <br className="hidden sm:block" />
                            <span className="text-[#2563eb]">9 Simple Steps</span>
                        </h2>
                        
                        <p className="text-slate-600 mt-2.5 max-w-2xl mx-auto text-xs sm:text-sm md:text-base font-medium leading-relaxed">
                            Getting your logistics business online is simple. Follow our streamlined onboarding process to create your verified Digital Book of Logistics profile.
                        </p>
                    </motion.div>
                </div>

                {/* Timeline Container (Compact Layout) */}
                <div className="relative mt-6 sm:mt-8">
                    {/* Connecting Line (Desktop) */}
                    <div className="hidden lg:block absolute top-[24px] left-[5%] right-[5%] h-[1.5px] bg-slate-300/70 z-0">
                        <motion.div 
                            className="h-full bg-[#2563eb]"
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.2, ease: "easeInOut" }}
                            style={{ transformOrigin: "left" }}
                        />
                    </div>

                    {/* 9 Steps Minimal Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-9 gap-5 lg:gap-2">
                        {STEPS.map((step, i) => {
                            const Icon = step.icon;
                            const isActive = activeStep === i;

                            return (
                                <motion.div 
                                    key={step.id}
                                    initial={{ opacity: 0, y: 15 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.08, duration: 0.45 }}
                                    onMouseEnter={() => { setIsHovered(true); setActiveStep(i); }}
                                    onMouseLeave={() => setIsHovered(false)}
                                    className="group relative z-10 flex flex-row lg:flex-col items-center lg:items-center text-left lg:text-center gap-3.5 lg:gap-2.5 p-2 lg:p-1 rounded-2xl hover:bg-white/60 transition-all duration-300 cursor-pointer"
                                >
                                    {/* Minimal Circle Icon matching Reference */}
                                    <div 
                                        className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-300 ${
                                            isActive 
                                                ? "bg-[#2563eb] text-white border-[#2563eb] shadow-[0_8px_20px_rgba(37,99,235,0.35)] scale-110" 
                                                : "bg-white text-[#2563eb] border-slate-200/90 shadow-sm group-hover:border-blue-400 group-hover:scale-105"
                                        }`}
                                    >
                                        <Icon size={19} strokeWidth={2.1} />
                                    </div>
                                    
                                    <div className="flex-1">
                                        <div className={`text-[10px] font-black tracking-widest uppercase mb-0.5 transition-colors duration-300 ${
                                            isActive ? "text-[#2563eb]" : "text-slate-400"
                                        }`}>
                                            Step {step.id}
                                        </div>
                                        <h3 className={`font-bold text-xs sm:text-[13px] mb-1 leading-snug transition-colors duration-300 ${
                                            isActive ? "text-[#2563eb]" : "text-[#0d1d3a]"
                                        }`}>
                                            {step.title}
                                        </h3>
                                        <p className="text-[10px] text-slate-500 leading-relaxed font-normal line-clamp-3">
                                            {step.desc}
                                        </p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Pill CTA Button (Tightened Top Margin) */}
                <motion.div 
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="mt-8 sm:mt-10 flex justify-center"
                >
                    <Link
                        href="/community/register"
                        className="inline-flex items-center gap-2.5 px-8 sm:px-10 py-3 sm:py-3.5 rounded-full bg-[#1b3b7a] hover:bg-[#152e60] text-white text-xs sm:text-sm font-extrabold tracking-wide uppercase shadow-[0_10px_24px_rgba(27,59,122,0.3)] hover:shadow-[0_14px_30px_rgba(27,59,122,0.42)] hover:translate-x-1 active:scale-95 transition-all duration-300"
                    >
                        <span>Register Your Business</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}