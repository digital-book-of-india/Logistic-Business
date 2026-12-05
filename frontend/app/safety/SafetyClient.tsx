"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useTheme } from "@/components/ThemeProvider";
import { motion } from "framer-motion";
import { 
    ShieldCheck, Lock, Eye, AlertTriangle, 
    UserCheck, FileText, ArrowRight, ShieldAlert 
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SafetyClient() {
    const { theme } = useTheme();
    const isLight = theme === 'light';

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            
            <main className="pt-40 pb-24">
                <div className="container mx-auto px-4 max-w-5xl">
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center mb-16"
                    >
                        <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center border border-primary/20 mx-auto mb-8">
                            <ShieldCheck size={40} className="text-primary" />
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-6">
                            Trust & <span className="gradient-text italic pr-4">Safety</span>
                        </h1>
                        <p className="text-muted-foreground text-xl max-w-3xl mx-auto leading-relaxed">
                            Your security is our priority. We've built a comprehensive safety framework to protect your data and ensure every transaction on Pincode Partner is authentic.
                        </p>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
                        {[
                            {
                                title: "Multi-Step Verification",
                                desc: "Every business profile undergoes Aadhaar-based KYC, legal document validation, and physical address confirmation via postal code.",
                                icon: UserCheck,
                                color: "text-blue-500"
                            },
                            {
                                title: "Data Privacy (DPDP)",
                                desc: "We adhere to the Digital Personal Data Protection Act of India, ensuring your sensitive information is encrypted and never sold.",
                                icon: Lock,
                                color: "text-emerald-500"
                            },
                            {
                                title: "Fraud Alert System",
                                desc: "Real-time alerts to the community about suspicious activities or reported entities to maintain a trustworthy logistics network.",
                                icon: ShieldAlert,
                                color: "text-rose-500"
                            },
                            {
                                title: "Accuracy Shield",
                                desc: "A community-driven reporting system that ensures business data remains accurate and up-to-date.",
                                icon: Eye,
                                color: "text-purple-500"
                            }
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className={`p-10 rounded-[3rem] border transition-all hover:shadow-2xl ${isLight ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}
                            >
                                <item.icon size={32} className={`${item.color} mb-6`} />
                                <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    {item.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>

                    <div className={`p-10 md:p-16 rounded-[3.5rem] border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                        <div className="flex flex-col md:flex-row gap-12 items-center">
                            <div className="flex-1">
                                <h2 className="text-3xl font-black mb-6 italic pr-4">Report a Safety Concern</h2>
                                <p className="text-muted-foreground mb-8 leading-relaxed">
                                    Notice something suspicious? Our Trust & Safety team is available 24/7 to investigate reported listings and fraudulent activities.
                                </p>
                                <Button className="rounded-2xl h-12 px-8 font-bold bg-rose-500 hover:bg-rose-600 text-white" asChild>
                                    <Link href="/report-error">
                                        Report Suspicious Activity
                                    </Link>
                                </Button>
                            </div>
                            <div className="flex-1 grid grid-cols-1 gap-4">
                                <div className="p-6 rounded-2xl bg-black/20 border border-white/5">
                                    <h4 className="text-white font-bold mb-2 flex items-center gap-2">
                                        <AlertTriangle size={18} className="text-amber-500" /> Fraud Prevention
                                    </h4>
                                    <p className="text-xs text-white/50">Never share your password or OTP with anyone claiming to be from Pincode Partner Support.</p>
                                </div>
                                <div className="p-6 rounded-2xl bg-black/20 border border-white/5">
                                    <h4 className="text-white font-bold mb-2 flex items-center gap-2">
                                        <FileText size={18} className="text-blue-500" /> Secure Payments
                                    </h4>
                                    <p className="text-xs text-white/50">Always use our official payment gateways for Mapping Plans and subscriptions.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
