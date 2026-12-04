"use client";

import { motion } from "framer-motion";
import { User, Headset, ArrowRight, Zap, ShieldCheck } from "lucide-react";
import { Language } from "./types";

interface StepRegistrationModeProps {
    language: Language;
    onSelectMode: (mode: 'self' | 'assisted') => void;
}

export default function StepRegistrationMode({ language, onSelectMode }: StepRegistrationModeProps) {
    const isHi = language === 'hi';

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.2 }
        }
    };

    const cardVariants = {
        hidden: { opacity: 0, y: 30, scale: 0.95 },
        visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
        hover: { scale: 1.03, y: -5, transition: { duration: 0.2 } }
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full max-w-4xl mx-auto py-8"
        >
            <div className="text-center mb-12">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", bounce: 0.5 }}
                    className="w-16 h-16 rounded-full bg-blue-600/10 border border-blue-600/20 flex items-center justify-center mx-auto mb-6"
                >
                    <Zap className="w-8 h-8 text-blue-600" />
                </motion.div>
                <h2 className="text-3xl md:text-5xl font-black uppercase tracking-widest text-slate-900 mb-4">
                    {isHi ? "आप कैसे आगे बढ़ना चाहेंगे?" : "How would you like to proceed?"}
                </h2>
                <p className="text-slate-600 text-sm md:text-base max-w-xl mx-auto tracking-wide">
                    {isHi 
                        ? "तेजी से स्वयं पंजीकरण करें या हमारे विशेषज्ञों की मदद लें।" 
                        : "Choose the path that works best for you. Complete it yourself instantly or let our experts handle it for you."}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {/* Self Service Card */}
                <motion.button
                    variants={cardVariants}
                    whileHover="hover"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSelectMode('self')}
                    className="group relative h-full text-left bg-gradient-to-br from-white/5 to-white/[0.02] border border-slate-200 hover:border-blue-600/50 rounded-[2.5rem] p-8 overflow-hidden transition-colors"
                >
                    <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* Glow effect */}
                    <div className="absolute -inset-px rounded-[2.5rem] bg-gradient-to-b from-blue-600/20 to-transparent opacity-0 group-hover:opacity-100 blur-sm transition-opacity duration-500 -z-10" />

                    <div className="relative z-10">
                        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                            <User className="w-8 h-8 text-blue-400" />
                        </div>
                        
                        <h3 className="text-2xl font-bold text-slate-900 mb-3">
                            {isHi ? "स्वयं पंजीकरण" : "Do it Yourself"}
                        </h3>
                        <p className="text-slate-600 text-sm mb-8 leading-relaxed">
                            {isHi 
                                ? "स्वयं फॉर्म भरें। तेज़, आसान और पूर्ण नियंत्रण के साथ।" 
                                : "Fill out the registration form yourself. It's fast, easy, and gives you full control."}
                        </p>

                        <div className="space-y-4 mb-8">
                            {[
                                isHi ? "तत्काल सक्रियण" : "Instant Activation",
                                isHi ? "पूर्ण नियंत्रण" : "Full Control",
                                isHi ? "अपना प्लान चुनें" : "Choose Your Plan"
                            ].map((feature, i) => (
                                <div key={i} className="flex items-center gap-3 text-sm text-slate-900/80">
                                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                                    <span>{feature}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center text-blue-600 font-black tracking-widest uppercase text-lg sm:text-xl mt-4 group-hover:translate-x-2 transition-transform duration-300">
                            {isHi ? "शुरू करें" : "Start Now"} <ArrowRight className="w-5 h-5 ml-2" />
                        </div>
                    </div>
                </motion.button>

                {/* Assisted Card */}
                <motion.button
                    variants={cardVariants}
                    whileHover="hover"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSelectMode('assisted')}
                    className="group relative h-full text-left bg-gradient-to-br from-amber-500/5 to-amber-500/[0.01] border border-slate-200 hover:border-amber-500/50 rounded-[2.5rem] p-8 overflow-hidden transition-colors"
                >
                    <div className="absolute inset-0 bg-amber-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    
                    {/* Glow effect */}
                    <div className="absolute -inset-px rounded-[2.5rem] bg-gradient-to-b from-amber-500/20 to-transparent opacity-0 group-hover:opacity-100 blur-sm transition-opacity duration-500 -z-10" />

                    <div className="relative z-10">
                        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                            <Headset className="w-8 h-8 text-amber-400" />
                        </div>
                        
                        <h3 className="text-2xl font-bold text-slate-900 mb-3">
                            {isHi ? "विशेषज्ञ की मदद लें" : "Need Assistance"}
                        </h3>
                        <p className="text-slate-600 text-sm mb-8 leading-relaxed">
                            {isHi 
                                ? "हमारे विशेषज्ञ आपको कॉल करेंगे और प्रक्रिया पूरी करेंगे।" 
                                : "Let our expert team guide you through the process step-by-step over a phone call."}
                        </p>

                        <div className="space-y-4 mb-8">
                            {[
                                isHi ? "व्यक्तिगत मार्गदर्शन" : "Personalized Guidance",
                                isHi ? "कोई तकनीकी झंझट नहीं" : "Zero Technical Hassle",
                                isHi ? "प्रक्रिया की गारंटी" : "Guaranteed Accuracy"
                            ].map((feature, i) => (
                                <div key={i} className="flex items-center gap-3 text-sm text-slate-900/80">
                                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                                    <span>{feature}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex items-center text-amber-400 font-black tracking-widest uppercase text-lg sm:text-xl mt-4 group-hover:translate-x-2 transition-transform duration-300">
                            {isHi ? "कॉल का अनुरोध करें" : "Request Callback"} <ArrowRight className="w-5 h-5 ml-2" />
                        </div>
                    </div>
                </motion.button>
            </div>
        </motion.div>
    );
}
