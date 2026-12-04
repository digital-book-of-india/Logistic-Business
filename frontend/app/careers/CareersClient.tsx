"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ObfuscatedEmail from "@/components/ObfuscatedEmail";
import { useTheme } from "@/components/ThemeProvider";
import { motion } from "framer-motion";
import { 
    Users, Rocket, Sparkles, Send, 
    Globe, Shield, Zap, Upload, Heart, Star,
    Clock,
    ArrowRight
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useRouter, usePathname } from "next/navigation";

export default function CareersClient() {
    const { isLoggedIn, user, type, loading: authLoading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const { theme } = useTheme();
    const isLight = theme === 'light';
    const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success'>('idle');
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phoneNumber: "",
        role: "",
        story: "",
        fax: "",      // Honeypot
        website: ""   // Honeypot
    });
    const [resumeFile, setResumeFile] = useState<File | null>(null);

    // The account's name, email and mobile are put in the form (only fields still empty), so nobody types them again.
    useEffect(() => {
        if (!isLoggedIn || !user) return;
        const u: any = user;
        const name = u.fullName || u.name || [u.firstName, u.lastName].filter(Boolean).join(" ") || u.ownerName || "";
        const mail = u.email || u.primaryEmail || "";
        const raw = String(u.phoneNumber || u.phone || u.mobile || u.primaryContactNumber || "").replace(/\D/g, "");
        const phone = raw.length > 10 ? raw.slice(-10) : raw;
        setFormData((f) => ({ ...f, fullName: f.fullName || name, email: f.email || mail, phoneNumber: f.phoneNumber || phone }));
    }, [isLoggedIn, user]);

    const handleApply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isLoggedIn) {
            router.push(`/login?redirect=${pathname}`);
            return;
        }
        
        if (!resumeFile) {
            alert("Please upload your resume (PDF)");
            return;
        }

        setFormStatus('submitting');

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('fullName', formData.fullName);
            formDataToSend.append('email', formData.email);
            formDataToSend.append('phoneNumber', formData.phoneNumber);
            formDataToSend.append('role', formData.role);
            formDataToSend.append('story', formData.story);
            formDataToSend.append('resume', resumeFile);
            formDataToSend.append('fax', formData.fax);
            formDataToSend.append('website', formData.website);
            formDataToSend.append('submittedBy', user?._id || user?.id);
            formDataToSend.append('submittedByModel', type === 'business' ? 'Business' : 'User');

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/careers`, {
                method: 'POST',
                body: formDataToSend,
            });

            const data = await response.json();

            if (data.success) {
                setFormStatus('success');
                setFormData({ fullName: "", email: "", phoneNumber: "", role: "", story: "", fax: "", website: "" });
                setResumeFile(null);
            } else {
                throw new Error(data.error || "Submission failed");
            }
        } catch (err: any) {
            alert(err.message);
            setFormStatus('idle');
        }
    };

    const coreValues = [
        {
            title: "Digital First",
            desc: "We are at the forefront of India's digital transformation, building solutions for the next billion users.",
            icon: Zap,
            color: "text-amber-500",
            bg: "bg-amber-500/10"
        },
        {
            title: "Inclusive Growth",
            desc: "Our mission is to bring every local vendor and small business into the global digital ecosystem.",
            icon: Globe,
            color: "text-blue-500",
            bg: "bg-blue-500/10"
        },
        {
            title: "Trust & Integrity",
            desc: "Transparency is our foundation. We build products that users can rely on with absolute confidence.",
            icon: Shield,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10"
        },
        {
            title: "Empowering People",
            desc: "We believe in the power of individuals to create massive impact through technology and innovation.",
            icon: Heart,
            color: "text-rose-500",
            bg: "bg-rose-500/10"
        }
    ];

    return (
        <div className="min-h-screen bg-white text-[#0d1d3a] selection:bg-[#2563eb]/20">
            <Navbar />
            
            <main className="pt-32 pb-24">
                {/* Hero Section */}
                <section className="container mx-auto px-4 max-w-6xl mb-24">
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-center relative"
                    >
                        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#2563eb]/10 blur-[100px] -z-10" />
                        
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563eb]/5 border border-[#2563eb]/20 text-[#2563eb] text-xs font-bold uppercase tracking-widest mb-8"
                        >
                            <Star size={14} className="fill-[#2563eb]" />
                            Future-Ready Workforce
                        </motion.div>
                        
                        <h1 className="text-4xl md:text-6xl font-extrabold uppercase tracking-tight mb-6 leading-[1.08] text-[#0d1d3a]">
                            Shape the <span className="text-[#2563eb]">Digital</span> <br /> 
                            Bharat <span className="text-[#0d1d3a]">Legacy</span>
                        </h1>
                        
                        <p className="text-slate-600 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed font-medium">
                            We aren't just hiring employees; we are looking for architects of the new Indian digital economy. Join our mission to empower 1.4 billion dreams.
                        </p>
                    </motion.div>
                </section>

                {/* Content Section: Why Join Us */}
                <section className="container mx-auto px-4 max-w-6xl mb-32">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="text-3xl md:text-4xl font-extrabold mb-8 uppercase tracking-tight">
                                Why Build with <br /><span className="text-[#2563eb]">Digital Book of India</span>?
                            </h2>
                            <p className="text-slate-500 text-lg mb-8 leading-relaxed">
                                At DBI, we solve problems that matter. We are building the infrastructure that connects the smallest street vendor to the largest supply chains. 
                                <br /><br />
                                Currently, we are in a rapid growth phase. While we don't have active openings listed right now, we are constantly expanding our teams in Technology, Operations, and Growth. 
                            </p>
                            
                            <div className="space-y-4">
                                <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                                    <div className="w-12 h-12 rounded-xl bg-[#2563eb]/10 flex items-center justify-center text-[#2563eb]">
                                        <Rocket size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Rapid Evolution</h4>
                                        <p className="text-sm text-slate-500">Work in a fast-paced startup environment.</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                        <Sparkles size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold">Creative Freedom</h4>
                                        <p className="text-sm text-slate-500">Your ideas drive our product roadmap.</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {coreValues.map((val, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    className={`p-6 rounded-3xl border backdrop-blur-sm ${isLight ? 'bg-white border-slate-200' : 'bg-white/5 border-white/10'}`}
                                >
                                    <div className={`w-14 h-14 rounded-2xl ${val.bg} flex items-center justify-center ${val.color} mb-6`}>
                                        <val.icon size={28} />
                                    </div>
                                    <h3 className="text-xl font-bold mb-3">{val.title}</h3>
                                    <p className="text-sm text-slate-500 leading-relaxed">{val.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section: Life at DBI */}
                <section className="container mx-auto px-4 max-w-6xl mb-32">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-extrabold mb-6 uppercase tracking-tight">Life at <span className="text-[#2563eb]">DBI</span></h2>
                        <p className="text-slate-500 text-lg max-w-2xl mx-auto">
                            Beyond code and spreadsheets, we are a family of dreamers building for India's heartbeat—its local businesses.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className={`p-10 rounded-3xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                            <div className="w-12 h-12 rounded-2xl bg-[#2563eb]/10 flex items-center justify-center text-[#2563eb] mb-6">
                                <Users size={24} />
                            </div>
                            <h3 className="text-xl font-bold mb-4">Collaborative Spirit</h3>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                We don't work in silos. Ideas flow freely from interns to founders. Every Friday, we host "Dabba Talk" where we discuss everything except work.
                            </p>
                        </div>
                        <div className={`p-10 rounded-3xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 mb-6">
                                <Zap size={24} />
                            </div>
                            <h3 className="text-xl font-bold mb-4">Ownership Mindset</h3>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                You own your work here. No micro-management. We trust you to lead your projects and make decisions that impact millions of users.
                            </p>
                        </div>
                        <div className={`p-10 rounded-3xl border ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-white/5 border-white/10'}`}>
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6">
                                <Rocket size={24} />
                            </div>
                            <h3 className="text-xl font-bold mb-4">Growth-First</h3>
                            <p className="text-sm text-slate-500 leading-relaxed">
                                We are growing fast, and we want you to grow with us. We provide access to global courses and mentorship from industry veterans.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section: Perks & Benefits */}
                <section className="container mx-auto px-4 max-w-6xl mb-32 py-20 rounded-3xl bg-[#2563eb]/5 border border-[#2563eb]/10 relative overflow-hidden">
                    <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#2563eb]/10 blur-3xl" />
                    
                    <div className="relative z-10 text-center mb-16">
                        <h2 className="text-3xl font-extrabold mb-4 uppercase tracking-tight">Perks of being a <span className="text-[#2563eb]">DBI-ian</span></h2>
                    </div>

                    <div className="flex flex-wrap justify-center gap-8 px-8">
                        {[
                            { label: "Mentorship", icon: Sparkles },
                            { label: "Remote Options", icon: Globe },
                            { label: "Equity Options", icon: Star },
                            { label: "Annual Offsites", icon: Users },
                            { label: "Skill Stipend", icon: Zap },
                            { label: "Flexible Leaves", icon: Clock },
                            { label: "Top Tech Gear", icon: Shield },
                            { label: "Family Support", icon: Heart }
                        ].map((perk, i) => (
                            <div key={i} className="flex w-[calc(50%-1rem)] flex-col items-center gap-3 md:w-[calc(25%-1.5rem)]">
                                <div className={`w-14 h-14 rounded-full flex items-center justify-center ${isLight ? 'bg-white shadow-lg' : 'bg-white/10 border border-white/10'}`}>
                                    <perk.icon size={24} className="text-[#2563eb]" />
                                </div>
                                <span className="font-bold text-sm tracking-tight">{perk.label}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Section: Recruitment Process */}
                <section className="container mx-auto px-4 max-w-5xl mb-32 text-center">
                    <h2 className="text-3xl font-extrabold mb-16 uppercase tracking-tight">How we <span className="text-[#2563eb]">Hire</span></h2>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        {[
                            { step: "01", title: "Apply", desc: "Submit your profile via the form below." },
                            { step: "02", title: "Review", desc: "Our team reviews your experience & skills." },
                            { step: "03", title: "Chat", desc: "A brief cultural & introductory call." },
                            { step: "04", title: "Deep Dive", desc: "Technical or role-specific assessment." },
                            { step: "05", title: "Onboard", desc: "Welcome to the Digital Book of India!" }
                        ].map((item, i) => (
                            <div key={i} className="relative group">
                                <div className="text-6xl font-black opacity-10 mb-4 group-hover:opacity-20 transition-opacity italic">{item.step}</div>
                                <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                                <p className="text-xs text-slate-500 leading-relaxed px-4">{item.desc}</p>
                                {i < 4 && (
                                    <div className="hidden md:block absolute top-1/2 -right-4 translate-x-1/2 -translate-y-1/2 opacity-20">
                                        <ArrowRight size={20} />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
                <section className="container mx-auto px-4 max-w-4xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className={`relative rounded-3xl overflow-hidden border p-8 md:p-16 ${isLight ? 'bg-white border-slate-200 shadow-2xl' : 'bg-white/5 border-white/10'}`}
                    >
                        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-[#2563eb]/10 blur-[100px] pointer-events-none" />
                        
                        <div className="text-center mb-12 relative z-10">
                            <h2 className="text-3xl md:text-4xl font-extrabold mb-4 uppercase tracking-tight">Submit Your Profile</h2>
                            <p className="text-slate-500">
                                We are opening new positions very soon. Leave your details below and be the first one to know when we launch our next recruitment drive. For direct queries, reach our HR team at{" "}
                                <ObfuscatedEmail user="hr" domain="digitalbookofindia.com" className="text-[#2563eb] underline" />.
                            </p>
                        </div>

                        {formStatus === 'success' ? (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center py-12"
                            >
                                <div className="w-20 h-20 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Send size={40} />
                                </div>
                                <h3 className="text-2xl font-bold mb-2">Application Received!</h3>
                                <p className="text-slate-500">Thank you for your interest. We will reach out to you once a suitable position opens up.</p>
                                <Button 
                                    onClick={() => setFormStatus('idle')}
                                    variant="outline" 
                                    className="mt-8 rounded-xl"
                                >
                                    Submit Another
                                </Button>
                            </motion.div>
                        ) : (
                            <form onSubmit={handleApply} className="space-y-6 relative z-10">
                                {/* Honeypot fields - Hidden from users */}
                                <div className="hidden" aria-hidden="true">
                                    <input
                                        type="text"
                                        name="fax"
                                        value={formData.fax}
                                        onChange={(e) => setFormData({ ...formData, fax: e.target.value })}
                                        tabIndex={-1}
                                        autoComplete="off"
                                    />
                                    <input
                                        type="text"
                                        name="website"
                                        value={formData.website}
                                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                        tabIndex={-1}
                                        autoComplete="off"
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Full Name</label>
                                        <input 
                                            required
                                            type="text" 
                                            value={formData.fullName}
                                            onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                                            className={`w-full h-14 rounded-2xl px-6 outline-none border transition-all ${isLight ? 'bg-slate-50 border-slate-200 focus:border-[#2563eb]' : 'bg-black/20 border-white/10 focus:border-[#2563eb]/50'}`}
                                            placeholder="Amit Kumar"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Email Address</label>
                                        <input 
                                            required
                                            type="email" 
                                            value={formData.email}
                                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                                            className={`w-full h-14 rounded-2xl px-6 outline-none border transition-all ${isLight ? 'bg-slate-50 border-slate-200 focus:border-[#2563eb]' : 'bg-black/20 border-white/10 focus:border-[#2563eb]/50'}`}
                                            placeholder="Enter your email address"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Contact Number</label>
                                        <div className={`flex items-center rounded-2xl border transition-all ${isLight ? 'bg-slate-50 border-slate-200 focus-within:border-[#2563eb]' : 'bg-black/20 border-white/10 focus-within:border-[#2563eb]/50'}`}>
                                            <span className="pl-6 text-slate-500 font-bold border-r border-slate-200 pr-4">+91</span>
                                            <input 
                                                required
                                                type="tel" 
                                                value={formData.phoneNumber}
                                                onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                                                className="w-full h-14 px-4 bg-transparent outline-none"
                                                placeholder="98XXX XXXXX"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Area of Interest</label>
                                        <div className="relative">
                                            <select 
                                                required
                                                value={formData.role}
                                                onChange={(e) => setFormData({...formData, role: e.target.value})}
                                                className={`w-full h-14 rounded-2xl px-6 outline-none border appearance-none transition-all cursor-pointer ${isLight ? 'bg-slate-50 border-slate-200 focus:border-[#2563eb] text-slate-900' : 'bg-black/20 border-white/10 focus:border-[#2563eb]/50 text-white'}`}
                                            >
                                                <option value="" disabled hidden>Select Area of Interest</option>
                                                <option value="tech" className="bg-white text-slate-900 py-2">Technology & Product</option>
                                                <option value="sales" className="bg-white text-slate-900 py-2">Sales & Growth</option>
                                                <option value="ops" className="bg-white text-slate-900 py-2">Operations & Support</option>
                                                <option value="marketing" className="bg-white text-slate-900 py-2">Marketing & Creative</option>
                                                <option value="other" className="bg-white text-slate-900 py-2">Other</option>
                                            </select>
                                            <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none opacity-50">
                                                <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M1 1L6 6L11 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                                                </svg>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Upload Resume / Portfolio (PDF)</label>
                                    <div className={`relative group cursor-pointer w-full h-32 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all ${isLight ? 'border-slate-200 hover:border-[#2563eb] bg-slate-50' : 'border-white/10 hover:border-[#2563eb]/50 bg-white/5'} ${resumeFile ? 'border-emerald-500/50 bg-emerald-500/5' : ''}`}>
                                        <Upload size={24} className={`transition-colors mb-2 ${resumeFile ? 'text-emerald-500' : 'text-slate-500 group-hover:text-[#2563eb]'}`} />
                                        <p className={`text-xs font-bold transition-colors ${resumeFile ? 'text-emerald-500' : 'text-slate-500 group-hover:text-[#2563eb]'}`}>
                                            {resumeFile ? `Selected: ${resumeFile.name}` : 'Click to upload or drag and drop'}
                                        </p>
                                        <input 
                                            required
                                            type="file" 
                                            onChange={(e) => e.target.files && setResumeFile(e.target.files[0])}
                                            className="absolute inset-0 opacity-0 cursor-pointer" 
                                            accept=".pdf" 
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Tell us why you want to join DBI</label>
                                    <textarea 
                                        required
                                        value={formData.story}
                                        onChange={(e) => setFormData({...formData, story: e.target.value})}
                                        className={`w-full h-32 rounded-2xl p-6 outline-none border transition-all resize-none ${isLight ? 'bg-slate-50 border-slate-200 focus:border-[#2563eb]' : 'bg-black/20 border-white/10 focus:border-[#2563eb]/50'}`}
                                        placeholder="I am passionate about..."
                                    />
                                </div>

                                <Button 
                                    disabled={formStatus === 'submitting'}
                                    className="w-full h-16 rounded-2xl bg-[#2563eb] hover:bg-[#2563eb]/90 text-white font-black uppercase tracking-widest text-sm shadow-xl shadow-[#2563eb]/20 transition-all active:scale-[0.98]"
                                >
                                    {formStatus === 'submitting' ? 'Processing...' : 'Submit Application'}
                                </Button>
                            </form>
                        )}
                    </motion.div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
