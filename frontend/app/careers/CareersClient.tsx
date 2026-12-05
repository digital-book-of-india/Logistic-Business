"use client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ObfuscatedEmail from "@/components/ObfuscatedEmail";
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
            desc: "We are bringing India's logistics online, one booking, vehicle and warehouse at a time.",
            icon: Zap,
        },
        {
            title: "Inclusive Growth",
            desc: "From a single-truck owner to a national carrier, every logistics business should be able to take part.",
            icon: Globe,
        },
        {
            title: "Trust & Integrity",
            desc: "Transparency is our foundation. We build products that users can rely on with absolute confidence.",
            icon: Shield,
        },
        {
            title: "Empowering People",
            desc: "We believe in the power of individuals to create massive impact through technology and innovation.",
            icon: Heart,
        }
    ];

    return (
        <div className="min-h-screen bg-white text-[#0d1d3a] selection:bg-[#2563eb]/20">
            <Navbar />
            
            <main className="pt-24 pb-20">
                {/* Hero Section */}
                <section className="relative mb-20 overflow-hidden bg-gradient-to-b from-[#e8f1fb] to-white px-4 py-14 text-center sm:py-20">
                    <div className="pointer-events-none absolute top-1/2 left-[8%] h-[320px] w-[320px] -translate-y-1/2 rounded-full bg-[#cce1f8]/50 blur-[110px]" />
                    <div className="pointer-events-none absolute top-1/3 right-[6%] h-[260px] w-[260px] rounded-full bg-[#dbe8f7]/60 blur-[100px]" />

                    <div className="relative z-10">
                        <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-1.5 text-[11px] font-black uppercase tracking-widest text-[#2563eb] shadow-sm">
                            <Rocket size={14} /> Careers in logistics technology
                        </p>
                        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-black leading-[1.1] tracking-tight text-[#0d1d3a] md:text-6xl">
                            Help Move India&apos;s <span className="text-[#2563eb]">Freight Forward</span>
                        </h1>
                        <p className="mx-auto mt-5 max-w-2xl text-base font-medium leading-relaxed text-slate-600 md:text-lg">
                            Build the network and ERP that transporters, warehouses, courier partners and shippers work on every day.
                        </p>
                        <a href="#apply" className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-8 py-3.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(37,99,235,0.35)] transition hover:brightness-110 active:scale-95">
                            Submit your profile <ArrowRight size={16} />
                        </a>
                        <ul className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-2">
                            {["Technology & Product", "Sales & Growth", "Operations & Support", "Marketing & Creative"].map((team) => (
                                <li key={team} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm">{team}</li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Content Section: Why Join Us */}
                <section className="container mx-auto px-4 max-w-6xl mb-20">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="mb-6 text-3xl font-black tracking-tight text-[#0d1d3a] md:text-4xl">
                                Why Build with <span className="text-[#2563eb]">Pincode Partner</span>?
                            </h2>
                            <p className="mb-8 text-base font-medium leading-relaxed text-slate-500 md:text-lg">
                                At Pincode Partner, we solve problems that matter. We are building the infrastructure that connects the local transporter to the largest supply chains.
                                <br /><br />
                                Currently, we are in a rapid growth phase. While we don&apos;t have active openings listed right now, we are constantly expanding our teams in Technology, Operations, and Growth.
                            </p>

                            <div className="space-y-4">
                                <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-sm">
                                        <Rocket size={22} />
                                    </div>
                                    <div>
                                        <h4 className="font-black text-[#0d1d3a]">Rapid Evolution</h4>
                                        <p className="text-sm text-slate-500">Work in a fast-paced startup environment.</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-sm">
                                        <Sparkles size={22} />
                                    </div>
                                    <div>
                                        <h4 className="font-black text-[#0d1d3a]">Creative Freedom</h4>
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
                                    className="group rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_4px_18px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_20px_40px_-14px_rgba(37,99,235,0.25)]"
                                >
                                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.5)] transition-transform duration-300 group-hover:scale-110">
                                        <val.icon size={26} />
                                    </div>
                                    <h3 className="mb-3 text-xl font-black tracking-tight text-[#0d1d3a]">{val.title}</h3>
                                    <p className="text-sm leading-relaxed text-slate-500">{val.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Section: Life at Pincode Partner */}
                <section className="container mx-auto px-4 max-w-6xl mb-20">
                    <div className="text-center mb-16">
                        <h2 className="mb-4 text-3xl font-black tracking-tight text-[#0d1d3a] md:text-4xl">Life at <span className="text-[#2563eb]">Pincode Partner</span></h2>
                        <p className="mx-auto max-w-2xl text-base font-medium leading-relaxed text-slate-500 md:text-lg">
                            Beyond code and spreadsheets, we are a family of dreamers building for the people who keep India&apos;s goods moving.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="group rounded-3xl border border-slate-200/80 bg-white p-8 shadow-[0_4px_18px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_20px_40px_-14px_rgba(37,99,235,0.25)]">
                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.5)] transition-transform duration-300 group-hover:scale-110">
                                <Users size={24} />
                            </div>
                            <h3 className="mb-3 text-lg font-black tracking-tight text-[#0d1d3a]">Collaborative Spirit</h3>
                            <p className="text-sm leading-relaxed text-slate-500">
                                We don&apos;t work in silos. Ideas flow freely from interns to founders. Every Friday, we host &quot;Dabba Talk&quot; where we discuss everything except work.
                            </p>
                        </div>
                        <div className="group rounded-3xl border border-slate-200/80 bg-white p-8 shadow-[0_4px_18px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_20px_40px_-14px_rgba(37,99,235,0.25)]">
                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.5)] transition-transform duration-300 group-hover:scale-110">
                                <Zap size={24} />
                            </div>
                            <h3 className="mb-3 text-lg font-black tracking-tight text-[#0d1d3a]">Ownership Mindset</h3>
                            <p className="text-sm leading-relaxed text-slate-500">
                                You own your work here. No micro-management. We trust you to lead your projects and make decisions that impact millions of users.
                            </p>
                        </div>
                        <div className="group rounded-3xl border border-slate-200/80 bg-white p-8 shadow-[0_4px_18px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_20px_40px_-14px_rgba(37,99,235,0.25)]">
                            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-[0_8px_18px_-6px_rgba(37,99,235,0.5)] transition-transform duration-300 group-hover:scale-110">
                                <Rocket size={24} />
                            </div>
                            <h3 className="mb-3 text-lg font-black tracking-tight text-[#0d1d3a]">Growth-First</h3>
                            <p className="text-sm leading-relaxed text-slate-500">
                                We are growing fast, and we want you to grow with us. We provide access to global courses and mentorship from industry veterans.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Section: Perks & Benefits */}
                <section className="container mx-auto px-4 max-w-6xl mb-20 py-20 rounded-3xl bg-[#2563eb]/5 border border-[#2563eb]/10 relative overflow-hidden">
                    <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#2563eb]/10 blur-3xl" />
                    
                    <div className="relative z-10 text-center mb-16">
                        <h2 className="mb-4 text-3xl font-black tracking-tight text-[#0d1d3a] md:text-4xl">Perks of being at <span className="text-[#2563eb]">Pincode Partner</span></h2>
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
                            <div key={i} className="group flex w-[calc(50%-1rem)] flex-col items-center gap-3 md:w-[calc(25%-1.5rem)]">
                                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:shadow-lg">
                                    <perk.icon size={24} className="text-[#2563eb]" />
                                </div>
                                <span className="text-sm font-bold tracking-tight text-[#0d1d3a]">{perk.label}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Section: Recruitment Process */}
                <section className="container mx-auto px-4 max-w-5xl mb-20 text-center">
                    <h2 className="mb-14 text-3xl font-black tracking-tight text-[#0d1d3a] md:text-4xl">How we <span className="text-[#2563eb]">Hire</span></h2>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        {[
                            { step: "01", title: "Apply", desc: "Submit your profile via the form below." },
                            { step: "02", title: "Review", desc: "Our team reviews your experience & skills." },
                            { step: "03", title: "Chat", desc: "A brief cultural & introductory call." },
                            { step: "04", title: "Deep Dive", desc: "Technical or role-specific assessment." },
                            { step: "05", title: "Onboard", desc: "Welcome to the Pincode Partner!" }
                        ].map((item, i) => (
                            <div key={i} className="relative group">
                                <div className="mb-3 text-6xl font-black italic text-blue-100 transition-colors group-hover:text-blue-200">{item.step}</div>
                                <h4 className="mb-2 text-lg font-black tracking-tight text-[#0d1d3a]">{item.title}</h4>
                                <p className="px-4 text-xs leading-relaxed text-slate-500">{item.desc}</p>
                                {i < 4 && (
                                    <div className="hidden md:block absolute top-6 -right-4 translate-x-1/2 -translate-y-1/2 text-blue-200">
                                        <ArrowRight size={20} />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
                <section id="apply" className="container mx-auto scroll-mt-28 px-4 max-w-4xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-8 shadow-2xl md:p-16"
                    >
                        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-[#2563eb]/10 blur-[100px] pointer-events-none" />

                        <div className="text-center mb-12 relative z-10">
                            <h2 className="mb-4 text-3xl font-black tracking-tight text-[#0d1d3a] md:text-4xl">Submit Your Profile</h2>
                            <p className="text-slate-500">
                                We are opening new positions very soon. Leave your details below and be the first one to know when we launch our next recruitment drive. For direct queries, reach our HR team at{" "}
                                <ObfuscatedEmail user="hr" domain="pincodepartner.com" className="text-[#2563eb] underline" />.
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
                                            className={`w-full h-14 rounded-2xl px-6 outline-none border transition-all bg-slate-50 border-slate-200 focus:border-[#2563eb]`}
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
                                            className={`w-full h-14 rounded-2xl px-6 outline-none border transition-all bg-slate-50 border-slate-200 focus:border-[#2563eb]`}
                                            placeholder="Enter your email address"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Contact Number</label>
                                        <div className="flex items-center rounded-2xl border border-slate-200 bg-slate-50 transition-all focus-within:border-[#2563eb]">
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
                                                className="w-full h-14 rounded-2xl px-6 outline-none border appearance-none transition-all cursor-pointer bg-slate-50 border-slate-200 focus:border-[#2563eb] text-slate-900"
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
                                    <div className={`relative group cursor-pointer w-full h-32 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all border-slate-200 hover:border-[#2563eb] bg-slate-50 ${resumeFile ? 'border-emerald-500/50 bg-emerald-500/5' : ''}`}>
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
                                    <label className="text-xs font-black uppercase tracking-widest text-slate-500 ml-1">Tell us why you want to join Pincode Partner</label>
                                    <textarea 
                                        required
                                        value={formData.story}
                                        onChange={(e) => setFormData({...formData, story: e.target.value})}
                                        className={`w-full h-32 rounded-2xl p-6 outline-none border transition-all resize-none bg-slate-50 border-slate-200 focus:border-[#2563eb]`}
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
