"use client";

import { Search, Home, ArrowLeft, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4 overflow-hidden relative">
            {/* Background Accents */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 blur-[120px] rounded-full -mr-64 -mt-64" />
            <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/5 blur-[120px] rounded-full -ml-64 -mb-64" />

            <div className="max-w-xl w-full bg-card/50 backdrop-blur-xl p-12 rounded-[4rem] border border-white/10 text-center flex flex-col items-center gap-10 shadow-2xl relative z-10">
                <div className="relative">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-[12rem] font-black leading-none opacity-5 tracking-tighter"
                    >
                        404
                    </motion.div>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-24 h-24 rounded-[2.5rem] bg-primary/10 flex items-center justify-center text-primary">
                            <Search size={48} />
                        </div>
                    </div>
                </div>
                
                <div className="space-y-4">
                    <h2 className="text-4xl font-black uppercase tracking-tight">Page <span className="gradient-text">Missing</span></h2>
                    <p className="text-muted-foreground text-lg leading-relaxed">
                        The resource you are looking for might be under maintenance or has been moved to a new digital corridor.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                    <Button asChild variant="outline" className="h-16 rounded-2xl gap-2 font-bold border-slate-200 bg-white text-[#0d1d3a] hover:bg-slate-100 hover:text-[#0d1d3a] active:bg-slate-200 transition-all">
                        {/* plain <a>: a full page load always works, even when the client router is stuck on a 404 */}
                        <a href="/" style={{ color: "#0d1d3a" }}>
                            <Home size={18} />
                            Go to Home
                        </a>
                    </Button>
                    <Button asChild className="h-16 rounded-2xl gap-2 font-bold bg-[#2563eb] hover:bg-[#1d4ed8] text-white hover:text-white shadow-xl shadow-blue-600/20 transition-all">
                        <a href="/support">
                            <Settings size={18} />
                            Contact Support
                        </a>
                    </Button>
                </div>

                <p className="text-[10px] uppercase tracking-widest font-black text-muted-foreground opacity-30">
                    Digital Book of India / Navigation Shield
                </p>
            </div>
        </div>
    );
}
