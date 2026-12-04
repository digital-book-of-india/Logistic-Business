// "use client";

// import React, { useState } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { 
//     ChevronRight, Calendar, MapPin, Users, Building2, Briefcase, Zap, X, 
//     Loader2, ArrowRight, Target, TrendingUp, Network, Lightbulb, ShieldCheck, 
//     Globe, Handshake, Gem, Star, Download, Clock, PhoneCall, Award, BarChart4,
//     Coffee, Presentation, Users2
// } from 'lucide-react';
// import { useRouter, usePathname } from 'next/navigation';
// import { useAuth } from "@/hooks/useAuth";

// export default function SummitClient() {
//     const { isLoggedIn, user, type, loading: authLoading } = useAuth();
//     const [isFormOpen, setIsFormOpen] = useState(false);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [formStatus, setFormStatus] = useState<'idle' | 'success' | 'error'>('idle');
//     const [errorMessage, setErrorMessage] = useState('');
//     const router = useRouter();
//     const pathname = usePathname();

//     const handleOpenForm = () => {
//         if (authLoading) return;
//         if (isLoggedIn) {
//             setIsFormOpen(true);
//         } else {
//             router.push(`/login?redirect=${pathname}`);
//         }
//     };

//     const industries = [
//         'Technology', 'Finance & Banking', 'Real Estate', 'Healthcare', 'Manufacturing', 
//         'Retail & E-commerce', 'Agriculture & AgriTech', 'Education & EdTech', 
//         'Energy & CleanTech', 'Logistics & Supply Chain', 'Media & Entertainment', 
//         'Food & Beverage', 'Travel & Hospitality', 'Automotive', 'Legal & Consulting', 'Other'
//     ];

//     const interests = ['Delegate', 'Exhibitor', 'Sponsorship', 'Media Partner', 'Association Partner', 'Investor'];

//     const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         if (!isLoggedIn) {
//             router.push(`/login?redirect=${pathname}`);
//             return;
//         }

//         setIsSubmitting(true);
//         setFormStatus('idle');
        
//         const formData = new FormData(e.currentTarget);
//         const rawPayload = Object.fromEntries(formData.entries());
//         const payload = {
//             ...rawPayload,
//             submittedBy: user?._id || user?.id,
//             submittedByModel: type === 'business' ? 'Business' : 'User'
//         };

//         try {
//             const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/event-enquiries`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify(payload)
//             });
//             const data = await res.json();
            
//             if (data.success) {
//                 setFormStatus('success');
//             } else {
//                 setFormStatus('error');
//                 setErrorMessage(data.error || 'Something went wrong');
//             }
//         } catch (err) {
//             setFormStatus('error');
//             setErrorMessage('Network error, please try again later.');
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     return (
//         <div className="min-h-screen bg-slate-50 relative overflow-hidden">
//             {/* Header / Hero - FORCED DARK BACKGROUND */}
//             <div style={{ backgroundColor: '#0f172a', backgroundImage: 'radial-gradient(circle at 50% 0%, #1e3a8a 0%, #0f172a 70%)' }} className="pt-32 pb-28 px-4 relative border-b border-slate-800">
                
//                 <div className="max-w-7xl mx-auto relative z-10 text-center">
//                     <motion.div
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-500/20 text-blue-300 font-bold tracking-wide mb-8 border border-blue-500/40 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
//                     >
//                         <Zap className="w-4 h-4 text-blue-400" />
//                         <span className="uppercase text-xs sm:text-sm">India's First Hybrid Investment Summit</span>
//                     </motion.div>
                    
//                     <motion.h1 
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         transition={{ delay: 0.1 }}
//                         className="text-5xl md:text-7xl lg:text-[84px] font-black italic tracking-tight mb-8 uppercase text-white drop-shadow-xl"
//                     >
//                         BharatNivesh <br className="md:hidden" />
//                         <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 filter drop-shadow-[0_0_30px_rgba(56,189,248,0.4)]">
//                             Summit
//                         </span>
//                     </motion.h1>
                    
//                     <motion.p 
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         transition={{ delay: 0.2 }}
//                         className="text-lg md:text-2xl text-slate-300 max-w-4xl mx-auto mb-12 leading-relaxed font-medium"
//                     >
//                         The ultimate convergence of visionary entrepreneurs, verified investors, and industry leaders shaping the future of Indian commerce.
//                     </motion.p>
                    
//                     <motion.div 
//                         initial={{ opacity: 0, scale: 0.9 }}
//                         animate={{ opacity: 1, scale: 1 }}
//                         transition={{ delay: 0.3 }}
//                         className="flex flex-col sm:flex-row items-center justify-center gap-6"
//                     >
//                         <div className="flex items-center gap-4 text-slate-300 bg-white/5 px-8 py-4 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
//                             <Calendar className="w-8 h-8 text-blue-400" />
//                             <div className="text-left">
//                                 <p className="text-xs text-blue-300 uppercase tracking-widest font-black">When</p>
//                                 <p className="font-bold text-white text-lg">Coming Soon</p>
//                             </div>
//                         </div>
//                         <div className="flex items-center gap-4 text-slate-300 bg-white/5 px-8 py-4 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
//                             <MapPin className="w-8 h-8 text-cyan-400" />
//                             <div className="text-left">
//                                 <p className="text-xs text-cyan-300 uppercase tracking-widest font-black">Where</p>
//                                 <p className="font-bold text-white text-lg">Coming Soon</p>
//                             </div>
//                         </div>
//                     </motion.div>
//                 </div>
//             </div>

//             {/* Main Content Sections */}
//             <div className="max-w-7xl mx-auto px-4 py-20 relative z-20 -mt-16">
                
//                 {/* 2-Column Grid for Top Content */}
//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-12">
                    
//                     {/* LEFT COLUMN - ABOUT & THEMES */}
//                     <div className="lg:col-span-2 space-y-12">
                        
//                         {/* Section 1: About */}
//                         <section className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-8 flex items-center gap-4 uppercase italic">
//                                 <Building2 className="w-10 h-10 text-blue-600" />
//                                 About The Summit
//                             </h2>
//                             <div className="space-y-6 text-lg text-slate-600 leading-relaxed font-medium">
//                                 <p>
//                                     BharatNivesh Summit is uniquely designed to bridge the gap between high-growth Indian enterprises and verified global/domestic investors. As India transitions into the world's third-largest economy, capitalizing on investment opportunities requires the right platform, immense trust, and cutting-edge technological infrastructure.
//                                 </p>
//                                 <p>
//                                     Our revolutionary hybrid model ensures that geographical barriers do not limit business potential. Whether you are an innovative startup looking for seed funding, an established SME seeking expansion capital, or an investor searching for vetted portfolios, this summit provides an unparalleled ecosystem for high-stakes deal-making.
//                                 </p>
//                                 <p>
//                                     Experience an immersive summit of intense networking, insightful keynote sessions from industry titans, sector-specific investment panels, and direct one-on-one matchmaking sessions powered by Digital Book of India's proprietary matching algorithms.
//                                 </p>
//                                 <p>
//                                     Beyond traditional networking, BharatNivesh introduces a data-driven approach to investment. Every participating business undergoes a rigorous verification process, ensuring that investors are presented with high-fidelity, actionable opportunities. We are building the infrastructure for the next decade of Indian entrepreneurial success.
//                                 </p>
//                             </div>
//                         </section>

//                         {/* Value Propositions (Replacing fake metrics) */}
//                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
//                             <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-8 rounded-[2rem] text-white shadow-2xl shadow-blue-900/20 transform hover:-translate-y-2 transition-transform duration-300">
//                                 <Users className="w-12 h-12 text-blue-300 mb-6" />
//                                 <h3 className="text-2xl font-black mb-3">Curated Networking</h3>
//                                 <p className="text-blue-100 font-medium text-sm uppercase tracking-wide">Elite Delegate Pool</p>
//                                 <p className="text-blue-200 mt-4 text-sm leading-relaxed">Engage with a highly vetted group of founders, visionary CEOs, and key decision-makers across multiple rapidly growing industries.</p>
//                             </div>
//                             <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-[2rem] text-white shadow-2xl shadow-slate-900/20 transform hover:-translate-y-2 transition-transform duration-300">
//                                 <Briefcase className="w-12 h-12 text-cyan-400 mb-6" />
//                                 <h3 className="text-2xl font-black mb-3 text-cyan-400">Capital Access</h3>
//                                 <p className="text-slate-300 font-medium text-sm uppercase tracking-wide">Verified Investment Firms</p>
//                                 <p className="text-slate-400 mt-4 text-sm leading-relaxed">Direct access to top-tier Angels, Venture Capitalists, and Private Equity firms actively seeking to deploy capital into the Indian market.</p>
//                             </div>
//                         </div>

//                         {/* Key Themes */}
//                         <section className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-10 flex items-center gap-4 uppercase italic">
//                                 <Target className="w-10 h-10 text-blue-600" />
//                                 Key Summit Themes
//                             </h2>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//                                 <div className="flex gap-4">
//                                     <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <TrendingUp className="w-6 h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-xl font-bold text-slate-900 mb-2">Sustainable Growth</h4>
//                                         <p className="text-slate-600">Strategies for building resilient business models that withstand global economic shifts and scale sustainably over decades.</p>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-4">
//                                     <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <Lightbulb className="w-6 h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-xl font-bold text-slate-900 mb-2">Tech Innovation</h4>
//                                         <p className="text-slate-600">Harnessing AI, blockchain, and deep tech to disrupt traditional markets and create entirely new value chains.</p>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-4">
//                                     <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <Network className="w-6 h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-xl font-bold text-slate-900 mb-2">Cross-Border Capital</h4>
//                                         <p className="text-slate-600">Navigating foreign direct investments (FDI) and unlocking international funding for Indian enterprises.</p>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-4">
//                                     <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <ShieldCheck className="w-6 h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-xl font-bold text-slate-900 mb-2">Regulatory Compliance</h4>
//                                         <p className="text-slate-600">Expert insights into India's evolving financial regulations, corporate governance, tax incentives, and compliance frameworks.</p>
//                                     </div>
//                                 </div>
//                             </div>
//                         </section>

//                         {/* Who Should Attend */}
//                         <section className="bg-slate-900 p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-800 text-white relative overflow-hidden">
//                             <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl" />
//                             <h2 className="text-3xl md:text-4xl font-black text-white mb-10 flex items-center gap-4 uppercase italic relative z-10">
//                                 <Users2 className="w-10 h-10 text-cyan-400" />
//                                 Who Should Attend?
//                             </h2>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
//                                 <div className="bg-white/5 p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-xl font-bold text-cyan-300 mb-3">Visionary Founders</h4>
//                                     <p className="text-slate-300 text-sm leading-relaxed">Startups and SMEs looking for their next round of funding. Gain access to a concentrated pool of capital and strategic mentorship.</p>
//                                 </div>
//                                 <div className="bg-white/5 p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-xl font-bold text-cyan-300 mb-3">Institutional Investors</h4>
//                                     <p className="text-slate-300 text-sm leading-relaxed">VCs, PEs, and Angel Syndicates seeking to discover high-potential, pre-vetted businesses before they hit the mainstream market.</p>
//                                 </div>
//                                 <div className="bg-white/5 p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-xl font-bold text-cyan-300 mb-3">Corporate Leaders</h4>
//                                     <p className="text-slate-300 text-sm leading-relaxed">CXOs and Directors exploring M&A opportunities, strategic partnerships, and corporate innovation synergies.</p>
//                                 </div>
//                                 <div className="bg-white/5 p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-xl font-bold text-cyan-300 mb-3">Policy Makers</h4>
//                                     <p className="text-slate-300 text-sm leading-relaxed">Government officials and regulatory bodies shaping the economic landscape and supporting entrepreneurial growth.</p>
//                                 </div>
//                             </div>
//                         </section>

//                     </div>

//                     {/* RIGHT COLUMN - SIDEBAR */}
//                     <div className="lg:col-span-1 space-y-8">
                        
//                         {/* Call to Action */}
//                         <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl">
//                             <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-6">
//                                 <Zap className="w-8 h-8 text-blue-600" />
//                             </div>
//                             <h3 className="text-3xl font-black italic uppercase tracking-tight text-slate-900 mb-4">Secure Your Spot</h3>
//                             <p className="text-slate-600 mb-8 font-medium leading-relaxed">
//                                 Early registrations are now open. Due to high demand, passes are allocated on a screening basis. Express your interest today.
//                             </p>
                            
//                             <button 
//                                 onClick={handleOpenForm}
//                                 className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-black text-xl py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_30px_rgba(37,99,235,0.3)] hover:shadow-[0_15px_40px_rgba(37,99,235,0.4)] hover:-translate-y-1"
//                             >
//                                 ENQUIRE NOW
//                                 <ArrowRight className="w-6 h-6" />
//                             </button>

//                             <div className="mt-8">
//                                 <button disabled className="w-full bg-slate-100 text-slate-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed">
//                                     <Download className="w-5 h-5" />
//                                     Brochure (Coming Soon)
//                                 </button>
//                             </div>
//                         </div>

//                         {/* Important Info Widget */}
//                         <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl border border-slate-800 text-white">
//                             <h4 className="text-xl font-bold mb-6 flex items-center gap-2 text-blue-400">
//                                 <ShieldCheck className="w-5 h-5" />
//                                 Summit Highlights
//                             </h4>
//                             <ul className="space-y-4">
//                                 <li className="flex items-start gap-3">
//                                     <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                         <span className="text-xs font-bold">1</span>
//                                     </div>
//                                     <p className="text-sm text-slate-300 font-medium">Exclusive masterclasses and deep-dive panel discussions.</p>
//                                 </li>
//                                 <li className="flex items-start gap-3">
//                                     <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                         <span className="text-xs font-bold">2</span>
//                                     </div>
//                                     <p className="text-sm text-slate-300 font-medium">Access to the exclusive Investor Connect App.</p>
//                                 </li>
//                                 <li className="flex items-start gap-3">
//                                     <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                         <span className="text-xs font-bold">3</span>
//                                     </div>
//                                     <p className="text-sm text-slate-300 font-medium">VIP networking dinners with industry titans.</p>
//                                 </li>
//                             </ul>
//                         </div>

//                         {/* Sponsorship Widget */}
//                         <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-[2.5rem] shadow-xl text-white">
//                             <h4 className="text-xl font-bold mb-4">Become a Sponsor</h4>
//                             <p className="text-sm text-indigo-100 mb-6 leading-relaxed">
//                                 Position your brand at the forefront of India's economic revolution.
//                             </p>
//                             <button disabled className="px-6 py-3 bg-white/20 text-white rounded-xl font-bold text-sm w-full cursor-not-allowed border border-white/30">
//                                 Sponsorship Deck (Coming Soon)
//                             </button>
//                         </div>

//                         {/* Venue & Travel Widget */}
//                         <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h4 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
//                                 <MapPin className="w-5 h-5 text-red-500" />
//                                 Venue & Travel
//                             </h4>
//                             <p className="text-sm text-slate-600 mb-4">Complete details regarding the physical venue, partner hotels, and travel logistics will be announced soon.</p>
//                             <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                 Coming Soon
//                             </div>
//                         </div>

//                         {/* Official Partners Widget */}
//                         <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h4 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
//                                 <Handshake className="w-5 h-5 text-emerald-500" />
//                                 Official Partners
//                             </h4>
//                             <p className="text-sm text-slate-600 mb-4">Media, Association, and Knowledge partners are currently being onboarded.</p>
//                             <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                 Announcements Coming Soon
//                             </div>
//                         </div>

//                         {/* Contact Widget */}
//                         <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h4 className="text-xl font-bold text-slate-900 mb-4">Have Questions?</h4>
//                             <p className="text-sm text-slate-600 mb-4">Our dedicated summit concierge team is currently being set up. Contact details will be updated here shortly.</p>
//                             <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                 Support Desk Coming Soon
//                             </div>
//                         </div>

//                     </div>
//                 </div>

//                 {/* FULL WIDTH SECTIONS BELOW THE GRID (Prevents empty right side space) */}
//                 <div className="space-y-12">
//                     {/* Why Should You Join - FULL WIDTH */}
//                     <section className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                         <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-12 flex items-center gap-4 uppercase italic justify-center text-center">
//                             <Star className="w-10 h-10 text-blue-600" />
//                             Why Should You Join
//                         </h2>
//                         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//                             <div className="p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                 <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-6">
//                                     <Globe className="w-10 h-10" />
//                                 </div>
//                                 <h3 className="text-2xl font-black text-slate-900 mb-4">Unmatched Global Visibility</h3>
//                                 <p className="text-slate-600 leading-relaxed font-medium">Showcase your business to a worldwide audience through our hybrid platform, expanding your reach beyond physical borders. A vast global audience will be represented virtually.</p>
//                             </div>
//                             <div className="p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                 <div className="w-20 h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-6">
//                                     <Handshake className="w-10 h-10" />
//                                 </div>
//                                 <h3 className="text-2xl font-black text-slate-900 mb-4">Direct Deal-Making</h3>
//                                 <p className="text-slate-600 leading-relaxed font-medium">Skip the cold outreach. Engage in pre-scheduled, targeted 1-on-1 meetings with investors actively looking for your industry, ensuring high conversion rates for capital raising.</p>
//                             </div>
//                             <div className="p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                 <div className="w-20 h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-6">
//                                     <Gem className="w-10 h-10" />
//                                 </div>
//                                 <h3 className="text-2xl font-black text-slate-900 mb-4">Exclusive Knowledge Transfer</h3>
//                                 <p className="text-slate-600 leading-relaxed font-medium">Gain access to proprietary market reports, investment trends, and strategic playbooks shared exclusively at the summit by top-tier consulting firms and market analysts.</p>
//                             </div>
//                         </div>
//                     </section>

//                     {/* Features of Ecosystem - FULL WIDTH (Replaced fake metrics) */}
//                     <section className="bg-slate-900 p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-800 text-white relative overflow-hidden">
//                         <h2 className="text-3xl md:text-4xl font-black text-white mb-10 flex items-center gap-4 uppercase italic justify-center text-center relative z-10">
//                             <Network className="w-10 h-10 text-cyan-400" />
//                             Powered by Digital Book of India
//                         </h2>
//                         <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
//                             <p className="text-lg text-slate-300 leading-relaxed">
//                                 BharatNivesh Summit is proudly backed by the <span className="text-white font-bold">Digital Book of India</span> ecosystem. We are building India's most trusted digital registry for B2B partners, retail businesses, and service providers.
//                             </p>
//                             <p className="text-lg text-slate-300 leading-relaxed">
//                                 By joining the summit, you aren't just attending an event; you are plugging into a growing infrastructure designed to ensure that every handshake at the summit translates into measurable, long-term business growth.
//                             </p>
//                             <div className="pt-8 flex justify-center gap-8 flex-wrap">
//                                 <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm max-w-xs w-full">
//                                     <Globe className="w-8 h-8 text-cyan-400 mx-auto mb-4" />
//                                     <h4 className="text-xl font-black text-white mb-2">Pan-India Reach</h4>
//                                     <p className="text-sm text-slate-400 font-medium">Connecting businesses and investors across all states seamlessly.</p>
//                                 </div>
//                                 <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm max-w-xs w-full">
//                                     <ShieldCheck className="w-8 h-8 text-blue-400 mx-auto mb-4" />
//                                     <h4 className="text-xl font-black text-white mb-2">Verified Network</h4>
//                                     <p className="text-sm text-slate-400 font-medium">Ensuring complete transparency and authenticity for every participant.</p>
//                                 </div>
//                             </div>
//                         </div>
//                     </section>

//                     {/* FAQ - FULL WIDTH */}
//                     <section className="bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-slate-200/60 mb-12">
//                         <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-10 flex items-center gap-4 uppercase italic justify-center text-center">
//                             <Lightbulb className="w-10 h-10 text-blue-600" />
//                             Frequently Asked Questions
//                         </h2>
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
//                             <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-lg font-bold text-slate-900 mb-2">When will the exact dates be announced?</h4>
//                                 <p className="text-slate-600 font-medium">We are finalizing the venue and logistics. The exact dates will be revealed to registered waitlist members first. Please enquire to secure your spot in the queue.</p>
//                             </div>
//                             <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-lg font-bold text-slate-900 mb-2">How does the hybrid model work?</h4>
//                                 <p className="text-slate-600 font-medium">Core networking and keynote sessions will happen in-person in New Delhi, while global investors and remote attendees can participate via our high-fidelity virtual platform.</p>
//                             </div>
//                             <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-lg font-bold text-slate-900 mb-2">Is there a fee to attend?</h4>
//                                 <p className="text-slate-600 font-medium">Yes, the summit will have tiered ticketing (Delegate, VIP, Exhibitor). However, early applicants will receive exclusive early-bird pricing details once tickets go live.</p>
//                             </div>
//                             <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-lg font-bold text-slate-900 mb-2">How do I apply for a speaking slot?</h4>
//                                 <p className="text-slate-600 font-medium">If you are an industry expert or a visionary founder, please use the enquiry form above and mention your interest in speaking in the "Remarks" section.</p>
//                             </div>
//                         </div>
//                     </section>
//                 </div>
//             </div>

//             {/* Enquiry Form Modal */}
//             <AnimatePresence>
//                 {isFormOpen && (
//                     <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//                         <motion.div 
//                             initial={{ opacity: 0 }}
//                             animate={{ opacity: 1 }}
//                             exit={{ opacity: 0 }}
//                             onClick={() => setIsFormOpen(false)}
//                             className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
//                         />
//                         <motion.div 
//                             initial={{ opacity: 0, scale: 0.95, y: 20 }}
//                             animate={{ opacity: 1, scale: 1, y: 0 }}
//                             exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                             className="relative w-full max-w-3xl bg-white rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden max-h-[90vh] flex flex-col border border-slate-100"
//                         >
//                             <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
//                                 <div>
//                                     <div className="inline-flex items-center gap-2 text-blue-600 text-xs font-black uppercase tracking-widest mb-2 bg-blue-50 px-3 py-1 rounded-full">
//                                         <Zap className="w-3.5 h-3.5" /> Official Enquiry
//                                     </div>
//                                     <h2 className="text-3xl font-black italic tracking-tight uppercase text-slate-900">ENQUIRE <span className="text-blue-600">NOW.</span></h2>
//                                 </div>
//                                 <button onClick={() => setIsFormOpen(false)} className="p-3 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors">
//                                     <X className="w-6 h-6 text-slate-500" />
//                                 </button>
//                             </div>

//                             <div className="p-8 overflow-y-auto custom-scrollbar bg-slate-50/50">
//                                 {formStatus === 'success' ? (
//                                     <div className="text-center py-16">
//                                         <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
//                                             <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
//                                             </svg>
//                                         </div>
//                                         <h3 className="text-3xl font-black text-slate-900 mb-4 uppercase italic tracking-tight">Enquiry Received!</h3>
//                                         <p className="text-lg text-slate-600 mb-10 max-w-md mx-auto font-medium">Thank you for your interest in BharatNivesh Summit. Our team will review your details and get back to you shortly.</p>
//                                         <button 
//                                             onClick={() => setIsFormOpen(false)}
//                                             className="px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-colors shadow-xl"
//                                         >
//                                             Return to Summit
//                                         </button>
//                                     </div>
//                                 ) : (
//                                     <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                                        
//                                         {formStatus === 'error' && (
//                                             <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium flex items-center gap-3">
//                                                 <X className="w-5 h-5 shrink-0" />
//                                                 {errorMessage}
//                                             </div>
//                                         )}

//                                         <div className="space-y-2">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Full Name <span className="text-red-500">*</span></label>
//                                             <input required name="fullName" type="text" placeholder="e.g. Rahul Sharma" className="w-full px-5 py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                         </div>

//                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Email Address <span className="text-red-500">*</span></label>
//                                                 <input required name="email" type="email" placeholder="Enter your email address" className="w-full px-5 py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Phone / Mobile <span className="text-red-500">*</span></label>
//                                                 <input required name="phone" type="tel" placeholder="+91 XXXXX XXXXX" className="w-full px-5 py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                         </div>

//                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Company Name <span className="text-red-500">*</span></label>
//                                                 <input required name="companyName" type="text" placeholder="Your organization name" className="w-full px-5 py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Designation <span className="text-red-500">*</span></label>
//                                                 <input required name="designation" type="text" placeholder="e.g. Founder, CEO, Partner" className="w-full px-5 py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                         </div>

//                                         <div className="space-y-4 pt-4 border-t border-slate-100">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest block">What are you interested in? <span className="text-red-500">*</span></label>
//                                             <div className="flex flex-wrap gap-3">
//                                                 {interests.map(interest => (
//                                                     <label key={interest} className="relative cursor-pointer">
//                                                         <input required type="radio" name="interest" value={interest} className="peer sr-only" />
//                                                         <div className="px-6 py-3 rounded-xl border-2 border-slate-100 text-sm font-bold text-slate-500 uppercase tracking-wide peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:text-blue-700 transition-all hover:border-slate-300 bg-white">
//                                                             {interest}
//                                                         </div>
//                                                     </label>
//                                                 ))}
//                                             </div>
//                                         </div>

//                                         <div className="space-y-2 pt-4 border-t border-slate-100">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Which industry you belong to? <span className="text-red-500">*</span></label>
//                                             <select required name="industry" defaultValue="" className="w-full px-5 py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white appearance-none cursor-pointer">
//                                                 <option value="" disabled>— Select Industry —</option>
//                                                 {industries.map(ind => (
//                                                     <option key={ind} value={ind}>{ind}</option>
//                                                 ))}
//                                             </select>
//                                         </div>

//                                         <div className="space-y-2 pt-4 border-t border-slate-100">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Remarks <span className="text-slate-400 font-medium lowercase">(optional)</span></label>
//                                             <textarea name="remarks" placeholder="Any specific message, requirements, or questions..." rows={4} className="w-full px-5 py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-medium bg-slate-50 focus:bg-white resize-none"></textarea>
//                                         </div>

//                                         <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-4 items-center">
//                                             <button 
//                                                 type="button" 
//                                                 onClick={() => setIsFormOpen(false)}
//                                                 className="w-full sm:w-auto px-6 py-4 text-slate-500 font-bold hover:text-slate-900 transition-colors order-2 sm:order-1"
//                                             >
//                                                 Cancel
//                                             </button>
//                                             <button 
//                                                 disabled={isSubmitting}
//                                                 type="submit" 
//                                                 className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-black text-lg px-10 py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_20px_rgba(37,99,235,0.2)] hover:shadow-[0_15px_30px_rgba(37,99,235,0.3)] order-1 sm:order-2"
//                                             >
//                                                 {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : (
//                                                     <>
//                                                         SUBMIT ENQUIRY
//                                                         <ArrowRight className="w-5 h-5" />
//                                                     </>
//                                                 )}
//                                             </button>
//                                         </div>
//                                     </form>
//                                 )}
//                             </div>
//                         </motion.div>
//                     </div>
//                 )}
//             </AnimatePresence>
//         </div>
//     );
// }



// "use client";

// import React, { useState } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { 
//     ChevronRight, Calendar, MapPin, Users, Building2, Briefcase, Zap, X, 
//     Loader2, ArrowRight, Target, TrendingUp, Network, Lightbulb, ShieldCheck, 
//     Globe, Handshake, Gem, Star, Download, Clock, PhoneCall, Award, BarChart4,
//     Coffee, Presentation, Users2
// } from 'lucide-react';
// import { useRouter, usePathname } from 'next/navigation';
// import { useAuth } from "@/hooks/useAuth";

// export default function SummitClient() {
//     const { isLoggedIn, user, type, loading: authLoading } = useAuth();
//     const [isFormOpen, setIsFormOpen] = useState(false);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [formStatus, setFormStatus] = useState<'idle' | 'success' | 'error'>('idle');
//     const [errorMessage, setErrorMessage] = useState('');
//     const router = useRouter();
//     const pathname = usePathname();

//     const handleOpenForm = () => {
//         if (authLoading) return;
//         if (isLoggedIn) {
//             setIsFormOpen(true);
//         } else {
//             router.push(`/login?redirect=${pathname}`);
//         }
//     };

//     const industries = [
//         'Technology', 'Finance & Banking', 'Real Estate', 'Healthcare', 'Manufacturing', 
//         'Retail & E-commerce', 'Agriculture & AgriTech', 'Education & EdTech', 
//         'Energy & CleanTech', 'Logistics & Supply Chain', 'Media & Entertainment', 
//         'Food & Beverage', 'Travel & Hospitality', 'Automotive', 'Legal & Consulting', 'Other'
//     ];

//     const interests = ['Delegate', 'Exhibitor', 'Sponsorship', 'Media Partner', 'Association Partner', 'Investor'];

//     const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         if (!isLoggedIn) {
//             router.push(`/login?redirect=${pathname}`);
//             return;
//         }

//         setIsSubmitting(true);
//         setFormStatus('idle');
        
//         const formData = new FormData(e.currentTarget);
//         const rawPayload = Object.fromEntries(formData.entries());
//         const payload = {
//             ...rawPayload,
//             submittedBy: user?._id || user?.id,
//             submittedByModel: type === 'business' ? 'Business' : 'User'
//         };

//         try {
//             const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/event-enquiries`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify(payload)
//             });
//             const data = await res.json();
            
//             if (data.success) {
//                 setFormStatus('success');
//             } else {
//                 setFormStatus('error');
//                 setErrorMessage(data.error || 'Something went wrong');
//             }
//         } catch (err) {
//             setFormStatus('error');
//             setErrorMessage('Network error, please try again later.');
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     return (
//         <div className="min-h-screen bg-slate-50 relative overflow-hidden">
//             {/* Header / Hero — brand navy background */}
//             <div style={{ backgroundColor: 'white', backgroundImage: 'radial-gradient(circle at 50% 0%, #2a4a7f 0%, #1B3358 70%)' }} className="pt-24 sm:pt-32 pb-20 sm:pb-28 px-4 relative border-b border-white/10">
                
//                 <div className="max-w-7xl mx-auto relative z-10 text-center">
//                     <motion.div
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-blue-500/20 text-blue-200 font-bold tracking-wide mb-6 sm:mb-8 border border-blue-400/40 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
//                     >
//                         <Zap className="w-4 h-4 text-blue-300" />
//                         <span className="uppercase text-[11px] sm:text-sm">India's First Hybrid Investment Summit</span>
//                     </motion.div>
                    
//                     <motion.h1 
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         transition={{ delay: 0.1 }}
//                         className="text-4xl sm:text-5xl md:text-7xl lg:text-[84px] font-black italic tracking-tight mb-6 sm:mb-8 uppercase text-[#1B3358] drop-shadow-xl leading-[1.05]"
//                     >
//                         BharatNivesh <br className="md:hidden" />
//                         <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-cyan-200 to-blue-400 filter drop-shadow-[0_0_30px_rgba(56,189,248,0.4)]">
//                             Summit
//                         </span>
//                     </motion.h1>
                    
//                     <motion.p 
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         transition={{ delay: 0.2 }}
//                         className="text-base sm:text-lg md:text-2xl text-blue-100 max-w-4xl mx-auto mb-10 sm:mb-12 leading-relaxed font-medium px-2"
//                     >
//                         The ultimate convergence of visionary entrepreneurs, verified investors, and industry leaders shaping the future of Indian commerce.
//                     </motion.p>
                    
//                     <motion.div 
//                         initial={{ opacity: 0, scale: 0.9 }}
//                         animate={{ opacity: 1, scale: 1 }}
//                         transition={{ delay: 0.3 }}
//                         className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 sm:gap-6"
//                     >
//                         <div className="flex items-center gap-4 text-blue-100 bg-white/5 px-6 sm:px-8 py-4 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
//                             <Calendar className="w-7 h-7 sm:w-8 sm:h-8 text-blue-300 shrink-0" />
//                             <div className="text-left">
//                                 <p className="text-[10px] sm:text-xs text-blue-300 uppercase tracking-widest font-black">When</p>
//                                 <p className="font-bold text-white text-base sm:text-lg">Coming Soon</p>
//                             </div>
//                         </div>
//                         <div className="flex items-center gap-4 text-blue-100 bg-white/5 px-6 sm:px-8 py-4 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
//                             <MapPin className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-300 shrink-0" />
//                             <div className="text-left">
//                                 <p className="text-[10px] sm:text-xs text-cyan-300 uppercase tracking-widest font-black">Where</p>
//                                 <p className="font-bold text-white text-base sm:text-lg">Coming Soon</p>
//                             </div>
//                         </div>
//                     </motion.div>
//                 </div>
//             </div>

//             {/* Main Content Sections */}
//             <div className="max-w-7xl mx-auto px-4 py-14 sm:py-20 relative z-20 -mt-10 sm:-mt-16">
                
//                 {/* 2-Column Grid for Top Content */}
//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 mb-12">
                    
//                     {/* LEFT COLUMN - ABOUT & THEMES */}
//                     <div className="lg:col-span-2 space-y-8 sm:space-y-12">
                        
//                         {/* Section 1: About */}
//                         <section className="bg-white p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-6 sm:mb-8 flex items-center gap-3 sm:gap-4 uppercase italic">
//                                 <Building2 className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                 About The Summit
//                             </h2>
//                             <div className="space-y-5 sm:space-y-6 text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
//                                 <p>
//                                     BharatNivesh Summit is uniquely designed to bridge the gap between high-growth Indian enterprises and verified global/domestic investors. As India transitions into the world's third-largest economy, capitalizing on investment opportunities requires the right platform, immense trust, and cutting-edge technological infrastructure.
//                                 </p>
//                                 <p>
//                                     Our revolutionary hybrid model ensures that geographical barriers do not limit business potential. Whether you are an innovative startup looking for seed funding, an established SME seeking expansion capital, or an investor searching for vetted portfolios, this summit provides an unparalleled ecosystem for high-stakes deal-making.
//                                 </p>
//                                 <p>
//                                     Experience an immersive summit of intense networking, insightful keynote sessions from industry titans, sector-specific investment panels, and direct one-on-one matchmaking sessions powered by Digital Book of India's proprietary matching algorithms.
//                                 </p>
//                                 <p>
//                                     Beyond traditional networking, BharatNivesh introduces a data-driven approach to investment. Every participating business undergoes a rigorous verification process, ensuring that investors are presented with high-fidelity, actionable opportunities. We are building the infrastructure for the next decade of Indian entrepreneurial success.
//                                 </p>
//                             </div>
//                         </section>

//                         {/* Value Propositions */}
//                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
//                             <div className="bg-gradient-to-br from-[#1B3358] to-blue-800 p-6 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] text-white shadow-2xl shadow-blue-900/20 transform hover:-translate-y-2 transition-transform duration-300">
//                                 <Users className="w-10 h-10 sm:w-12 sm:h-12 text-blue-300 mb-5 sm:mb-6" />
//                                 <h3 className="text-xl sm:text-2xl font-black mb-3">Curated Networking</h3>
//                                 <p className="text-blue-100 font-medium text-sm uppercase tracking-wide">Elite Delegate Pool</p>
//                                 <p className="text-blue-200 mt-4 text-sm leading-relaxed">Engage with a highly vetted group of founders, visionary CEOs, and key decision-makers across multiple rapidly growing industries.</p>
//                             </div>
//                             <div className="bg-gradient-to-br from-[#1B3358] to-[#0f2340] p-6 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] text-white shadow-2xl shadow-slate-900/20 transform hover:-translate-y-2 transition-transform duration-300">
//                                 <Briefcase className="w-10 h-10 sm:w-12 sm:h-12 text-cyan-300 mb-5 sm:mb-6" />
//                                 <h3 className="text-xl sm:text-2xl font-black mb-3 text-cyan-300">Capital Access</h3>
//                                 <p className="text-slate-300 font-medium text-sm uppercase tracking-wide">Verified Investment Firms</p>
//                                 <p className="text-slate-300 mt-4 text-sm leading-relaxed">Direct access to top-tier Angels, Venture Capitalists, and Private Equity firms actively seeking to deploy capital into the Indian market.</p>
//                             </div>
//                         </div>

//                         {/* Key Themes */}
//                         <section className="bg-white p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic">
//                                 <Target className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                 Key Summit Themes
//                             </h2>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
//                                 <div className="flex gap-4">
//                                     <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Sustainable Growth</h4>
//                                         <p className="text-slate-600 text-sm sm:text-base">Strategies for building resilient business models that withstand global economic shifts and scale sustainably over decades.</p>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-4">
//                                     <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Tech Innovation</h4>
//                                         <p className="text-slate-600 text-sm sm:text-base">Harnessing AI, blockchain, and deep tech to disrupt traditional markets and create entirely new value chains.</p>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-4">
//                                     <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <Network className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Cross-Border Capital</h4>
//                                         <p className="text-slate-600 text-sm sm:text-base">Navigating foreign direct investments (FDI) and unlocking international funding for Indian enterprises.</p>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-4">
//                                     <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Regulatory Compliance</h4>
//                                         <p className="text-slate-600 text-sm sm:text-base">Expert insights into India's evolving financial regulations, corporate governance, tax incentives, and compliance frameworks.</p>
//                                     </div>
//                                 </div>
//                             </div>
//                         </section>

//                         {/* Who Should Attend */}
//                         <section className="bg-[#1B3358] p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white relative overflow-hidden">
//                             <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl" />
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic relative z-10">
//                                 <Users2 className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-300 shrink-0" />
//                                 Who Should Attend?
//                             </h2>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 relative z-10">
//                                 <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Visionary Founders</h4>
//                                     <p className="text-blue-100 text-sm leading-relaxed">Startups and SMEs looking for their next round of funding. Gain access to a concentrated pool of capital and strategic mentorship.</p>
//                                 </div>
//                                 <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Institutional Investors</h4>
//                                     <p className="text-blue-100 text-sm leading-relaxed">VCs, PEs, and Angel Syndicates seeking to discover high-potential, pre-vetted businesses before they hit the mainstream market.</p>
//                                 </div>
//                                 <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Corporate Leaders</h4>
//                                     <p className="text-blue-100 text-sm leading-relaxed">CXOs and Directors exploring M&A opportunities, strategic partnerships, and corporate innovation synergies.</p>
//                                 </div>
//                                 <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Policy Makers</h4>
//                                     <p className="text-blue-100 text-sm leading-relaxed">Government officials and regulatory bodies shaping the economic landscape and supporting entrepreneurial growth.</p>
//                                 </div>
//                             </div>
//                         </section>

//                     </div>

//                     {/* RIGHT COLUMN - SIDEBAR */}
//                     <div className="lg:col-span-1 space-y-6 sm:space-y-8">
                        
//                         {/* Call to Action */}
//                         <div className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-200 shadow-xl">
//                             <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-50 rounded-full flex items-center justify-center mb-5 sm:mb-6">
//                                 <Zap className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" />
//                             </div>
//                             <h3 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-[#1B3358] mb-4">Secure Your Spot</h3>
//                             <p className="text-slate-600 mb-6 sm:mb-8 font-medium leading-relaxed text-sm sm:text-base">
//                                 Early registrations are now open. Due to high demand, passes are allocated on a screening basis. Express your interest today.
//                             </p>
                            
//                             <button 
//                                 onClick={handleOpenForm}
//                                 className="w-full bg-[#1B3358] hover:opacity-90 text-white font-black text-lg sm:text-xl py-4 sm:py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_30px_rgba(27,51,88,0.3)] hover:-translate-y-1"
//                             >
//                                 ENQUIRE NOW
//                                 <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
//                             </button>

//                             <div className="mt-6 sm:mt-8">
//                                 <button disabled className="w-full bg-slate-100 text-slate-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed">
//                                     <Download className="w-5 h-5" />
//                                     Brochure (Coming Soon)
//                                 </button>
//                             </div>
//                         </div>

//                         {/* Important Info Widget */}
//                         <div className="bg-[#1B3358] p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white">
//                             <h4 className="text-lg sm:text-xl font-bold mb-5 sm:mb-6 flex items-center gap-2 text-blue-300">
//                                 <ShieldCheck className="w-5 h-5" />
//                                 Summit Highlights
//                             </h4>
//                             <ul className="space-y-4">
//                                 <li className="flex items-start gap-3">
//                                     <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                         <span className="text-xs font-bold">1</span>
//                                     </div>
//                                     <p className="text-sm text-blue-100 font-medium">Exclusive masterclasses and deep-dive panel discussions.</p>
//                                 </li>
//                                 <li className="flex items-start gap-3">
//                                     <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                         <span className="text-xs font-bold">2</span>
//                                     </div>
//                                     <p className="text-sm text-blue-100 font-medium">Access to the exclusive Investor Connect App.</p>
//                                 </li>
//                                 <li className="flex items-start gap-3">
//                                     <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                         <span className="text-xs font-bold">3</span>
//                                     </div>
//                                     <p className="text-sm text-blue-100 font-medium">VIP networking dinners with industry titans.</p>
//                                 </li>
//                             </ul>
//                         </div>

//                         {/* Sponsorship Widget */}
//                         <div className="bg-gradient-to-br from-[#1B3358] to-blue-700 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl text-white">
//                             <h4 className="text-lg sm:text-xl font-bold mb-4">Become a Sponsor</h4>
//                             <p className="text-sm text-blue-100 mb-6 leading-relaxed">
//                                 Position your brand at the forefront of India's economic revolution.
//                             </p>
//                             <button disabled className="px-6 py-3 bg-white/20 text-white rounded-xl font-bold text-sm w-full cursor-not-allowed border border-white/30">
//                                 Sponsorship Deck (Coming Soon)
//                             </button>
//                         </div>

//                         {/* Venue & Travel Widget */}
//                         <div className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4 flex items-center gap-2">
//                                 <MapPin className="w-5 h-5 text-red-500" />
//                                 Venue & Travel
//                             </h4>
//                             <p className="text-sm text-slate-600 mb-4">Complete details regarding the physical venue, partner hotels, and travel logistics will be announced soon.</p>
//                             <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                 Coming Soon
//                             </div>
//                         </div>

//                         {/* Official Partners Widget */}
//                         <div className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4 flex items-center gap-2">
//                                 <Handshake className="w-5 h-5 text-emerald-500" />
//                                 Official Partners
//                             </h4>
//                             <p className="text-sm text-slate-600 mb-4">Media, Association, and Knowledge partners are currently being onboarded.</p>
//                             <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                 Announcements Coming Soon
//                             </div>
//                         </div>

//                         {/* Contact Widget */}
//                         <div className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4">Have Questions?</h4>
//                             <p className="text-sm text-slate-600 mb-4">Our dedicated summit concierge team is currently being set up. Contact details will be updated here shortly.</p>
//                             <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                 Support Desk Coming Soon
//                             </div>
//                         </div>

//                     </div>
//                 </div>

//                 {/* FULL WIDTH SECTIONS BELOW THE GRID */}
//                 <div className="space-y-8 sm:space-y-12">
//                     {/* Why Should You Join - FULL WIDTH */}
//                     <section className="bg-white p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                         <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-12 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center flex-wrap">
//                             <Star className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                             Why Should You Join
//                         </h2>
//                         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
//                             <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                 <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-5 sm:mb-6">
//                                     <Globe className="w-8 h-8 sm:w-10 sm:h-10" />
//                                 </div>
//                                 <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Unmatched Global Visibility</h3>
//                                 <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Showcase your business to a worldwide audience through our hybrid platform, expanding your reach beyond physical borders. A vast global audience will be represented virtually.</p>
//                             </div>
//                             <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                 <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-5 sm:mb-6">
//                                     <Handshake className="w-8 h-8 sm:w-10 sm:h-10" />
//                                 </div>
//                                 <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Direct Deal-Making</h3>
//                                 <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Skip the cold outreach. Engage in pre-scheduled, targeted 1-on-1 meetings with investors actively looking for your industry, ensuring high conversion rates for capital raising.</p>
//                             </div>
//                             <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                 <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-5 sm:mb-6">
//                                     <Gem className="w-8 h-8 sm:w-10 sm:h-10" />
//                                 </div>
//                                 <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Exclusive Knowledge Transfer</h3>
//                                 <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Gain access to proprietary market reports, investment trends, and strategic playbooks shared exclusively at the summit by top-tier consulting firms and market analysts.</p>
//                             </div>
//                         </div>
//                     </section>

//                     {/* Features of Ecosystem - FULL WIDTH */}
//                     <section className="bg-[#1B3358] p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white relative overflow-hidden">
//                         <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center relative z-10 flex-wrap">
//                             <Network className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-300 shrink-0" />
//                             Powered by Digital Book of India
//                         </h2>
//                         <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5 sm:space-y-6">
//                             <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
//                                 BharatNivesh Summit is proudly backed by the <span className="text-white font-bold">Digital Book of India</span> ecosystem. We are building India's most trusted digital registry for B2B partners, retail businesses, and service providers.
//                             </p>
//                             <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
//                                 By joining the summit, you aren't just attending an event; you are plugging into a growing infrastructure designed to ensure that every handshake at the summit translates into measurable, long-term business growth.
//                             </p>
//                             <div className="pt-6 sm:pt-8 flex justify-center gap-5 sm:gap-8 flex-wrap">
//                                 <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-sm max-w-xs w-full">
//                                     <Globe className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-300 mx-auto mb-4" />
//                                     <h4 className="text-lg sm:text-xl font-black text-white mb-2">Pan-India Reach</h4>
//                                     <p className="text-sm text-blue-200 font-medium">Connecting businesses and investors across all states seamlessly.</p>
//                                 </div>
//                                 <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-sm max-w-xs w-full">
//                                     <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-blue-300 mx-auto mb-4" />
//                                     <h4 className="text-lg sm:text-xl font-black text-white mb-2">Verified Network</h4>
//                                     <p className="text-sm text-blue-200 font-medium">Ensuring complete transparency and authenticity for every participant.</p>
//                                 </div>
//                             </div>
//                         </div>
//                     </section>

//                     {/* FAQ - FULL WIDTH */}
//                     <section className="bg-white p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60 mb-12">
//                         <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center flex-wrap">
//                             <Lightbulb className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                             Frequently Asked Questions
//                         </h2>
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-5xl mx-auto">
//                             <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">When will the exact dates be announced?</h4>
//                                 <p className="text-slate-600 font-medium text-sm sm:text-base">We are finalizing the venue and logistics. The exact dates will be revealed to registered waitlist members first. Please enquire to secure your spot in the queue.</p>
//                             </div>
//                             <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">How does the hybrid model work?</h4>
//                                 <p className="text-slate-600 font-medium text-sm sm:text-base">Core networking and keynote sessions will happen in-person in New Delhi, while global investors and remote attendees can participate via our high-fidelity virtual platform.</p>
//                             </div>
//                             <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">Is there a fee to attend?</h4>
//                                 <p className="text-slate-600 font-medium text-sm sm:text-base">Yes, the summit will have tiered ticketing (Delegate, VIP, Exhibitor). However, early applicants will receive exclusive early-bird pricing details once tickets go live.</p>
//                             </div>
//                             <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">How do I apply for a speaking slot?</h4>
//                                 <p className="text-slate-600 font-medium text-sm sm:text-base">If you are an industry expert or a visionary founder, please use the enquiry form above and mention your interest in speaking in the "Remarks" section.</p>
//                             </div>
//                         </div>
//                     </section>
//                 </div>
//             </div>

//             {/* Enquiry Form Modal */}
//             <AnimatePresence>
//                 {isFormOpen && (
//                     <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
//                         <motion.div 
//                             initial={{ opacity: 0 }}
//                             animate={{ opacity: 1 }}
//                             exit={{ opacity: 0 }}
//                             onClick={() => setIsFormOpen(false)}
//                             className="absolute inset-0 bg-[#1B3358]/60 backdrop-blur-sm"
//                         />
//                         <motion.div 
//                             initial={{ opacity: 0, scale: 0.95, y: 20 }}
//                             animate={{ opacity: 1, scale: 1, y: 0 }}
//                             exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                             className="relative w-full max-w-3xl bg-white rounded-[1.75rem] sm:rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden max-h-[90vh] flex flex-col border border-slate-100"
//                         >
//                             <div className="px-5 sm:px-8 py-5 sm:py-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10 gap-3">
//                                 <div className="min-w-0">
//                                     <div className="inline-flex items-center gap-2 text-blue-600 text-[10px] sm:text-xs font-black uppercase tracking-widest mb-2 bg-blue-50 px-3 py-1 rounded-full">
//                                         <Zap className="w-3.5 h-3.5" /> Official Enquiry
//                                     </div>
//                                     <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight uppercase text-[#1B3358]">ENQUIRE <span className="text-blue-600">NOW.</span></h2>
//                                 </div>
//                                 <button onClick={() => setIsFormOpen(false)} className="p-2.5 sm:p-3 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors shrink-0">
//                                     <X className="w-5 h-5 sm:w-6 sm:h-6 text-slate-500" />
//                                 </button>
//                             </div>

//                             <div className="p-4 sm:p-8 overflow-y-auto custom-scrollbar bg-slate-50/50">
//                                 {formStatus === 'success' ? (
//                                     <div className="text-center py-12 sm:py-16">
//                                         <div className="w-20 h-20 sm:w-24 sm:h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
//                                             <svg className="w-10 h-10 sm:w-12 sm:h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
//                                             </svg>
//                                         </div>
//                                         <h3 className="text-2xl sm:text-3xl font-black text-[#1B3358] mb-4 uppercase italic tracking-tight">Enquiry Received!</h3>
//                                         <p className="text-base sm:text-lg text-slate-600 mb-8 sm:mb-10 max-w-md mx-auto font-medium">Thank you for your interest in BharatNivesh Summit. Our team will review your details and get back to you shortly.</p>
//                                         <button 
//                                             onClick={() => setIsFormOpen(false)}
//                                             className="px-8 sm:px-10 py-3.5 sm:py-4 bg-[#1B3358] text-white rounded-2xl font-bold hover:opacity-90 transition-colors shadow-xl"
//                                         >
//                                             Return to Summit
//                                         </button>
//                                     </div>
//                                 ) : (
//                                     <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8 bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
                                        
//                                         {formStatus === 'error' && (
//                                             <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium flex items-center gap-3">
//                                                 <X className="w-5 h-5 shrink-0" />
//                                                 {errorMessage}
//                                             </div>
//                                         )}

//                                         <div className="space-y-2">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Full Name <span className="text-red-500">*</span></label>
//                                             <input required name="fullName" type="text" placeholder="e.g. Rahul Sharma" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                         </div>

//                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Email Address <span className="text-red-500">*</span></label>
//                                                 <input required name="email" type="email" placeholder="Enter your email address" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Phone / Mobile <span className="text-red-500">*</span></label>
//                                                 <input required name="phone" type="tel" placeholder="+91 XXXXX XXXXX" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                         </div>

//                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Company Name <span className="text-red-500">*</span></label>
//                                                 <input required name="companyName" type="text" placeholder="Your organization name" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Designation <span className="text-red-500">*</span></label>
//                                                 <input required name="designation" type="text" placeholder="e.g. Founder, CEO, Partner" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                         </div>

//                                         <div className="space-y-4 pt-4 border-t border-slate-100">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest block">What are you interested in? <span className="text-red-500">*</span></label>
//                                             <div className="flex flex-wrap gap-2.5 sm:gap-3">
//                                                 {interests.map(interest => (
//                                                     <label key={interest} className="relative cursor-pointer">
//                                                         <input required type="radio" name="interest" value={interest} className="peer sr-only" />
//                                                         <div className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl border-2 border-slate-100 text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wide peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:text-blue-700 transition-all hover:border-slate-300 bg-white">
//                                                             {interest}
//                                                         </div>
//                                                     </label>
//                                                 ))}
//                                             </div>
//                                         </div>

//                                         <div className="space-y-2 pt-4 border-t border-slate-100">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Which industry you belong to? <span className="text-red-500">*</span></label>
//                                             <select required name="industry" defaultValue="" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white appearance-none cursor-pointer">
//                                                 <option value="" disabled>— Select Industry —</option>
//                                                 {industries.map(ind => (
//                                                     <option key={ind} value={ind}>{ind}</option>
//                                                 ))}
//                                             </select>
//                                         </div>

//                                         <div className="space-y-2 pt-4 border-t border-slate-100">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Remarks <span className="text-slate-400 font-medium lowercase">(optional)</span></label>
//                                             <textarea name="remarks" placeholder="Any specific message, requirements, or questions..." rows={4} className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-medium bg-slate-50 focus:bg-white resize-none"></textarea>
//                                         </div>

//                                         <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-4 items-center">
//                                             <button 
//                                                 type="button" 
//                                                 onClick={() => setIsFormOpen(false)}
//                                                 className="w-full sm:w-auto px-6 py-4 text-slate-500 font-bold hover:text-slate-900 transition-colors order-2 sm:order-1"
//                                             >
//                                                 Cancel
//                                             </button>
//                                             <button 
//                                                 disabled={isSubmitting}
//                                                 type="submit" 
//                                                 className="w-full sm:w-auto bg-[#1B3358] hover:opacity-90 disabled:opacity-50 text-white font-black text-base sm:text-lg px-8 sm:px-10 py-3.5 sm:py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_20px_rgba(27,51,88,0.25)] order-1 sm:order-2"
//                                             >
//                                                 {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : (
//                                                     <>
//                                                         SUBMIT ENQUIRY
//                                                         <ArrowRight className="w-5 h-5" />
//                                                     </>
//                                                 )}
//                                             </button>
//                                         </div>
//                                     </form>
//                                 )}
//                             </div>
//                         </motion.div>
//                     </div>
//                 )}
//             </AnimatePresence>
//         </div>
//     );
// }



// "use client";

// import React, { useState } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { 
//     ChevronRight, Calendar, MapPin, Users, Building2, Briefcase, Zap, X, 
//     Loader2, ArrowRight, Target, TrendingUp, Network, Lightbulb, ShieldCheck, 
//     Globe, Handshake, Gem, Star, Download, Clock, PhoneCall, Award, BarChart4,
//     Coffee, Presentation, Users2
// } from 'lucide-react';
// import { useRouter, usePathname } from 'next/navigation';
// import { useAuth } from "@/hooks/useAuth";

// export default function SummitClient() {
//     const { isLoggedIn, user, type, loading: authLoading } = useAuth();
//     const [isFormOpen, setIsFormOpen] = useState(false);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [formStatus, setFormStatus] = useState<'idle' | 'success' | 'error'>('idle');
//     const [errorMessage, setErrorMessage] = useState('');
//     const router = useRouter();
//     const pathname = usePathname();

//     const handleOpenForm = () => {
//         if (authLoading) return;
//         if (isLoggedIn) {
//             setIsFormOpen(true);
//         } else {
//             router.push(`/login?redirect=${pathname}`);
//         }
//     };

//     const industries = [
//         'Technology', 'Finance & Banking', 'Real Estate', 'Healthcare', 'Manufacturing', 
//         'Retail & E-commerce', 'Agriculture & AgriTech', 'Education & EdTech', 
//         'Energy & CleanTech', 'Logistics & Supply Chain', 'Media & Entertainment', 
//         'Food & Beverage', 'Travel & Hospitality', 'Automotive', 'Legal & Consulting', 'Other'
//     ];

//     const interests = ['Delegate', 'Exhibitor', 'Sponsorship', 'Media Partner', 'Association Partner', 'Investor'];

//     const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         if (!isLoggedIn) {
//             router.push(`/login?redirect=${pathname}`);
//             return;
//         }

//         setIsSubmitting(true);
//         setFormStatus('idle');
        
//         const formData = new FormData(e.currentTarget);
//         const rawPayload = Object.fromEntries(formData.entries());
//         const payload = {
//             ...rawPayload,
//             submittedBy: user?._id || user?.id,
//             submittedByModel: type === 'business' ? 'Business' : 'User'
//         };

//         try {
//             const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/event-enquiries`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify(payload)
//             });
//             const data = await res.json();
            
//             if (data.success) {
//                 setFormStatus('success');
//             } else {
//                 setFormStatus('error');
//                 setErrorMessage(data.error || 'Something went wrong');
//             }
//         } catch (err) {
//             setFormStatus('error');
//             setErrorMessage('Network error, please try again later.');
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     return (
//         <div className="min-h-screen bg-slate-50 relative overflow-hidden">
//             {/* Header / Hero — Clean White background with subtle gradient */}
//             <div className="bg-white pt-24 sm:pt-32 pb-20 sm:pb-28 px-4 relative border-b border-slate-200">
                
//                 <div className="max-w-7xl mx-auto relative z-10 text-center">
//                     <motion.div
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-blue-50 text-blue-700 font-bold tracking-wide mb-6 sm:mb-8 border border-blue-200 shadow-sm"
//                     >
//                         <Zap className="w-4 h-4 text-blue-600" />
//                         <span className="uppercase text-[11px] sm:text-sm">India's First Hybrid Investment Summit</span>
//                     </motion.div>
                    
//                     <motion.h1 
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         transition={{ delay: 0.1 }}
//                         className="text-4xl sm:text-5xl md:text-7xl lg:text-[84px] font-black italic tracking-tight mb-6 sm:mb-8 uppercase text-[#1B3358] drop-shadow-sm leading-[1.05]"
//                     >
//                         BharatNivesh <br className="md:hidden" />
//                         <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
//                             Summit
//                         </span>
//                     </motion.h1>
                    
//                     <motion.p 
//                         initial={{ opacity: 0 }}
//                         animate={{ opacity: 1 }}
//                         transition={{ delay: 0.2 }}
//                         className="text-base sm:text-lg md:text-2xl text-blue-500 max-w-4xl mx-auto mb-10 sm:mb-12 leading-relaxed font-medium px-2"
//                     >
//                         The ultimate convergence of visionary entrepreneurs, verified investors, and industry leaders shaping the future of Indian commerce.
//                     </motion.p>
                    
//                     <motion.div 
//                         initial={{ opacity: 0, scale: 0.9 }}
//                         animate={{ opacity: 1, scale: 1 }}
//                         transition={{ delay: 0.3 }}
//                         className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 sm:gap-6"
//                     >
//                         <div className="flex items-center gap-4 text-slate-700 bg-slate-50 px-6 sm:px-8 py-4 rounded-2xl border border-slate-200 shadow-sm">
//                             <Calendar className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600 shrink-0" />
//                             <div className="text-left">
//                                 <p className="text-[10px] sm:text-xs text-blue-600 uppercase tracking-widest font-black">When</p>
//                                 <p className="font-bold text-[#1B3358] text-base sm:text-lg">Coming Soon</p>
//                             </div>
//                         </div>
//                         <div className="flex items-center gap-4 text-slate-700 bg-slate-50 px-6 sm:px-8 py-4 rounded-2xl border border-slate-200 shadow-sm">
//                             <MapPin className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-600 shrink-0" />
//                             <div className="text-left">
//                                 <p className="text-[10px] sm:text-xs text-cyan-600 uppercase tracking-widest font-black">Where</p>
//                                 <p className="font-bold text-[#1B3358] text-base sm:text-lg">Coming Soon</p>
//                             </div>
//                         </div>
//                     </motion.div>
//                 </div>
//             </div>

//             {/* Main Content Sections */}
//             <div className="max-w-7xl mx-auto px-4 py-14 sm:py-20 relative z-20 -mt-10 sm:-mt-16">
                
//                 {/* 2-Column Grid for Top Content */}
//                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 mb-12">
                    
//                     {/* LEFT COLUMN - ABOUT & THEMES */}
//                     <div className="lg:col-span-2 space-y-8 sm:space-y-12">
                        
//                         {/* Section 1: About */}
//                         <section className="bg-white p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-6 sm:mb-8 flex items-center gap-3 sm:gap-4 uppercase italic">
//                                 <Building2 className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                 About The Summit
//                             </h2>
//                             <div className="space-y-5 sm:space-y-6 text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
//                                 <p>
//                                     BharatNivesh Summit is uniquely designed to bridge the gap between high-growth Indian enterprises and verified global/domestic investors. As India transitions into the world's third-largest economy, capitalizing on investment opportunities requires the right platform, immense trust, and cutting-edge technological infrastructure.
//                                 </p>
//                                 <p>
//                                     Our revolutionary hybrid model ensures that geographical barriers do not limit business potential. Whether you are an innovative startup looking for seed funding, an established SME seeking expansion capital, or an investor searching for vetted portfolios, this summit provides an unparalleled ecosystem for high-stakes deal-making.
//                                 </p>
//                                 <p>
//                                     Experience an immersive summit of intense networking, insightful keynote sessions from industry titans, sector-specific investment panels, and direct one-on-one matchmaking sessions powered by Digital Book of India's proprietary matching algorithms.
//                                 </p>
//                                 <p>
//                                     Beyond traditional networking, BharatNivesh introduces a data-driven approach to investment. Every participating business undergoes a rigorous verification process, ensuring that investors are presented with high-fidelity, actionable opportunities. We are building the infrastructure for the next decade of Indian entrepreneurial success.
//                                 </p>
//                             </div>
//                         </section>

//                         {/* Value Propositions */}
//                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
//                             <div className="bg-gradient-to-br from-[#1B3358] to-blue-800 p-6 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] text-white shadow-2xl shadow-blue-900/20 transform hover:-translate-y-2 transition-transform duration-300">
//                                 <Users className="w-10 h-10 sm:w-12 sm:h-12 text-blue-300 mb-5 sm:mb-6" />
//                                 <h3 className="text-xl sm:text-2xl font-black mb-3">Curated Networking</h3>
//                                 <p className="text-blue-100 font-medium text-sm uppercase tracking-wide">Elite Delegate Pool</p>
//                                 <p className="text-blue-200 mt-4 text-sm leading-relaxed">Engage with a highly vetted group of founders, visionary CEOs, and key decision-makers across multiple rapidly growing industries.</p>
//                             </div>
//                             <div className="bg-gradient-to-br from-[#1B3358] to-[#0f2340] p-6 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] text-white shadow-2xl shadow-slate-900/20 transform hover:-translate-y-2 transition-transform duration-300">
//                                 <Briefcase className="w-10 h-10 sm:w-12 sm:h-12 text-cyan-300 mb-5 sm:mb-6" />
//                                 <h3 className="text-xl sm:text-2xl font-black mb-3 text-cyan-300">Capital Access</h3>
//                                 <p className="text-slate-300 font-medium text-sm uppercase tracking-wide">Verified Investment Firms</p>
//                                 <p className="text-slate-300 mt-4 text-sm leading-relaxed">Direct access to top-tier Angels, Venture Capitalists, and Private Equity firms actively seeking to deploy capital into the Indian market.</p>
//                             </div>
//                         </div>

//                         {/* Key Themes */}
//                         <section className="bg-white p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic">
//                                 <Target className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                 Key Summit Themes
//                             </h2>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
//                                 <div className="flex gap-4">
//                                     <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Sustainable Growth</h4>
//                                         <p className="text-slate-600 text-sm sm:text-base">Strategies for building resilient business models that withstand global economic shifts and scale sustainably over decades.</p>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-4">
//                                     <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Tech Innovation</h4>
//                                         <p className="text-slate-600 text-sm sm:text-base">Harnessing AI, blockchain, and deep tech to disrupt traditional markets and create entirely new value chains.</p>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-4">
//                                     <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <Network className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Cross-Border Capital</h4>
//                                         <p className="text-slate-600 text-sm sm:text-base">Navigating foreign direct investments (FDI) and unlocking international funding for Indian enterprises.</p>
//                                     </div>
//                                 </div>
//                                 <div className="flex gap-4">
//                                     <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                         <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                     </div>
//                                     <div>
//                                         <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Regulatory Compliance</h4>
//                                         <p className="text-slate-600 text-sm sm:text-base">Expert insights into India's evolving financial regulations, corporate governance, tax incentives, and compliance frameworks.</p>
//                                     </div>
//                                 </div>
//                             </div>
//                         </section>

//                         {/* Who Should Attend */}
//                         <section className="bg-[#1B3358] p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white relative overflow-hidden">
//                             <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl" />
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic relative z-10">
//                                 <Users2 className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-300 shrink-0" />
//                                 Who Should Attend?
//                             </h2>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 relative z-10">
//                                 <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Visionary Founders</h4>
//                                     <p className="text-blue-100 text-sm leading-relaxed">Startups and SMEs looking for their next round of funding. Gain access to a concentrated pool of capital and strategic mentorship.</p>
//                                 </div>
//                                 <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Institutional Investors</h4>
//                                     <p className="text-blue-100 text-sm leading-relaxed">VCs, PEs, and Angel Syndicates seeking to discover high-potential, pre-vetted businesses before they hit the mainstream market.</p>
//                                 </div>
//                                 <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Corporate Leaders</h4>
//                                     <p className="text-blue-100 text-sm leading-relaxed">CXOs and Directors exploring M&A opportunities, strategic partnerships, and corporate innovation synergies.</p>
//                                 </div>
//                                 <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                     <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Policy Makers</h4>
//                                     <p className="text-blue-100 text-sm leading-relaxed">Government officials and regulatory bodies shaping the economic landscape and supporting entrepreneurial growth.</p>
//                                 </div>
//                             </div>
//                         </section>

//                     </div>

//                     {/* RIGHT COLUMN - SIDEBAR */}
//                     <div className="lg:col-span-1 space-y-6 sm:space-y-8">
                        
//                         {/* Call to Action */}
//                         <div className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-200 shadow-xl">
//                             <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-50 rounded-full flex items-center justify-center mb-5 sm:mb-6">
//                                 <Zap className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" />
//                             </div>
//                             <h3 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-[#1B3358] mb-4">Secure Your Spot</h3>
//                             <p className="text-slate-600 mb-6 sm:mb-8 font-medium leading-relaxed text-sm sm:text-base">
//                                 Early registrations are now open. Due to high demand, passes are allocated on a screening basis. Express your interest today.
//                             </p>
                            
//                             <button 
//                                 onClick={handleOpenForm}
//                                 className="w-full bg-[#1B3358] hover:opacity-90 text-white font-black text-lg sm:text-xl py-4 sm:py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_30px_rgba(27,51,88,0.3)] hover:-translate-y-1"
//                             >
//                                 ENQUIRE NOW
//                                 <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
//                             </button>

//                             <div className="mt-6 sm:mt-8">
//                                 <button disabled className="w-full bg-slate-100 text-slate-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed">
//                                     <Download className="w-5 h-5" />
//                                     Brochure (Coming Soon)
//                                 </button>
//                             </div>
//                         </div>

//                         {/* Important Info Widget */}
//                         <div className="bg-[#1B3358] p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white">
//                             <h4 className="text-lg sm:text-xl font-bold mb-5 sm:mb-6 flex items-center gap-2 text-blue-300">
//                                 <ShieldCheck className="w-5 h-5" />
//                                 Summit Highlights
//                             </h4>
//                             <ul className="space-y-4">
//                                 <li className="flex items-start gap-3">
//                                     <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                         <span className="text-xs font-bold">1</span>
//                                     </div>
//                                     <p className="text-sm text-blue-100 font-medium">Exclusive masterclasses and deep-dive panel discussions.</p>
//                                 </li>
//                                 <li className="flex items-start gap-3">
//                                     <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                         <span className="text-xs font-bold">2</span>
//                                     </div>
//                                     <p className="text-sm text-blue-100 font-medium">Access to the exclusive Investor Connect App.</p>
//                                 </li>
//                                 <li className="flex items-start gap-3">
//                                     <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                         <span className="text-xs font-bold">3</span>
//                                     </div>
//                                     <p className="text-sm text-blue-100 font-medium">VIP networking dinners with industry titans.</p>
//                                 </li>
//                             </ul>
//                         </div>

//                         {/* Sponsorship Widget */}
//                         <div className="bg-gradient-to-br from-[#1B3358] to-blue-700 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl text-white">
//                             <h4 className="text-lg sm:text-xl font-bold mb-4">Become a Sponsor</h4>
//                             <p className="text-sm text-blue-100 mb-6 leading-relaxed">
//                                 Position your brand at the forefront of India's economic revolution.
//                             </p>
//                             <button disabled className="px-6 py-3 bg-white/20 text-white rounded-xl font-bold text-sm w-full cursor-not-allowed border border-white/30">
//                                 Sponsorship Deck (Coming Soon)
//                             </button>
//                         </div>

//                         {/* Venue & Travel Widget */}
//                         <div className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4 flex items-center gap-2">
//                                 <MapPin className="w-5 h-5 text-red-500" />
//                                 Venue & Travel
//                             </h4>
//                             <p className="text-sm text-slate-600 mb-4">Complete details regarding the physical venue, partner hotels, and travel logistics will be announced soon.</p>
//                             <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                 Coming Soon
//                             </div>
//                         </div>

//                         {/* Official Partners Widget */}
//                         <div className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4 flex items-center gap-2">
//                                 <Handshake className="w-5 h-5 text-emerald-500" />
//                                 Official Partners
//                             </h4>
//                             <p className="text-sm text-slate-600 mb-4">Media, Association, and Knowledge partners are currently being onboarded.</p>
//                             <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                 Announcements Coming Soon
//                             </div>
//                         </div>

//                         {/* Contact Widget */}
//                         <div className="bg-white p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4">Have Questions?</h4>
//                             <p className="text-sm text-slate-600 mb-4">Our dedicated summit concierge team is currently being set up. Contact details will be updated here shortly.</p>
//                             <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                 Support Desk Coming Soon
//                             </div>
//                         </div>

//                     </div>
//                 </div>

//                 {/* FULL WIDTH SECTIONS BELOW THE GRID */}
//                 <div className="space-y-8 sm:space-y-12">
//                     {/* Why Should You Join - FULL WIDTH */}
//                     <section className="bg-white p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                         <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-12 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center flex-wrap">
//                             <Star className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                             Why Should You Join
//                         </h2>
//                         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
//                             <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                 <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-5 sm:mb-6">
//                                     <Globe className="w-8 h-8 sm:w-10 sm:h-10" />
//                                 </div>
//                                 <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Unmatched Global Visibility</h3>
//                                 <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Showcase your business to a worldwide audience through our hybrid platform, expanding your reach beyond physical borders. A vast global audience will be represented virtually.</p>
//                             </div>
//                             <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                 <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-5 sm:mb-6">
//                                     <Handshake className="w-8 h-8 sm:w-10 sm:h-10" />
//                                 </div>
//                                 <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Direct Deal-Making</h3>
//                                 <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Skip the cold outreach. Engage in pre-scheduled, targeted 1-on-1 meetings with investors actively looking for your industry, ensuring high conversion rates for capital raising.</p>
//                             </div>
//                             <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                 <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-5 sm:mb-6">
//                                     <Gem className="w-8 h-8 sm:w-10 sm:h-10" />
//                                 </div>
//                                 <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Exclusive Knowledge Transfer</h3>
//                                 <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Gain access to proprietary market reports, investment trends, and strategic playbooks shared exclusively at the summit by top-tier consulting firms and market analysts.</p>
//                             </div>
//                         </div>
//                     </section>

//                     {/* Features of Ecosystem - FULL WIDTH */}
//                     <section className="bg-[#1B3358] p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white relative overflow-hidden">
//                         <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center relative z-10 flex-wrap">
//                             <Network className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-300 shrink-0" />
//                             Powered by Digital Book of India
//                         </h2>
//                         <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5 sm:space-y-6">
//                             <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
//                                 BharatNivesh Summit is proudly backed by the <span className="text-white font-bold">Digital Book of India</span> ecosystem. We are building India's most trusted digital registry for B2B partners, retail businesses, and service providers.
//                             </p>
//                             <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
//                                 By joining the summit, you aren't just attending an event; you are plugging into a growing infrastructure designed to ensure that every handshake at the summit translates into measurable, long-term business growth.
//                             </p>
//                             <div className="pt-6 sm:pt-8 flex justify-center gap-5 sm:gap-8 flex-wrap">
//                                 <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-sm max-w-xs w-full">
//                                     <Globe className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-300 mx-auto mb-4" />
//                                     <h4 className="text-lg sm:text-xl font-black text-white mb-2">Pan-India Reach</h4>
//                                     <p className="text-sm text-blue-200 font-medium">Connecting businesses and investors across all states seamlessly.</p>
//                                 </div>
//                                 <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-sm max-w-xs w-full">
//                                     <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-blue-300 mx-auto mb-4" />
//                                     <h4 className="text-lg sm:text-xl font-black text-white mb-2">Verified Network</h4>
//                                     <p className="text-sm text-blue-200 font-medium">Ensuring complete transparency and authenticity for every participant.</p>
//                                 </div>
//                             </div>
//                         </div>
//                     </section>

//                     {/* FAQ - FULL WIDTH */}
//                     <section className="bg-white p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60 mb-12">
//                         <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center flex-wrap">
//                             <Lightbulb className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                             Frequently Asked Questions
//                         </h2>
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-5xl mx-auto">
//                             <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">When will the exact dates be announced?</h4>
//                                 <p className="text-slate-600 font-medium text-sm sm:text-base">We are finalizing the venue and logistics. The exact dates will be revealed to registered waitlist members first. Please enquire to secure your spot in the queue.</p>
//                             </div>
//                             <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">How does the hybrid model work?</h4>
//                                 <p className="text-slate-600 font-medium text-sm sm:text-base">Core networking and keynote sessions will happen in-person in New Delhi, while global investors and remote attendees can participate via our high-fidelity virtual platform.</p>
//                             </div>
//                             <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">Is there a fee to attend?</h4>
//                                 <p className="text-slate-600 font-medium text-sm sm:text-base">Yes, the summit will have tiered ticketing (Delegate, VIP, Exhibitor). However, early applicants will receive exclusive early-bird pricing details once tickets go live.</p>
//                             </div>
//                             <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
//                                 <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">How do I apply for a speaking slot?</h4>
//                                 <p className="text-slate-600 font-medium text-sm sm:text-base">If you are an industry expert or a visionary founder, please use the enquiry form above and mention your interest in speaking in the "Remarks" section.</p>
//                             </div>
//                         </div>
//                     </section>
//                 </div>
//             </div>

//             {/* Enquiry Form Modal */}
//             <AnimatePresence>
//                 {isFormOpen && (
//                     <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
//                         <motion.div 
//                             initial={{ opacity: 0 }}
//                             animate={{ opacity: 1 }}
//                             exit={{ opacity: 0 }}
//                             onClick={() => setIsFormOpen(false)}
//                             className="absolute inset-0 bg-[#1B3358]/60 backdrop-blur-sm"
//                         />
//                         <motion.div 
//                             initial={{ opacity: 0, scale: 0.95, y: 20 }}
//                             animate={{ opacity: 1, scale: 1, y: 0 }}
//                             exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                             className="relative w-full max-w-3xl bg-white rounded-[1.75rem] sm:rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden max-h-[90vh] flex flex-col border border-slate-100"
//                         >
//                             <div className="px-5 sm:px-8 py-5 sm:py-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10 gap-3">
//                                 <div className="min-w-0">
//                                     <div className="inline-flex items-center gap-2 text-blue-600 text-[10px] sm:text-xs font-black uppercase tracking-widest mb-2 bg-blue-50 px-3 py-1 rounded-full">
//                                         <Zap className="w-3.5 h-3.5" /> Official Enquiry
//                                     </div>
//                                     <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight uppercase text-[#1B3358]">ENQUIRE <span className="text-blue-600">NOW.</span></h2>
//                                 </div>
//                                 <button onClick={() => setIsFormOpen(false)} className="p-2.5 sm:p-3 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors shrink-0">
//                                     <X className="w-5 h-5 sm:w-6 sm:h-6 text-slate-500" />
//                                 </button>
//                             </div>

//                             <div className="p-4 sm:p-8 overflow-y-auto custom-scrollbar bg-slate-50/50">
//                                 {formStatus === 'success' ? (
//                                     <div className="text-center py-12 sm:py-16">
//                                         <div className="w-20 h-20 sm:w-24 sm:h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
//                                             <svg className="w-10 h-10 sm:w-12 sm:h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
//                                             </svg>
//                                         </div>
//                                         <h3 className="text-2xl sm:text-3xl font-black text-[#1B3358] mb-4 uppercase italic tracking-tight">Enquiry Received!</h3>
//                                         <p className="text-base sm:text-lg text-slate-600 mb-8 sm:mb-10 max-w-md mx-auto font-medium">Thank you for your interest in BharatNivesh Summit. Our team will review your details and get back to you shortly.</p>
//                                         <button 
//                                             onClick={() => setIsFormOpen(false)}
//                                             className="px-8 sm:px-10 py-3.5 sm:py-4 bg-[#1B3358] text-white rounded-2xl font-bold hover:opacity-90 transition-colors shadow-xl"
//                                         >
//                                             Return to Summit
//                                         </button>
//                                     </div>
//                                 ) : (
//                                     <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8 bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
                                        
//                                         {formStatus === 'error' && (
//                                             <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium flex items-center gap-3">
//                                                 <X className="w-5 h-5 shrink-0" />
//                                                 {errorMessage}
//                                             </div>
//                                         )}

//                                         <div className="space-y-2">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Full Name <span className="text-red-500">*</span></label>
//                                             <input required name="fullName" type="text" placeholder="e.g. Rahul Sharma" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                         </div>

//                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Email Address <span className="text-red-500">*</span></label>
//                                                 <input required name="email" type="email" placeholder="Enter your email address" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Phone / Mobile <span className="text-red-500">*</span></label>
//                                                 <input required name="phone" type="tel" placeholder="+91 XXXXX XXXXX" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                         </div>

//                                         <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Company Name <span className="text-red-500">*</span></label>
//                                                 <input required name="companyName" type="text" placeholder="Your organization name" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Designation <span className="text-red-500">*</span></label>
//                                                 <input required name="designation" type="text" placeholder="e.g. Founder, CEO, Partner" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>
//                                         </div>

//                                         <div className="space-y-4 pt-4 border-t border-slate-100">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest block">What are you interested in? <span className="text-red-500">*</span></label>
//                                             <div className="flex flex-wrap gap-2.5 sm:gap-3">
//                                                 {interests.map(interest => (
//                                                     <label key={interest} className="relative cursor-pointer">
//                                                         <input required type="radio" name="interest" value={interest} className="peer sr-only" />
//                                                         <div className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl border-2 border-slate-100 text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wide peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:text-blue-700 transition-all hover:border-slate-300 bg-white">
//                                                             {interest}
//                                                         </div>
//                                                     </label>
//                                                 ))}
//                                             </div>
//                                         </div>

//                                         <div className="space-y-2 pt-4 border-t border-slate-100">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Which industry you belong to? <span className="text-red-500">*</span></label>
//                                             <select required name="industry" defaultValue="" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white appearance-none cursor-pointer">
//                                                 <option value="" disabled>— Select Industry —</option>
//                                                 {industries.map(ind => (
//                                                     <option key={ind} value={ind}>{ind}</option>
//                                                 ))}
//                                             </select>
//                                         </div>

//                                         <div className="space-y-2 pt-4 border-t border-slate-100">
//                                             <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Remarks <span className="text-slate-400 font-medium lowercase">(optional)</span></label>
//                                             <textarea name="remarks" placeholder="Any specific message, requirements, or questions..." rows={4} className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-medium bg-slate-50 focus:bg-white resize-none"></textarea>
//                                         </div>

//                                         <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-4 items-center">
//                                             <button 
//                                                 type="button" 
//                                                 onClick={() => setIsFormOpen(false)}
//                                                 className="w-full sm:w-auto px-6 py-4 text-slate-500 font-bold hover:text-slate-900 transition-colors order-2 sm:order-1"
//                                             >
//                                                 Cancel
//                                             </button>
//                                             <button 
//                                                 disabled={isSubmitting}
//                                                 type="submit" 
//                                                 className="w-full sm:w-auto bg-[#1B3358] hover:opacity-90 disabled:opacity-50 text-white font-black text-base sm:text-lg px-8 sm:px-10 py-3.5 sm:py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_20px_rgba(27,51,88,0.25)] order-1 sm:order-2"
//                                             >
//                                                 {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : (
//                                                     <>
//                                                         SUBMIT ENQUIRY
//                                                         <ArrowRight className="w-5 h-5" />
//                                                     </>
//                                                 )}
//                                             </button>
//                                         </div>
//                                     </form>
//                                 )}
//                             </div>
//                         </motion.div>
//                     </div>
//                 )}
//             </AnimatePresence>
//         </div>
//     );
// }



// "use client";

// import React, { useState } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { 
//     ChevronRight, Calendar, MapPin, Users, Building2, Briefcase, Zap, X, 
//     Loader2, ArrowRight, Target, TrendingUp, Network, Lightbulb, ShieldCheck, 
//     Globe, Handshake, Gem, Star, Download, Clock, PhoneCall, Award, BarChart4,
//     Coffee, Presentation, Users2
// } from 'lucide-react';
// import { useRouter, usePathname } from 'next/navigation';
// import { useAuth } from "@/hooks/useAuth";

// export default function SummitClient() {
//     const { isLoggedIn, user, type, loading: authLoading } = useAuth();
//     const [isFormOpen, setIsFormOpen] = useState(false);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [formStatus, setFormStatus] = useState<'idle' | 'success' | 'error'>('idle');
//     const [errorMessage, setErrorMessage] = useState('');
//     const router = useRouter();
//     const pathname = usePathname();

//     const handleOpenForm = () => {
//         if (authLoading) return;
//         if (isLoggedIn) {
//             setIsFormOpen(true);
//         } else {
//             router.push(`/login?redirect=${pathname}`);
//         }
//     };

//     const industries = [
//         'Technology', 'Finance & Banking', 'Real Estate', 'Healthcare', 'Manufacturing', 
//         'Retail & E-commerce', 'Agriculture & AgriTech', 'Education & EdTech', 
//         'Energy & CleanTech', 'Logistics & Supply Chain', 'Media & Entertainment', 
//         'Food & Beverage', 'Travel & Hospitality', 'Automotive', 'Legal & Consulting', 'Other'
//     ];

//     const interests = ['Delegate', 'Exhibitor', 'Sponsorship', 'Media Partner', 'Association Partner', 'Investor'];

//     const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         if (!isLoggedIn) {
//             router.push(`/login?redirect=${pathname}`);
//             return;
//         }

//         setIsSubmitting(true);
//         setFormStatus('idle');
        
//         const formData = new FormData(e.currentTarget);
//         const rawPayload = Object.fromEntries(formData.entries());
//         const payload = {
//             ...rawPayload,
//             submittedBy: user?._id || user?.id,
//             submittedByModel: type === 'business' ? 'Business' : 'User'
//         };

//         try {
//             const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/event-enquiries`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify(payload)
//             });
//             const data = await res.json();
            
//             if (data.success) {
//                 setFormStatus('success');
//             } else {
//                 setFormStatus('error');
//                 setErrorMessage(data.error || 'Something went wrong');
//             }
//         } catch (err) {
//             setFormStatus('error');
//             setErrorMessage('Network error, please try again later.');
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     return (
//         <div className="min-h-screen relative overflow-hidden bg-white text-slate-900">
//             {/* Background elements (Search page style) */}
//             <div className="absolute top-0 inset-x-0 h-[400px] sm:h-[500px] bg-gradient-to-b from-blue-50 to-transparent opacity-70 pointer-events-none" />
//             <div className="absolute -top-16 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
//             <div className="absolute top-1/3 -left-32 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />

//             <div className="relative z-10 flex flex-col min-h-screen">
//                 {/* Header / Hero */}
//                 <div className="bg-transparent pt-24 sm:pt-32 pb-20 sm:pb-28 px-4 relative border-b border-slate-200/60">
                    
//                     <div className="max-w-7xl mx-auto relative z-10 text-center">
//                         <motion.div
//                             initial={{ opacity: 0, y: 20 }}
//                             animate={{ opacity: 1, y: 0 }}
//                             className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-blue-50 text-blue-700 font-bold tracking-wide mb-6 sm:mb-8 border border-blue-200 shadow-sm"
//                         >
//                             <Zap className="w-4 h-4 text-blue-600" />
//                             <span className="uppercase text-[11px] sm:text-sm">India's First Hybrid Investment Summit</span>
//                         </motion.div>
                        
//                         <motion.h1 
//                             initial={{ opacity: 0, y: 20 }}
//                             animate={{ opacity: 1, y: 0 }}
//                             transition={{ delay: 0.1 }}
//                             className="text-4xl sm:text-5xl md:text-7xl lg:text-[84px] font-black italic tracking-tight mb-6 sm:mb-8 uppercase text-[#1B3358] drop-shadow-sm leading-[1.05]"
//                         >
//                             BharatNivesh <br className="md:hidden" />
//                             <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
//                                 Summit
//                             </span>
//                         </motion.h1>
                        
//                         <motion.p 
//                             initial={{ opacity: 0 }}
//                             animate={{ opacity: 1 }}
//                             transition={{ delay: 0.2 }}
//                             className="text-base sm:text-lg md:text-2xl text-blue-500 max-w-4xl mx-auto mb-10 sm:mb-12 leading-relaxed font-medium px-2"
//                         >
//                             The ultimate convergence of visionary entrepreneurs, verified investors, and industry leaders shaping the future of Indian commerce.
//                         </motion.p>
                        
//                         <motion.div 
//                             initial={{ opacity: 0, scale: 0.9 }}
//                             animate={{ opacity: 1, scale: 1 }}
//                             transition={{ delay: 0.3 }}
//                             className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 sm:gap-6"
//                         >
//                             <div className="flex items-center gap-4 text-slate-700 bg-white/80 backdrop-blur-md px-6 sm:px-8 py-4 rounded-2xl border border-slate-200 shadow-sm">
//                                 <Calendar className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600 shrink-0" />
//                                 <div className="text-left">
//                                     <p className="text-[10px] sm:text-xs text-blue-600 uppercase tracking-widest font-black">When</p>
//                                     <p className="font-bold text-[#1B3358] text-base sm:text-lg">Coming Soon</p>
//                                 </div>
//                             </div>
//                             <div className="flex items-center gap-4 text-slate-700 bg-white/80 backdrop-blur-md px-6 sm:px-8 py-4 rounded-2xl border border-slate-200 shadow-sm">
//                                 <MapPin className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-600 shrink-0" />
//                                 <div className="text-left">
//                                     <p className="text-[10px] sm:text-xs text-cyan-600 uppercase tracking-widest font-black">Where</p>
//                                     <p className="font-bold text-[#1B3358] text-base sm:text-lg">Coming Soon</p>
//                                 </div>
//                             </div>
//                         </motion.div>
//                     </div>
//                 </div>

//                 {/* Main Content Sections */}
//                 <div className="max-w-7xl mx-auto px-4 py-14 sm:py-20 relative z-20 -mt-10 sm:-mt-16">
                    
//                     {/* 2-Column Grid for Top Content */}
//                     <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 mb-12">
                        
//                         {/* LEFT COLUMN - ABOUT & THEMES */}
//                         <div className="lg:col-span-2 space-y-8 sm:space-y-12">
                            
//                             {/* Section 1: About */}
//                             <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                                 <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-6 sm:mb-8 flex items-center gap-3 sm:gap-4 uppercase italic">
//                                     <Building2 className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                     About The Summit
//                                 </h2>
//                                 <div className="space-y-5 sm:space-y-6 text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
//                                     <p>
//                                         BharatNivesh Summit is uniquely designed to bridge the gap between high-growth Indian enterprises and verified global/domestic investors. As India transitions into the world's third-largest economy, capitalizing on investment opportunities requires the right platform, immense trust, and cutting-edge technological infrastructure.
//                                     </p>
//                                     <p>
//                                         Our revolutionary hybrid model ensures that geographical barriers do not limit business potential. Whether you are an innovative startup looking for seed funding, an established SME seeking expansion capital, or an investor searching for vetted portfolios, this summit provides an unparalleled ecosystem for high-stakes deal-making.
//                                     </p>
//                                     <p>
//                                         Experience an immersive summit of intense networking, insightful keynote sessions from industry titans, sector-specific investment panels, and direct one-on-one matchmaking sessions powered by Digital Book of India's proprietary matching algorithms.
//                                     </p>
//                                     <p>
//                                         Beyond traditional networking, BharatNivesh introduces a data-driven approach to investment. Every participating business undergoes a rigorous verification process, ensuring that investors are presented with high-fidelity, actionable opportunities. We are building the infrastructure for the next decade of Indian entrepreneurial success.
//                                     </p>
//                                 </div>
//                             </section>

//                             {/* Value Propositions */}
//                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
//                                 <div className="bg-gradient-to-br from-[#1B3358] to-blue-800 p-6 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] text-white shadow-2xl shadow-blue-900/20 transform hover:-translate-y-2 transition-transform duration-300">
//                                     <Users className="w-10 h-10 sm:w-12 sm:h-12 text-blue-300 mb-5 sm:mb-6" />
//                                     <h3 className="text-xl sm:text-2xl font-black mb-3">Curated Networking</h3>
//                                     <p className="text-blue-100 font-medium text-sm uppercase tracking-wide">Elite Delegate Pool</p>
//                                     <p className="text-blue-200 mt-4 text-sm leading-relaxed">Engage with a highly vetted group of founders, visionary CEOs, and key decision-makers across multiple rapidly growing industries.</p>
//                                 </div>
//                                 <div className="bg-gradient-to-br from-[#1B3358] to-[#0f2340] p-6 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] text-white shadow-2xl shadow-slate-900/20 transform hover:-translate-y-2 transition-transform duration-300">
//                                     <Briefcase className="w-10 h-10 sm:w-12 sm:h-12 text-cyan-300 mb-5 sm:mb-6" />
//                                     <h3 className="text-xl sm:text-2xl font-black mb-3 text-cyan-300">Capital Access</h3>
//                                     <p className="text-slate-300 font-medium text-sm uppercase tracking-wide">Verified Investment Firms</p>
//                                     <p className="text-slate-300 mt-4 text-sm leading-relaxed">Direct access to top-tier Angels, Venture Capitalists, and Private Equity firms actively seeking to deploy capital into the Indian market.</p>
//                                 </div>
//                             </div>

//                             {/* Key Themes */}
//                             <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                                 <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic">
//                                     <Target className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                     Key Summit Themes
//                                 </h2>
//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
//                                     <div className="flex gap-4">
//                                         <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                             <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                         </div>
//                                         <div>
//                                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Sustainable Growth</h4>
//                                             <p className="text-slate-600 text-sm sm:text-base">Strategies for building resilient business models that withstand global economic shifts and scale sustainably over decades.</p>
//                                         </div>
//                                     </div>
//                                     <div className="flex gap-4">
//                                         <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                             <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                         </div>
//                                         <div>
//                                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Tech Innovation</h4>
//                                             <p className="text-slate-600 text-sm sm:text-base">Harnessing AI, blockchain, and deep tech to disrupt traditional markets and create entirely new value chains.</p>
//                                         </div>
//                                     </div>
//                                     <div className="flex gap-4">
//                                         <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                             <Network className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                         </div>
//                                         <div>
//                                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Cross-Border Capital</h4>
//                                             <p className="text-slate-600 text-sm sm:text-base">Navigating foreign direct investments (FDI) and unlocking international funding for Indian enterprises.</p>
//                                         </div>
//                                     </div>
//                                     <div className="flex gap-4">
//                                         <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                             <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                         </div>
//                                         <div>
//                                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Regulatory Compliance</h4>
//                                             <p className="text-slate-600 text-sm sm:text-base">Expert insights into India's evolving financial regulations, corporate governance, tax incentives, and compliance frameworks.</p>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </section>

//                             {/* Who Should Attend */}
//                             <section className="bg-[#1B3358] p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white relative overflow-hidden">
//                                 <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl" />
//                                 <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic relative z-10">
//                                     <Users2 className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-300 shrink-0" />
//                                     Who Should Attend?
//                                 </h2>
//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 relative z-10">
//                                     <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                         <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Visionary Founders</h4>
//                                         <p className="text-blue-100 text-sm leading-relaxed">Startups and SMEs looking for their next round of funding. Gain access to a concentrated pool of capital and strategic mentorship.</p>
//                                     </div>
//                                     <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                         <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Institutional Investors</h4>
//                                         <p className="text-blue-100 text-sm leading-relaxed">VCs, PEs, and Angel Syndicates seeking to discover high-potential, pre-vetted businesses before they hit the mainstream market.</p>
//                                     </div>
//                                     <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                         <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Corporate Leaders</h4>
//                                         <p className="text-blue-100 text-sm leading-relaxed">CXOs and Directors exploring M&A opportunities, strategic partnerships, and corporate innovation synergies.</p>
//                                     </div>
//                                     <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                         <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Policy Makers</h4>
//                                         <p className="text-blue-100 text-sm leading-relaxed">Government officials and regulatory bodies shaping the economic landscape and supporting entrepreneurial growth.</p>
//                                     </div>
//                                 </div>
//                             </section>

//                         </div>

//                         {/* RIGHT COLUMN - SIDEBAR */}
//                         <div className="lg:col-span-1 space-y-6 sm:space-y-8">
                            
//                             {/* Call to Action */}
//                             <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-200 shadow-xl">
//                                 <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-50 rounded-full flex items-center justify-center mb-5 sm:mb-6">
//                                     <Zap className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" />
//                                 </div>
//                                 <h3 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-[#1B3358] mb-4">Secure Your Spot</h3>
//                                 <p className="text-slate-600 mb-6 sm:mb-8 font-medium leading-relaxed text-sm sm:text-base">
//                                     Early registrations are now open. Due to high demand, passes are allocated on a screening basis. Express your interest today.
//                                 </p>
                                
//                                 <button 
//                                     onClick={handleOpenForm}
//                                     className="w-full bg-[#1B3358] hover:opacity-90 text-white font-black text-lg sm:text-xl py-4 sm:py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_30px_rgba(27,51,88,0.3)] hover:-translate-y-1"
//                                 >
//                                     ENQUIRE NOW
//                                     <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
//                                 </button>

//                                 <div className="mt-6 sm:mt-8">
//                                     <button disabled className="w-full bg-slate-100 text-slate-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed">
//                                         <Download className="w-5 h-5" />
//                                         Brochure (Coming Soon)
//                                     </button>
//                                 </div>
//                             </div>

//                             {/* Important Info Widget */}
//                             <div className="bg-[#1B3358] p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white">
//                                 <h4 className="text-lg sm:text-xl font-bold mb-5 sm:mb-6 flex items-center gap-2 text-blue-300">
//                                     <ShieldCheck className="w-5 h-5" />
//                                     Summit Highlights
//                                 </h4>
//                                 <ul className="space-y-4">
//                                     <li className="flex items-start gap-3">
//                                         <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                             <span className="text-xs font-bold">1</span>
//                                         </div>
//                                         <p className="text-sm text-blue-100 font-medium">Exclusive masterclasses and deep-dive panel discussions.</p>
//                                     </li>
//                                     <li className="flex items-start gap-3">
//                                         <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                             <span className="text-xs font-bold">2</span>
//                                         </div>
//                                         <p className="text-sm text-blue-100 font-medium">Access to the exclusive Investor Connect App.</p>
//                                     </li>
//                                     <li className="flex items-start gap-3">
//                                         <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                             <span className="text-xs font-bold">3</span>
//                                         </div>
//                                         <p className="text-sm text-blue-100 font-medium">VIP networking dinners with industry titans.</p>
//                                     </li>
//                                 </ul>
//                             </div>

//                             {/* Sponsorship Widget */}
//                             <div className="bg-gradient-to-br from-[#1B3358] to-blue-700 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl text-white">
//                                 <h4 className="text-lg sm:text-xl font-bold mb-4">Become a Sponsor</h4>
//                                 <p className="text-sm text-blue-100 mb-6 leading-relaxed">
//                                     Position your brand at the forefront of India's economic revolution.
//                                 </p>
//                                 <button disabled className="px-6 py-3 bg-white/20 text-white rounded-xl font-bold text-sm w-full cursor-not-allowed border border-white/30">
//                                     Sponsorship Deck (Coming Soon)
//                                 </button>
//                             </div>

//                             {/* Venue & Travel Widget */}
//                             <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                                 <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4 flex items-center gap-2">
//                                     <MapPin className="w-5 h-5 text-red-500" />
//                                     Venue & Travel
//                                 </h4>
//                                 <p className="text-sm text-slate-600 mb-4">Complete details regarding the physical venue, partner hotels, and travel logistics will be announced soon.</p>
//                                 <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                     Coming Soon
//                                 </div>
//                             </div>

//                             {/* Official Partners Widget */}
//                             <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                                 <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4 flex items-center gap-2">
//                                     <Handshake className="w-5 h-5 text-emerald-500" />
//                                     Official Partners
//                                 </h4>
//                                 <p className="text-sm text-slate-600 mb-4">Media, Association, and Knowledge partners are currently being onboarded.</p>
//                                 <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                     Announcements Coming Soon
//                                 </div>
//                             </div>

//                             {/* Contact Widget */}
//                             <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                                 <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4">Have Questions?</h4>
//                                 <p className="text-sm text-slate-600 mb-4">Our dedicated summit concierge team is currently being set up. Contact details will be updated here shortly.</p>
//                                 <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                     Support Desk Coming Soon
//                                 </div>
//                             </div>

//                         </div>
//                     </div>

//                     {/* FULL WIDTH SECTIONS BELOW THE GRID */}
//                     <div className="space-y-8 sm:space-y-12">
//                         {/* Why Should You Join - FULL WIDTH */}
//                         <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-12 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center flex-wrap">
//                                 <Star className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                 Why Should You Join
//                             </h2>
//                             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
//                                 <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                     <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-5 sm:mb-6">
//                                         <Globe className="w-8 h-8 sm:w-10 sm:h-10" />
//                                     </div>
//                                     <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Unmatched Global Visibility</h3>
//                                     <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Showcase your business to a worldwide audience through our hybrid platform, expanding your reach beyond physical borders. A vast global audience will be represented virtually.</p>
//                                 </div>
//                                 <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                     <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-5 sm:mb-6">
//                                         <Handshake className="w-8 h-8 sm:w-10 sm:h-10" />
//                                     </div>
//                                     <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Direct Deal-Making</h3>
//                                     <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Skip the cold outreach. Engage in pre-scheduled, targeted 1-on-1 meetings with investors actively looking for your industry, ensuring high conversion rates for capital raising.</p>
//                                 </div>
//                                 <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                     <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-5 sm:mb-6">
//                                         <Gem className="w-8 h-8 sm:w-10 sm:h-10" />
//                                     </div>
//                                     <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Exclusive Knowledge Transfer</h3>
//                                     <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Gain access to proprietary market reports, investment trends, and strategic playbooks shared exclusively at the summit by top-tier consulting firms and market analysts.</p>
//                                 </div>
//                             </div>
//                         </section>

//                         {/* Features of Ecosystem - FULL WIDTH */}
//                         <section className="bg-[#1B3358] p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white relative overflow-hidden">
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center relative z-10 flex-wrap">
//                                 <Network className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-300 shrink-0" />
//                                 Powered by Digital Book of India
//                             </h2>
//                             <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5 sm:space-y-6">
//                                 <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
//                                     BharatNivesh Summit is proudly backed by the <span className="text-white font-bold">Digital Book of India</span> ecosystem. We are building India's most trusted digital registry for B2B partners, retail businesses, and service providers.
//                                 </p>
//                                 <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
//                                     By joining the summit, you aren't just attending an event; you are plugging into a growing infrastructure designed to ensure that every handshake at the summit translates into measurable, long-term business growth.
//                                 </p>
//                                 <div className="pt-6 sm:pt-8 flex justify-center gap-5 sm:gap-8 flex-wrap">
//                                     <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-sm max-w-xs w-full">
//                                         <Globe className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-300 mx-auto mb-4" />
//                                         <h4 className="text-lg sm:text-xl font-black text-white mb-2">Pan-India Reach</h4>
//                                         <p className="text-sm text-blue-200 font-medium">Connecting businesses and investors across all states seamlessly.</p>
//                                     </div>
//                                     <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-sm max-w-xs w-full">
//                                         <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-blue-300 mx-auto mb-4" />
//                                         <h4 className="text-lg sm:text-xl font-black text-white mb-2">Verified Network</h4>
//                                         <p className="text-sm text-blue-200 font-medium">Ensuring complete transparency and authenticity for every participant.</p>
//                                     </div>
//                                 </div>
//                             </div>
//                         </section>

//                         {/* FAQ - FULL WIDTH */}
//                         <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60 mb-12">
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center flex-wrap">
//                                 <Lightbulb className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                 Frequently Asked Questions
//                             </h2>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-5xl mx-auto">
//                                 <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm">
//                                     <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">When will the exact dates be announced?</h4>
//                                     <p className="text-slate-600 font-medium text-sm sm:text-base">We are finalizing the venue and logistics. The exact dates will be revealed to registered waitlist members first. Please enquire to secure your spot in the queue.</p>
//                                 </div>
//                                 <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm">
//                                     <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">How does the hybrid model work?</h4>
//                                     <p className="text-slate-600 font-medium text-sm sm:text-base">Core networking and keynote sessions will happen in-person in New Delhi, while global investors and remote attendees can participate via our high-fidelity virtual platform.</p>
//                                 </div>
//                                 <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm">
//                                     <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">Is there a fee to attend?</h4>
//                                     <p className="text-slate-600 font-medium text-sm sm:text-base">Yes, the summit will have tiered ticketing (Delegate, VIP, Exhibitor). However, early applicants will receive exclusive early-bird pricing details once tickets go live.</p>
//                                 </div>
//                                 <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm">
//                                     <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">How do I apply for a speaking slot?</h4>
//                                     <p className="text-slate-600 font-medium text-sm sm:text-base">If you are an industry expert or a visionary founder, please use the enquiry form above and mention your interest in speaking in the "Remarks" section.</p>
//                                 </div>
//                             </div>
//                         </section>
//                     </div>
//                 </div>

//                 {/* Enquiry Form Modal */}
//                 <AnimatePresence>
//                     {isFormOpen && (
//                         <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
//                             <motion.div 
//                                 initial={{ opacity: 0 }}
//                                 animate={{ opacity: 1 }}
//                                 exit={{ opacity: 0 }}
//                                 onClick={() => setIsFormOpen(false)}
//                                 className="absolute inset-0 bg-[#1B3358]/60 backdrop-blur-sm"
//                             />
//                             <motion.div 
//                                 initial={{ opacity: 0, scale: 0.95, y: 20 }}
//                                 animate={{ opacity: 1, scale: 1, y: 0 }}
//                                 exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                                 className="relative w-full max-w-3xl bg-white rounded-[1.75rem] sm:rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden max-h-[90vh] flex flex-col border border-slate-100"
//                             >
//                                 <div className="px-5 sm:px-8 py-5 sm:py-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10 gap-3">
//                                     <div className="min-w-0">
//                                         <div className="inline-flex items-center gap-2 text-blue-600 text-[10px] sm:text-xs font-black uppercase tracking-widest mb-2 bg-blue-50 px-3 py-1 rounded-full">
//                                             <Zap className="w-3.5 h-3.5" /> Official Enquiry
//                                         </div>
//                                         <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight uppercase text-[#1B3358]">ENQUIRE <span className="text-blue-600">NOW.</span></h2>
//                                     </div>
//                                     <button onClick={() => setIsFormOpen(false)} className="p-2.5 sm:p-3 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors shrink-0">
//                                         <X className="w-5 h-5 sm:w-6 sm:h-6 text-slate-500" />
//                                     </button>
//                                 </div>

//                                 <div className="p-4 sm:p-8 overflow-y-auto custom-scrollbar bg-slate-50/50">
//                                     {formStatus === 'success' ? (
//                                         <div className="text-center py-12 sm:py-16">
//                                             <div className="w-20 h-20 sm:w-24 sm:h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
//                                                 <svg className="w-10 h-10 sm:w-12 sm:h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
//                                                 </svg>
//                                             </div>
//                                             <h3 className="text-2xl sm:text-3xl font-black text-[#1B3358] mb-4 uppercase italic tracking-tight">Enquiry Received!</h3>
//                                             <p className="text-base sm:text-lg text-slate-600 mb-8 sm:mb-10 max-w-md mx-auto font-medium">Thank you for your interest in BharatNivesh Summit. Our team will review your details and get back to you shortly.</p>
//                                             <button 
//                                                 onClick={() => setIsFormOpen(false)}
//                                                 className="px-8 sm:px-10 py-3.5 sm:py-4 bg-[#1B3358] text-white rounded-2xl font-bold hover:opacity-90 transition-colors shadow-xl"
//                                             >
//                                                 Return to Summit
//                                             </button>
//                                         </div>
//                                     ) : (
//                                         <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8 bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
                                            
//                                             {formStatus === 'error' && (
//                                                 <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium flex items-center gap-3">
//                                                     <X className="w-5 h-5 shrink-0" />
//                                                     {errorMessage}
//                                                 </div>
//                                             )}

//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Full Name <span className="text-red-500">*</span></label>
//                                                 <input required name="fullName" type="text" placeholder="e.g. Rahul Sharma" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>

//                                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
//                                                 <div className="space-y-2">
//                                                     <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Email Address <span className="text-red-500">*</span></label>
//                                                     <input required name="email" type="email" placeholder="Enter your email address" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                                 </div>
//                                                 <div className="space-y-2">
//                                                     <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Phone / Mobile <span className="text-red-500">*</span></label>
//                                                     <input required name="phone" type="tel" placeholder="+91 XXXXX XXXXX" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                                 </div>
//                                             </div>

//                                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
//                                                 <div className="space-y-2">
//                                                     <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Company Name <span className="text-red-500">*</span></label>
//                                                     <input required name="companyName" type="text" placeholder="Your organization name" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                                 </div>
//                                                 <div className="space-y-2">
//                                                     <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Designation <span className="text-red-500">*</span></label>
//                                                     <input required name="designation" type="text" placeholder="e.g. Founder, CEO, Partner" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                                 </div>
//                                             </div>

//                                             <div className="space-y-4 pt-4 border-t border-slate-100">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest block">What are you interested in? <span className="text-red-500">*</span></label>
//                                                 <div className="flex flex-wrap gap-2.5 sm:gap-3">
//                                                     {interests.map(interest => (
//                                                         <label key={interest} className="relative cursor-pointer">
//                                                             <input required type="radio" name="interest" value={interest} className="peer sr-only" />
//                                                             <div className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl border-2 border-slate-100 text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wide peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:text-blue-700 transition-all hover:border-slate-300 bg-white">
//                                                                 {interest}
//                                                             </div>
//                                                         </label>
//                                                     ))}
//                                                 </div>
//                                             </div>

//                                             <div className="space-y-2 pt-4 border-t border-slate-100">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Which industry you belong to? <span className="text-red-500">*</span></label>
//                                                 <select required name="industry" defaultValue="" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white appearance-none cursor-pointer">
//                                                     <option value="" disabled>— Select Industry —</option>
//                                                     {industries.map(ind => (
//                                                         <option key={ind} value={ind}>{ind}</option>
//                                                     ))}
//                                                 </select>
//                                             </div>

//                                             <div className="space-y-2 pt-4 border-t border-slate-100">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Remarks <span className="text-slate-400 font-medium lowercase">(optional)</span></label>
//                                                 <textarea name="remarks" placeholder="Any specific message, requirements, or questions..." rows={4} className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-medium bg-slate-50 focus:bg-white resize-none"></textarea>
//                                             </div>

//                                             <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-4 items-center">
//                                                 <button 
//                                                     type="button" 
//                                                     onClick={() => setIsFormOpen(false)}
//                                                     className="w-full sm:w-auto px-6 py-4 text-slate-500 font-bold hover:text-slate-900 transition-colors order-2 sm:order-1"
//                                                 >
//                                                     Cancel
//                                                 </button>
//                                                 <button 
//                                                     disabled={isSubmitting}
//                                                     type="submit" 
//                                                     className="w-full sm:w-auto bg-[#1B3358] hover:opacity-90 disabled:opacity-50 text-white font-black text-base sm:text-lg px-8 sm:px-10 py-3.5 sm:py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_20px_rgba(27,51,88,0.25)] order-1 sm:order-2"
//                                                 >
//                                                     {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : (
//                                                         <>
//                                                             SUBMIT ENQUIRY
//                                                             <ArrowRight className="w-5 h-5" />
//                                                         </>
//                                                     )}
//                                                 </button>
//                                             </div>
//                                         </form>
//                                     )}
//                                 </div>
//                             </motion.div>
//                         </div>
//                     )}
//                 </AnimatePresence>
//             </div>
//         </div>
//     );
// }


// "use client";

// import React, { useState } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { 
//     ChevronRight, Calendar, MapPin, Users, Building2, Briefcase, Zap, X, 
//     Loader2, ArrowRight, Target, TrendingUp, Network, Lightbulb, ShieldCheck, 
//     Globe, Handshake, Gem, Star, Download, Clock, PhoneCall, Award, BarChart4,
//     Coffee, Presentation, Users2
// } from 'lucide-react';
// import { useRouter, usePathname } from 'next/navigation';
// import { useAuth } from "@/hooks/useAuth";

// export default function SummitClient() {
//     const { isLoggedIn, user, type, loading: authLoading } = useAuth();
//     const [isFormOpen, setIsFormOpen] = useState(false);
//     const [isSubmitting, setIsSubmitting] = useState(false);
//     const [formStatus, setFormStatus] = useState<'idle' | 'success' | 'error'>('idle');
//     const [errorMessage, setErrorMessage] = useState('');
//     const router = useRouter();
//     const pathname = usePathname();

//     const handleOpenForm = () => {
//         if (authLoading) return;
//         if (isLoggedIn) {
//             setIsFormOpen(true);
//         } else {
//             router.push(`/login?redirect=${pathname}`);
//         }
//     };

//     const industries = [
//         'Technology', 'Finance & Banking', 'Real Estate', 'Healthcare', 'Manufacturing', 
//         'Retail & E-commerce', 'Agriculture & AgriTech', 'Education & EdTech', 
//         'Energy & CleanTech', 'Logistics & Supply Chain', 'Media & Entertainment', 
//         'Food & Beverage', 'Travel & Hospitality', 'Automotive', 'Legal & Consulting', 'Other'
//     ];

//     const interests = ['Delegate', 'Exhibitor', 'Sponsorship', 'Media Partner', 'Association Partner', 'Investor'];

//     const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
//         e.preventDefault();
//         if (!isLoggedIn) {
//             router.push(`/login?redirect=${pathname}`);
//             return;
//         }

//         setIsSubmitting(true);
//         setFormStatus('idle');
        
//         const formData = new FormData(e.currentTarget);
//         const rawPayload = Object.fromEntries(formData.entries());
//         const payload = {
//             ...rawPayload,
//             submittedBy: user?._id || user?.id,
//             submittedByModel: type === 'business' ? 'Business' : 'User'
//         };

//         try {
//             const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/event-enquiries`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json' },
//                 body: JSON.stringify(payload)
//             });
//             const data = await res.json();
            
//             if (data.success) {
//                 setFormStatus('success');
//             } else {
//                 setFormStatus('error');
//                 setErrorMessage(data.error || 'Something went wrong');
//             }
//         } catch (err) {
//             setFormStatus('error');
//             setErrorMessage('Network error, please try again later.');
//         } finally {
//             setIsSubmitting(false);
//         }
//     };

//     return (
//         <div className="min-h-screen relative overflow-hidden bg-white text-slate-900 font-sans">
//             {/* Background elements */}
//             <div className="absolute top-0 inset-x-0 h-[400px] sm:h-[500px] bg-gradient-to-b from-blue-50 to-transparent opacity-70 pointer-events-none" />
//             <div className="absolute -top-16 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
//             <div className="absolute top-1/3 -left-32 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />

//             <div className="relative z-10 flex flex-col min-h-screen">
//                 {/* Header / Hero */}
//                 <div className="bg-transparent pt-24 sm:pt-32 pb-20 sm:pb-28 px-4 relative border-b border-blue-100/60">
//                     <div className="max-w-7xl mx-auto relative z-10 text-center">
//                         <motion.div
//                             initial={{ opacity: 0, y: 20 }}
//                             animate={{ opacity: 1, y: 0 }}
//                             className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-blue-50 text-blue-700 font-bold tracking-wide mb-6 sm:mb-8 border border-blue-200 shadow-sm"
//                         >
//                             <Zap className="w-4 h-4 text-blue-600" />
//                             <span className="uppercase text-[11px] sm:text-sm">India's First Hybrid Investment Summit</span>
//                         </motion.div>
                        
//                         <motion.h1 
//                             initial={{ opacity: 0, y: 20 }}
//                             animate={{ opacity: 1, y: 0 }}
//                             transition={{ delay: 0.1 }}
//                             className="text-4xl sm:text-5xl md:text-7xl lg:text-[84px] font-black italic tracking-tight mb-6 sm:mb-8 uppercase text-[#1B3358] drop-shadow-sm leading-[1.05]"
//                         >
//                             BharatNivesh <br className="md:hidden" />
//                             <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
//                                 Summit
//                             </span>
//                         </motion.h1>
                        
//                         <motion.p 
//                             initial={{ opacity: 0 }}
//                             animate={{ opacity: 1 }}
//                             transition={{ delay: 0.2 }}
//                             className="text-base sm:text-lg md:text-xl text-slate-600 max-w-3xl mx-auto mb-10 sm:mb-12 leading-relaxed font-medium px-2"
//                         >
//                             The ultimate convergence of visionary entrepreneurs, verified investors, and industry leaders shaping the future of Indian commerce.
//                         </motion.p>
                        
//                         <motion.div 
//                             initial={{ opacity: 0, scale: 0.9 }}
//                             animate={{ opacity: 1, scale: 1 }}
//                             transition={{ delay: 0.3 }}
//                             className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 sm:gap-6"
//                         >
//                             <div className="flex items-center gap-4 text-slate-700 bg-white/90 backdrop-blur-md px-6 sm:px-8 py-4 rounded-2xl border border-blue-100 shadow-sm">
//                                 <Calendar className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600 shrink-0" />
//                                 <div className="text-left">
//                                     <p className="text-[10px] sm:text-xs text-blue-600 uppercase tracking-widest font-black">When</p>
//                                     <p className="font-bold text-[#1B3358] text-base sm:text-lg">Coming Soon</p>
//                                 </div>
//                             </div>
//                             <div className="flex items-center gap-4 text-slate-700 bg-white/90 backdrop-blur-md px-6 sm:px-8 py-4 rounded-2xl border border-blue-100 shadow-sm">
//                                 <MapPin className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-600 shrink-0" />
//                                 <div className="text-left">
//                                     <p className="text-[10px] sm:text-xs text-cyan-600 uppercase tracking-widest font-black">Where</p>
//                                     <p className="font-bold text-[#1B3358] text-base sm:text-lg">Coming Soon</p>
//                                 </div>
//                             </div>
//                         </motion.div>
//                     </div>
//                 </div>

//                 {/* Main Content Sections */}
//                 <div className="max-w-7xl mx-auto px-4 py-14 sm:py-20 relative z-20 -mt-10 sm:-mt-16">
//                     <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 mb-12">
                        
//                         {/* LEFT COLUMN - ABOUT & THEMES */}
//                         <div className="lg:col-span-2 space-y-8 sm:space-y-12">
//                             <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-blue-100">
//                                 <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-6 sm:mb-8 flex items-center gap-3 sm:gap-4 uppercase italic">
//                                     <Building2 className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                     About The Summit
//                                 </h2>
//                                 <div className="space-y-5 sm:space-y-6 text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
//                                     <p>
//                                         BharatNivesh Summit is uniquely designed to bridge the gap between high-growth Indian enterprises and verified global/domestic investors. As India transitions into the world's third-largest economy, capitalizing on investment opportunities requires the right platform, immense trust, and cutting-edge technological infrastructure.
//                                     </p>
//                                     <p>
//                                         Our revolutionary hybrid model ensures that geographical barriers do not limit business potential. Whether you are an innovative startup looking for seed funding, an established SME seeking expansion capital, or an investor searching for vetted portfolios, this summit provides an unparalleled ecosystem for high-stakes deal-making.
//                                     </p>
//                                     <p>
//                                         Experience an immersive summit of intense networking, insightful keynote sessions from industry titans, sector-specific investment panels, and direct one-on-one matchmaking sessions powered by Digital Book of India's proprietary matching algorithms.
//                                     </p>
//                                     <p>
//                                         Beyond traditional networking, BharatNivesh introduces a data-driven approach to investment. Every participating business undergoes a rigorous verification process, ensuring that investors are presented with high-fidelity, actionable opportunities. We are building the infrastructure for the next decade of Indian entrepreneurial success.
//                                     </p>
//                                 </div>
//                             </section>

//                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
//                                 <div className="bg-gradient-to-br from-[#1B3358] to-blue-800 p-6 sm:p-8 rounded-[2rem] text-white shadow-xl shadow-blue-900/10 transform hover:-translate-y-1 transition-transform duration-300">
//                                     <Users className="w-10 h-10 sm:w-12 sm:h-12 text-blue-300 mb-5 sm:mb-6" />
//                                     <h3 className="text-xl sm:text-2xl font-black mb-3">Curated Networking</h3>
//                                     <p className="text-blue-100 font-medium text-sm uppercase tracking-wide">Elite Delegate Pool</p>
//                                     <p className="text-blue-200 mt-4 text-sm leading-relaxed">Engage with a highly vetted group of founders, visionary CEOs, and key decision-makers across multiple rapidly growing industries.</p>
//                                 </div>
//                                 <div className="bg-gradient-to-br from-[#1B3358] to-[#0f2340] p-6 sm:p-8 rounded-[2rem] text-white shadow-xl shadow-slate-900/10 transform hover:-translate-y-1 transition-transform duration-300">
//                                     <Briefcase className="w-10 h-10 sm:w-12 sm:h-12 text-cyan-300 mb-5 sm:mb-6" />
//                                     <h3 className="text-xl sm:text-2xl font-black mb-3 text-cyan-300">Capital Access</h3>
//                                     <p className="text-slate-300 font-medium text-sm uppercase tracking-wide">Verified Investment Firms</p>
//                                     <p className="text-slate-300 mt-4 text-sm leading-relaxed">Direct access to top-tier Angels, Venture Capitalists, and Private Equity firms actively seeking to deploy capital into the Indian market.</p>
//                                 </div>
//                             </div>

//                             <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-blue-100">
//                                 <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic">
//                                     <Target className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                     Key Summit Themes
//                                 </h2>
//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
//                                     <div className="flex gap-4">
//                                         <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                             <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                         </div>
//                                         <div>
//                                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Sustainable Growth</h4>
//                                             <p className="text-slate-600 text-sm sm:text-base">Strategies for building resilient business models that withstand global economic shifts and scale sustainably over decades.</p>
//                                         </div>
//                                     </div>
//                                     <div className="flex gap-4">
//                                         <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                             <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                         </div>
//                                         <div>
//                                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Tech Innovation</h4>
//                                             <p className="text-slate-600 text-sm sm:text-base">Harnessing AI, blockchain, and deep tech to disrupt traditional markets and create entirely new value chains.</p>
//                                         </div>
//                                     </div>
//                                     <div className="flex gap-4">
//                                         <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                             <Network className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                         </div>
//                                         <div>
//                                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Cross-Border Capital</h4>
//                                             <p className="text-slate-600 text-sm sm:text-base">Navigating foreign direct investments (FDI) and unlocking international funding for Indian enterprises.</p>
//                                         </div>
//                                     </div>
//                                     <div className="flex gap-4">
//                                         <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
//                                             <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
//                                         </div>
//                                         <div>
//                                             <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Regulatory Compliance</h4>
//                                             <p className="text-slate-600 text-sm sm:text-base">Expert insights into India's evolving financial regulations, corporate governance, tax incentives, and compliance frameworks.</p>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </section>

//                             <section className="bg-[#1B3358] p-6 sm:p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-white/10 text-white relative overflow-hidden">
//                                 <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
//                                 <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic relative z-10">
//                                     <Users2 className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-300 shrink-0" />
//                                     Who Should Attend?
//                                 </h2>
//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 relative z-10">
//                                     <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                         <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Visionary Founders</h4>
//                                         <p className="text-blue-100 text-sm leading-relaxed">Startups and SMEs looking for their next round of funding. Gain access to a concentrated pool of capital and strategic mentorship.</p>
//                                     </div>
//                                     <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                         <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Institutional Investors</h4>
//                                         <p className="text-blue-100 text-sm leading-relaxed">VCs, PEs, and Angel Syndicates seeking to discover high-potential, pre-vetted businesses before they hit the mainstream market.</p>
//                                     </div>
//                                     <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                         <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Corporate Leaders</h4>
//                                         <p className="text-blue-100 text-sm leading-relaxed">CXOs and Directors exploring M&A opportunities, strategic partnerships, and corporate innovation synergies.</p>
//                                     </div>
//                                     <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
//                                         <h4 className="text-lg sm:text-xl font-bold text-cyan-300 mb-3">Policy Makers</h4>
//                                         <p className="text-blue-100 text-sm leading-relaxed">Government officials and regulatory bodies shaping the economic landscape and supporting entrepreneurial growth.</p>
//                                     </div>
//                                 </div>
//                             </section>
//                         </div>

//                         {/* RIGHT COLUMN - SIDEBAR */}
//                         <div className="lg:col-span-1 space-y-6 sm:space-y-8">
//                             <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2.5rem] border border-blue-100 shadow-xl">
//                                 <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-50 rounded-full flex items-center justify-center mb-5 sm:mb-6">
//                                     <Zap className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" />
//                                 </div>
//                                 <h3 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-[#1B3358] mb-4">Secure Your Spot</h3>
//                                 <p className="text-slate-600 mb-6 sm:mb-8 font-medium leading-relaxed text-sm sm:text-base">
//                                     Early registrations are now open. Due to high demand, passes are allocated on a screening basis. Express your interest today.
//                                 </p>
                                
//                                 <button 
//                                     onClick={handleOpenForm}
//                                     className="w-full bg-[#1B3358] hover:opacity-90 text-white font-black text-lg sm:text-xl py-4 sm:py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_30px_rgba(27,51,88,0.3)] hover:-translate-y-1"
//                                 >
//                                     ENQUIRE NOW
//                                     <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
//                                 </button>

//                                 <div className="mt-6 sm:mt-8">
//                                     <button disabled className="w-full bg-slate-100 text-slate-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed">
//                                         <Download className="w-5 h-5" />
//                                         Brochure (Coming Soon)
//                                     </button>
//                                 </div>
//                             </div>

//                             <div className="bg-[#1B3358] p-6 sm:p-8 rounded-[2.5rem] shadow-xl border border-white/10 text-white">
//                                 <h4 className="text-lg sm:text-xl font-bold mb-5 sm:mb-6 flex items-center gap-2 text-blue-300">
//                                     <ShieldCheck className="w-5 h-5" />
//                                     Summit Highlights
//                                 </h4>
//                                 <ul className="space-y-4">
//                                     <li className="flex items-start gap-3">
//                                         <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                             <span className="text-xs font-bold">1</span>
//                                         </div>
//                                         <p className="text-sm text-blue-100 font-medium">Exclusive masterclasses and deep-dive panel discussions.</p>
//                                     </li>
//                                     <li className="flex items-start gap-3">
//                                         <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                             <span className="text-xs font-bold">2</span>
//                                         </div>
//                                         <p className="text-sm text-blue-100 font-medium">Access to the exclusive Investor Connect App.</p>
//                                     </li>
//                                     <li className="flex items-start gap-3">
//                                         <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
//                                             <span className="text-xs font-bold">3</span>
//                                         </div>
//                                         <p className="text-sm text-blue-100 font-medium">VIP networking dinners with industry titans.</p>
//                                     </li>
//                                 </ul>
//                             </div>

//                             <div className="bg-gradient-to-br from-[#1B3358] to-blue-700 p-6 sm:p-8 rounded-[2.5rem] shadow-xl text-white">
//                                 <h4 className="text-lg sm:text-xl font-bold mb-4">Become a Sponsor</h4>
//                                 <p className="text-sm text-blue-100 mb-6 leading-relaxed">
//                                     Position your brand at the forefront of India's economic revolution.
//                                 </p>
//                                 <button disabled className="px-6 py-3 bg-white/20 text-white rounded-xl font-bold text-sm w-full cursor-not-allowed border border-white/30">
//                                     Sponsorship Deck (Coming Soon)
//                                 </button>
//                             </div>

//                             <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2.5rem] shadow-xl border border-blue-100">
//                                 <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4 flex items-center gap-2">
//                                     <MapPin className="w-5 h-5 text-red-500" />
//                                     Venue & Travel
//                                 </h4>
//                                 <p className="text-sm text-slate-600 mb-4">Complete details regarding the physical venue, partner hotels, and travel logistics will be announced soon.</p>
//                                 <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                     Coming Soon
//                                 </div>
//                             </div>

//                             <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2.5rem] shadow-xl border border-blue-100">
//                                 <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4 flex items-center gap-2">
//                                     <Handshake className="w-5 h-5 text-emerald-500" />
//                                     Official Partners
//                                 </h4>
//                                 <p className="text-sm text-slate-600 mb-4">Media, Association, and Knowledge partners are currently being onboarded.</p>
//                                 <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                     Announcements Coming Soon
//                                 </div>
//                             </div>

//                             <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2.5rem] shadow-xl border border-blue-100">
//                                 <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4">Have Questions?</h4>
//                                 <p className="text-sm text-slate-600 mb-4">Our dedicated summit concierge team is currently being set up. Contact details will be updated here shortly.</p>
//                                 <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
//                                     Support Desk Coming Soon
//                                 </div>
//                             </div>
//                         </div>
//                     </div>

//                     {/* FULL WIDTH SECTIONS BELOW THE GRID */}
//                     <div className="space-y-8 sm:space-y-12">
//                         <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-blue-100">
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-12 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center flex-wrap">
//                                 <Star className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                 Why Should You Join
//                             </h2>
//                             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
//                                 <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-white shadow-sm hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                     <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-5 sm:mb-6">
//                                         <Globe className="w-8 h-8 sm:w-10 sm:h-10" />
//                                     </div>
//                                     <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Unmatched Global Visibility</h3>
//                                     <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Showcase your business to a worldwide audience through our hybrid platform, expanding your reach beyond physical borders. A vast global audience will be represented virtually.</p>
//                                 </div>
//                                 <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-white shadow-sm hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                     <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-5 sm:mb-6">
//                                         <Handshake className="w-8 h-8 sm:w-10 sm:h-10" />
//                                     </div>
//                                     <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Direct Deal-Making</h3>
//                                     <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Skip the cold outreach. Engage in pre-scheduled, targeted 1-on-1 meetings with investors actively looking for your industry, ensuring high conversion rates for capital raising.</p>
//                                 </div>
//                                 <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-white shadow-sm hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
//                                     <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-5 sm:mb-6">
//                                         <Gem className="w-8 h-8 sm:w-10 sm:h-10" />
//                                     </div>
//                                     <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Exclusive Knowledge Transfer</h3>
//                                     <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Gain access to proprietary market reports, investment trends, and strategic playbooks shared exclusively at the summit by top-tier consulting firms and market analysts.</p>
//                                 </div>
//                             </div>
//                         </section>

//                         <section className="bg-[#1B3358] p-6 sm:p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-white/10 text-white relative overflow-hidden">
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center relative z-10 flex-wrap">
//                                 <Network className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-300 shrink-0" />
//                                 Powered by Digital Book of India
//                             </h2>
//                             <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5 sm:space-y-6">
//                                 <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
//                                     BharatNivesh Summit is proudly backed by the <span className="text-white font-bold">Digital Book of India</span> ecosystem. We are building India's most trusted digital registry for B2B partners, retail businesses, and service providers.
//                                 </p>
//                                 <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
//                                     By joining the summit, you aren't just attending an event; you are plugging into a growing infrastructure designed to ensure that every handshake at the summit translates into measurable, long-term business growth.
//                                 </p>
//                                 <div className="pt-6 sm:pt-8 flex justify-center gap-5 sm:gap-8 flex-wrap">
//                                     <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-sm max-w-xs w-full">
//                                         <Globe className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-300 mx-auto mb-4" />
//                                         <h4 className="text-lg sm:text-xl font-black text-white mb-2">Pan-India Reach</h4>
//                                         <p className="text-sm text-blue-200 font-medium">Connecting businesses and investors across all states seamlessly.</p>
//                                     </div>
//                                     <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-sm max-w-xs w-full">
//                                         <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-blue-300 mx-auto mb-4" />
//                                         <h4 className="text-lg sm:text-xl font-black text-white mb-2">Verified Network</h4>
//                                         <p className="text-sm text-blue-200 font-medium">Ensuring complete transparency and authenticity for every participant.</p>
//                                     </div>
//                                 </div>
//                             </div>
//                         </section>

//                         <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2.5rem] shadow-xl border border-blue-100 mb-12">
//                             <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center flex-wrap">
//                                 <Lightbulb className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
//                                 Frequently Asked Questions
//                             </h2>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-5xl mx-auto">
//                                 <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm">
//                                     <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">When will the exact dates be announced?</h4>
//                                     <p className="text-slate-600 font-medium text-sm sm:text-base">We are finalizing the venue and logistics. The exact dates will be revealed to registered waitlist members first. Please enquire to secure your spot in the queue.</p>
//                                 </div>
//                                 <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm">
//                                     <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">How does the hybrid model work?</h4>
//                                     <p className="text-slate-600 font-medium text-sm sm:text-base">Core networking and keynote sessions will happen in-person in New Delhi, while global investors and remote attendees can participate via our high-fidelity virtual platform.</p>
//                                 </div>
//                                 <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm">
//                                     <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">Is there a fee to attend?</h4>
//                                     <p className="text-slate-600 font-medium text-sm sm:text-base">Yes, the summit will have tiered ticketing (Delegate, VIP, Exhibitor). However, early applicants will receive exclusive early-bird pricing details once tickets go live.</p>
//                                 </div>
//                                 <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-sm">
//                                     <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">How do I apply for a speaking slot?</h4>
//                                     <p className="text-slate-600 font-medium text-sm sm:text-base">If you are an industry expert or a visionary founder, please use the enquiry form above and mention your interest in speaking in the "Remarks" section.</p>
//                                 </div>
//                             </div>
//                         </section>
//                     </div>
//                 </div>

//                 {/* Enquiry Form Modal */}
//                 <AnimatePresence>
//                     {isFormOpen && (
//                         <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
//                             <motion.div 
//                                 initial={{ opacity: 0 }}
//                                 animate={{ opacity: 1 }}
//                                 exit={{ opacity: 0 }}
//                                 onClick={() => setIsFormOpen(false)}
//                                 className="absolute inset-0 bg-[#1B3358]/60 backdrop-blur-sm"
//                             />
//                             <motion.div 
//                                 initial={{ opacity: 0, scale: 0.95, y: 20 }}
//                                 animate={{ opacity: 1, scale: 1, y: 0 }}
//                                 exit={{ opacity: 0, scale: 0.95, y: 20 }}
//                                 className="relative w-full max-w-3xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-blue-100"
//                             >
//                                 <div className="px-5 sm:px-8 py-5 sm:py-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10 gap-3">
//                                     <div className="min-w-0">
//                                         <div className="inline-flex items-center gap-2 text-blue-600 text-[10px] sm:text-xs font-black uppercase tracking-widest mb-2 bg-blue-50 px-3 py-1 rounded-full">
//                                             <Zap className="w-3.5 h-3.5" /> Official Enquiry
//                                         </div>
//                                         <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight uppercase text-[#1B3358]">ENQUIRE <span className="text-blue-600">NOW.</span></h2>
//                                     </div>
//                                     <button onClick={() => setIsFormOpen(false)} className="p-2.5 sm:p-3 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors shrink-0">
//                                         <X className="w-5 h-5 sm:w-6 sm:h-6 text-slate-500" />
//                                     </button>
//                                 </div>

//                                 <div className="p-4 sm:p-8 overflow-y-auto custom-scrollbar bg-slate-50/50">
//                                     {formStatus === 'success' ? (
//                                         <div className="text-center py-12 sm:py-16">
//                                             <div className="w-20 h-20 sm:w-24 sm:h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
//                                                 <svg className="w-10 h-10 sm:w-12 sm:h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                                                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
//                                                 </svg>
//                                             </div>
//                                             <h3 className="text-2xl sm:text-3xl font-black text-[#1B3358] mb-4 uppercase italic tracking-tight">Enquiry Received!</h3>
//                                             <p className="text-base sm:text-lg text-slate-600 mb-8 sm:mb-10 max-w-md mx-auto font-medium">Thank you for your interest in BharatNivesh Summit. Our team will review your details and get back to you shortly.</p>
//                                             <button 
//                                                 onClick={() => setIsFormOpen(false)}
//                                                 className="px-8 sm:px-10 py-3.5 sm:py-4 bg-[#1B3358] text-white rounded-2xl font-bold hover:opacity-90 transition-colors shadow-xl"
//                                             >
//                                                 Return to Summit
//                                             </button>
//                                         </div>
//                                     ) : (
//                                         <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8 bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
//                                             {formStatus === 'error' && (
//                                                 <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium flex items-center gap-3">
//                                                     <X className="w-5 h-5 shrink-0" />
//                                                     {errorMessage}
//                                                 </div>
//                                             )}

//                                             <div className="space-y-2">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Full Name <span className="text-red-500">*</span></label>
//                                                 <input required name="fullName" type="text" placeholder="e.g. Rahul Sharma" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                             </div>

//                                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
//                                                 <div className="space-y-2">
//                                                     <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Email Address <span className="text-red-500">*</span></label>
//                                                     <input required name="email" type="email" placeholder="Enter your email address" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                                 </div>
//                                                 <div className="space-y-2">
//                                                     <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Phone / Mobile <span className="text-red-500">*</span></label>
//                                                     <input required name="phone" type="tel" placeholder="+91 XXXXX XXXXX" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                                 </div>
//                                             </div>

//                                             <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
//                                                 <div className="space-y-2">
//                                                     <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Company Name <span className="text-red-500">*</span></label>
//                                                     <input required name="companyName" type="text" placeholder="Your organization name" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                                 </div>
//                                                 <div className="space-y-2">
//                                                     <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Designation <span className="text-red-500">*</span></label>
//                                                     <input required name="designation" type="text" placeholder="e.g. Founder, CEO, Partner" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
//                                                 </div>
//                                             </div>

//                                             <div className="space-y-4 pt-4 border-t border-slate-100">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest block">What are you interested in? <span className="text-red-500">*</span></label>
//                                                 <div className="flex flex-wrap gap-2.5 sm:gap-3">
//                                                     {interests.map(interest => (
//                                                         <label key={interest} className="relative cursor-pointer">
//                                                             <input required type="radio" name="interest" value={interest} className="peer sr-only" />
//                                                             <div className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl border-2 border-slate-100 text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wide peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:text-blue-700 transition-all hover:border-slate-300 bg-white">
//                                                                 {interest}
//                                                             </div>
//                                                         </label>
//                                                     ))}
//                                                 </div>
//                                             </div>

//                                             <div className="space-y-2 pt-4 border-t border-slate-100">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Which industry you belong to? <span className="text-red-500">*</span></label>
//                                                 <select required name="industry" defaultValue="" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white appearance-none cursor-pointer">
//                                                     <option value="" disabled>— Select Industry —</option>
//                                                     {industries.map(ind => (
//                                                         <option key={ind} value={ind}>{ind}</option>
//                                                     ))}
//                                                 </select>
//                                             </div>

//                                             <div className="space-y-2 pt-4 border-t border-slate-100">
//                                                 <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Remarks <span className="text-slate-400 font-medium lowercase">(optional)</span></label>
//                                                 <textarea name="remarks" placeholder="Any specific message, requirements, or questions..." rows={4} className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-medium bg-slate-50 focus:bg-white resize-none"></textarea>
//                                             </div>

//                                             <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-4 items-center">
//                                                 <button 
//                                                     type="button" 
//                                                     onClick={() => setIsFormOpen(false)}
//                                                     className="w-full sm:w-auto px-6 py-4 text-slate-500 font-bold hover:text-slate-900 transition-colors order-2 sm:order-1"
//                                                 >
//                                                     Cancel
//                                                 </button>
//                                                 <button 
//                                                     disabled={isSubmitting}
//                                                     type="submit" 
//                                                     className="w-full sm:w-auto bg-[#1B3358] hover:opacity-90 disabled:opacity-50 text-white font-black text-base sm:text-lg px-8 sm:px-10 py-3.5 sm:py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_20px_rgba(27,51,88,0.25)] order-1 sm:order-2"
//                                                 >
//                                                     {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : (
//                                                         <>
//                                                             SUBMIT ENQUIRY
//                                                             <ArrowRight className="w-5 h-5" />
//                                                         </>
//                                                     )}
//                                                 </button>
//                                             </div>
//                                         </form>
//                                     )}
//                                 </div>
//                             </motion.div>
//                         </div>
//                     )}
//                 </AnimatePresence>
//             </div>
//         </div>
//     );
// }



"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ChevronRight, Calendar, MapPin, Users, Building2, Briefcase, Zap, X, 
    Loader2, ArrowRight, Target, TrendingUp, Network, Lightbulb, ShieldCheck, 
    Globe, Handshake, Gem, Star, Download, Clock, PhoneCall, Award, BarChart4,
    Coffee, Presentation, Users2
} from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from "@/hooks/useAuth";

export default function SummitClient() {
    const { isLoggedIn, user, type, loading: authLoading } = useAuth();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formStatus, setFormStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const router = useRouter();
    const pathname = usePathname();

    const handleOpenForm = () => {
        if (authLoading) return;
        if (isLoggedIn) {
            setIsFormOpen(true);
        } else {
            router.push(`/login?redirect=${pathname}`);
        }
    };

    const industries = [
        'Technology', 'Finance & Banking', 'Real Estate', 'Healthcare', 'Manufacturing', 
        'Retail & E-commerce', 'Agriculture & AgriTech', 'Education & EdTech', 
        'Energy & CleanTech', 'Logistics & Supply Chain', 'Media & Entertainment', 
        'Food & Beverage', 'Travel & Hospitality', 'Automotive', 'Legal & Consulting', 'Other'
    ];

    const interests = ['Delegate', 'Exhibitor', 'Sponsorship', 'Media Partner', 'Association Partner', 'Investor'];

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!isLoggedIn) {
            router.push(`/login?redirect=${pathname}`);
            return;
        }

        setIsSubmitting(true);
        setFormStatus('idle');
        
        const formData = new FormData(e.currentTarget);
        const rawPayload = Object.fromEntries(formData.entries());
        const payload = {
            ...rawPayload,
            submittedBy: user?._id || user?.id,
            submittedByModel: type === 'business' ? 'Business' : 'User'
        };

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/event-enquiries`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            
            if (data.success) {
                setFormStatus('success');
            } else {
                setFormStatus('error');
                setErrorMessage(data.error || 'Something went wrong');
            }
        } catch (err) {
            setFormStatus('error');
            setErrorMessage('Network error, please try again later.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen relative overflow-hidden bg-white text-slate-900">
            {/* Background elements */}
            <div className="absolute top-0 inset-x-0 h-[400px] sm:h-[500px] bg-gradient-to-b from-blue-50 to-transparent opacity-70 pointer-events-none" />
            <div className="absolute -top-16 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />
            <div className="absolute top-1/3 -left-32 w-72 h-72 sm:w-96 sm:h-96 bg-blue-50 rounded-full pointer-events-none" />

            <div className="relative z-10 flex flex-col min-h-screen">
                {/* Header / Hero */}
                <div className="bg-transparent pt-24 sm:pt-32 pb-20 sm:pb-28 px-4 relative border-b border-slate-200/60">
                    <div className="max-w-7xl mx-auto relative z-10 text-center">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-blue-50 text-blue-700 font-bold tracking-wide mb-6 sm:mb-8 border border-blue-200 shadow-sm"
                        >
                            <Zap className="w-4 h-4 text-blue-600" />
                            <span className="uppercase text-[11px] sm:text-sm">India's First Hybrid Investment Summit</span>
                        </motion.div>
                        
                        <motion.h1 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-4xl sm:text-5xl md:text-7xl lg:text-[84px] font-black italic tracking-tight mb-6 sm:mb-8 uppercase text-[#1B3358] drop-shadow-sm leading-[1.05]"
                        >
                            BharatNivesh <br className="md:hidden" />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
                                Summit
                            </span>
                        </motion.h1>
                        
                        <motion.p 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-base sm:text-lg md:text-2xl text-blue-500 max-w-4xl mx-auto mb-10 sm:mb-12 leading-relaxed font-medium px-2"
                        >
                            The ultimate convergence of visionary entrepreneurs, verified investors, and industry leaders shaping the future of Indian commerce.
                        </motion.p>
                        
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 }}
                            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 sm:gap-6"
                        >
                            <div className="flex items-center gap-4 text-slate-700 bg-white/80 backdrop-blur-md px-6 sm:px-8 py-4 rounded-2xl border border-slate-200 shadow-sm">
                                <Calendar className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600 shrink-0" />
                                <div className="text-left">
                                    <p className="text-[10px] sm:text-xs text-blue-600 uppercase tracking-widest font-black">When</p>
                                    <p className="font-bold text-[#1B3358] text-base sm:text-lg">Coming Soon</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-slate-700 bg-white/80 backdrop-blur-md px-6 sm:px-8 py-4 rounded-2xl border border-slate-200 shadow-sm">
                                <MapPin className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-600 shrink-0" />
                                <div className="text-left">
                                    <p className="text-[10px] sm:text-xs text-cyan-600 uppercase tracking-widest font-black">Where</p>
                                    <p className="font-bold text-[#1B3358] text-base sm:text-lg">Coming Soon</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Main Content Sections */}
                <div className="max-w-7xl mx-auto px-4 py-14 sm:py-20 relative z-20 -mt-10 sm:-mt-16">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 mb-12">
                        
                        {/* LEFT COLUMN - ABOUT & THEMES */}
                        <div className="lg:col-span-2 space-y-8 sm:space-y-12">
                            <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
                                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-6 sm:mb-8 flex items-center gap-3 sm:gap-4 uppercase italic">
                                    <Building2 className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
                                    About The Summit
                                </h2>
                                <div className="space-y-5 sm:space-y-6 text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
                                    <p>
                                        BharatNivesh Summit is uniquely designed to bridge the gap between high-growth Indian enterprises and verified global/domestic investors. As India transitions into the world's third-largest economy, capitalizing on investment opportunities requires the right platform, immense trust, and cutting-edge technological infrastructure.
                                    </p>
                                    <p>
                                        Our revolutionary hybrid model ensures that geographical barriers do not limit business potential. Whether you are an innovative startup looking for seed funding, an established SME seeking expansion capital, or an investor searching for vetted portfolios, this summit provides an unparalleled ecosystem for high-stakes deal-making.
                                    </p>
                                    <p>
                                        Experience an immersive summit of intense networking, insightful keynote sessions from industry titans, sector-specific investment panels, and direct one-on-one matchmaking sessions powered by Digital Book of India's proprietary matching algorithms.
                                    </p>
                                    <p>
                                        Beyond traditional networking, BharatNivesh introduces a data-driven approach to investment. Every participating business undergoes a rigorous verification process, ensuring that investors are presented with high-fidelity, actionable opportunities. We are building the infrastructure for the next decade of Indian entrepreneurial success.
                                    </p>
                                </div>
                            </section>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                                <div className="bg-gradient-to-br from-[#1B3358] to-blue-800 p-6 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] text-white shadow-2xl shadow-blue-900/20 transform hover:-translate-y-2 transition-transform duration-300">
                                    <Users className="w-10 h-10 sm:w-12 sm:h-12 text-blue-300 mb-5 sm:mb-6" />
                                    <h3 className="text-xl sm:text-2xl font-black mb-3">Curated Networking</h3>
                                    <p className="text-blue-100 font-medium text-sm uppercase tracking-wide">Elite Delegate Pool</p>
                                    <p className="text-blue-200 mt-4 text-sm leading-relaxed">Engage with a highly vetted group of founders, visionary CEOs, and key decision-makers across multiple rapidly growing industries.</p>
                                </div>
                                <div className="bg-gradient-to-br from-[#1B3358] to-[#0f2340] p-6 sm:p-8 rounded-[1.75rem] sm:rounded-[2rem] text-white shadow-2xl shadow-slate-900/20 transform hover:-translate-y-2 transition-transform duration-300">
                                    <Briefcase className="w-10 h-10 sm:w-12 sm:h-12 text-cyan-300 mb-5 sm:mb-6" />
                                    <h3 className="text-xl sm:text-2xl font-black mb-3 text-cyan-300">Capital Access</h3>
                                    <p className="text-slate-300 font-medium text-sm uppercase tracking-wide">Verified Investment Firms</p>
                                    <p className="text-slate-300 mt-4 text-sm leading-relaxed">Direct access to top-tier Angels, Venture Capitalists, and Private Equity firms actively seeking to deploy capital into the Indian market.</p>
                                </div>
                            </div>

                            <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
                                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic">
                                    <Target className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
                                    Key Summit Themes
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                                    <div className="flex gap-4">
                                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
                                            <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Sustainable Growth</h4>
                                            <p className="text-slate-600 text-sm sm:text-base">Strategies for building resilient business models that withstand global economic shifts and scale sustainably over decades.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
                                            <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Tech Innovation</h4>
                                            <p className="text-slate-600 text-sm sm:text-base">Harnessing AI, blockchain, and deep tech to disrupt traditional markets and create entirely new value chains.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
                                            <Network className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Cross-Border Capital</h4>
                                            <p className="text-slate-600 text-sm sm:text-base">Navigating foreign direct investments (FDI) and unlocking international funding for Indian enterprises.</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
                                            <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-2">Regulatory Compliance</h4>
                                            <p className="text-slate-600 text-sm sm:text-base">Expert insights into India's evolving financial regulations, corporate governance, tax incentives, and compliance frameworks.</p>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <section className="bg-[#1B3358] p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl" />
                                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic relative z-10">
                                    <Users2 className="w-8 h-8 sm:w-10 sm:h-10 text-primary shrink-0" />
                                    Who Should Attend?
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 relative z-10">
                                    <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
                                        <h4 className="text-lg sm:text-xl font-bold text-primary mb-3">Visionary Founders</h4>
                                        <p className="text-blue-100 text-sm leading-relaxed">Startups and SMEs looking for their next round of funding. Gain access to a concentrated pool of capital and strategic mentorship.</p>
                                    </div>
                                    <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
                                        <h4 className="text-lg sm:text-xl font-bold text-primary mb-3">Institutional Investors</h4>
                                        <p className="text-blue-100 text-sm leading-relaxed">VCs, PEs, and Angel Syndicates seeking to discover high-potential, pre-vetted businesses before they hit the mainstream market.</p>
                                    </div>
                                    <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
                                        <h4 className="text-lg sm:text-xl font-bold text-primary mb-3">Corporate Leaders</h4>
                                        <p className="text-blue-100 text-sm leading-relaxed">CXOs and Directors exploring M&A opportunities, strategic partnerships, and corporate innovation synergies.</p>
                                    </div>
                                    <div className="bg-white/5 p-5 sm:p-6 rounded-2xl border border-white/10 backdrop-blur-sm">
                                        <h4 className="text-lg sm:text-xl font-bold text-primary mb-3">Policy Makers</h4>
                                        <p className="text-blue-100 text-sm leading-relaxed">Government officials and regulatory bodies shaping the economic landscape and supporting entrepreneurial growth.</p>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* RIGHT COLUMN - SIDEBAR */}
                        <div className="lg:col-span-1 space-y-6 sm:space-y-8">
                            <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-slate-200 shadow-xl">
                                <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-50 rounded-full flex items-center justify-center mb-5 sm:mb-6">
                                    <Zap className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" />
                                </div>
                                <h3 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight text-[#1B3358] mb-4">Secure Your Spot</h3>
                                <p className="text-slate-600 mb-6 sm:mb-8 font-medium leading-relaxed text-sm sm:text-base">
                                    Early registrations are now open. Due to high demand, passes are allocated on a screening basis. Express your interest today.
                                </p>
                                
                                <button 
                                    onClick={handleOpenForm}
                                    className="w-full bg-[#1B3358] hover:opacity-90 text-white font-black text-lg sm:text-xl py-4 sm:py-5 rounded-2xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_30px_rgba(27,51,88,0.3)] hover:-translate-y-1"
                                >
                                    ENQUIRE NOW
                                    <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
                                </button>

                                <div className="mt-6 sm:mt-8">
                                    <button disabled className="w-full bg-slate-100 text-slate-400 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 cursor-not-allowed">
                                        <Download className="w-5 h-5" />
                                        Brochure (Coming Soon)
                                    </button>
                                </div>
                            </div>

                            <div className="bg-[#1B3358] p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white">
                                <h4 className="text-lg sm:text-xl font-bold mb-5 sm:mb-6 flex items-center gap-2 text-blue-300">
                                    <ShieldCheck className="w-5 h-5" />
                                    Summit Highlights
                                </h4>
                                <ul className="space-y-4">
                                    <li className="flex items-start gap-3">
                                        <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                                            <span className="text-xs font-bold">1</span>
                                        </div>
                                        <p className="text-sm text-blue-100 font-medium">Exclusive masterclasses and deep-dive panel discussions.</p>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                                            <span className="text-xs font-bold">2</span>
                                        </div>
                                        <p className="text-sm text-blue-100 font-medium">Access to the exclusive Investor Connect App.</p>
                                    </li>
                                    <li className="flex items-start gap-3">
                                        <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
                                            <span className="text-xs font-bold">3</span>
                                        </div>
                                        <p className="text-sm text-blue-100 font-medium">VIP networking dinners with industry titans.</p>
                                    </li>
                                </ul>
                            </div>

                            <div className="bg-gradient-to-br from-[#1B3358] to-blue-700 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl text-white">
                                <h4 className="text-lg sm:text-xl font-bold mb-4">Become a Sponsor</h4>
                                <p className="text-sm text-blue-100 mb-6 leading-relaxed">
                                    Position your brand at the forefront of India's economic revolution.
                                </p>
                                <button disabled className="px-6 py-3 bg-white/20 text-white rounded-xl font-bold text-sm w-full cursor-not-allowed border border-white/30">
                                    Sponsorship Deck (Coming Soon)
                                </button>
                            </div>

                            <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
                                <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4 flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-red-500" />
                                    Venue & Travel
                                </h4>
                                <p className="text-sm text-slate-600 mb-4">Complete details regarding the physical venue, partner hotels, and travel logistics will be announced soon.</p>
                                <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
                                    Coming Soon
                                </div>
                            </div>

                            <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
                                <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4 flex items-center gap-2">
                                    <Handshake className="w-5 h-5 text-emerald-500" />
                                    Official Partners
                                </h4>
                                <p className="text-sm text-slate-600 mb-4">Media, Association, and Knowledge partners are currently being onboarded.</p>
                                <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
                                    Announcements Coming Soon
                                </div>
                            </div>

                            <div className="bg-white/90 backdrop-blur-md p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
                                <h4 className="text-lg sm:text-xl font-bold text-[#1B3358] mb-4">Have Questions?</h4>
                                <p className="text-sm text-slate-600 mb-4">Our dedicated summit concierge team is currently being set up. Contact details will be updated here shortly.</p>
                                <div className="inline-block px-4 py-2 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold uppercase tracking-wider">
                                    Support Desk Coming Soon
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* FULL WIDTH SECTIONS BELOW THE GRID */}
                    <div className="space-y-8 sm:space-y-12">
                        <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60">
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-12 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center flex-wrap">
                                <Star className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
                                Why Should You Join
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                                <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
                                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-5 sm:mb-6">
                                        <Globe className="w-8 h-8 sm:w-10 sm:h-10" />
                                    </div>
                                    <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Unmatched Global Visibility</h3>
                                    <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Showcase your business to a worldwide audience through our hybrid platform, expanding your reach beyond physical borders. A vast global audience will be represented virtually.</p>
                                </div>
                                <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
                                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-5 sm:mb-6">
                                        <Handshake className="w-8 h-8 sm:w-10 sm:h-10" />
                                    </div>
                                    <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Direct Deal-Making</h3>
                                    <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Skip the cold outreach. Engage in pre-scheduled, targeted 1-on-1 meetings with investors actively looking for your industry, ensuring high conversion rates for capital raising.</p>
                                </div>
                                <div className="p-6 sm:p-8 rounded-3xl border border-slate-100 bg-slate-50 hover:bg-white hover:shadow-xl transition-all duration-300 text-center flex flex-col items-center">
                                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-5 sm:mb-6">
                                        <Gem className="w-8 h-8 sm:w-10 sm:h-10" />
                                    </div>
                                    <h3 className="text-xl sm:text-2xl font-black text-[#1B3358] mb-4">Exclusive Knowledge Transfer</h3>
                                    <p className="text-slate-600 leading-relaxed font-medium text-sm sm:text-base">Gain access to proprietary market reports, investment trends, and strategic playbooks shared exclusively at the summit by top-tier consulting firms and market analysts.</p>
                                </div>
                            </div>
                        </section>

                        <section className="bg-blue-50 p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-white/10 text-white relative overflow-hidden">
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center relative z-10 flex-wrap">
                                <Network className="w-8 h-8 sm:w-10 sm:h-10 text-primary shrink-0" />
                                <span className="text-[#1B3358]">Powered by Digital Book of India</span>
                            </h2>
                            <div className="relative z-10 max-w-4xl mx-auto text-center space-y-5 sm:space-y-6">
                                <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                                    BharatNivesh Summit is proudly backed by the <span className="text-primary font-bold">Digital Book of India</span> ecosystem. We are building India's most trusted digital registry for B2B partners, retail businesses, and service providers.
                                </p>
                                <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                                    By joining the summit, you aren't just attending an event; you are plugging into a growing infrastructure designed to ensure that every handshake at the summit translates into measurable, long-term business growth.
                                </p>
                                <div className="pt-6 sm:pt-8 flex justify-center gap-5 sm:gap-8 flex-wrap">
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-sm max-w-xs w-full">
                                        <Globe className="w-7 h-7 sm:w-8 sm:h-8 text-primary mx-auto mb-4" />
                                        <h4 className="text-lg sm:text-xl font-black text-[#1B3358] mb-2">Pan-India Reach</h4>
                                        <p className="text-sm text-slate-600 font-medium">Connecting businesses and investors across all states seamlessly.</p>
                                    </div>
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-6 backdrop-blur-sm max-w-xs w-full">
                                        <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-primary mx-auto mb-4" />
                                        <h4 className="text-lg sm:text-xl font-black text-[#1B3358] mb-2">Verified Network</h4>
                                        <p className="text-sm text-slate-600 font-medium">Ensuring complete transparency and authenticity for every participant.</p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="bg-white/90 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[2.5rem] shadow-xl border border-slate-200/60 mb-12">
                            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#1B3358] mb-8 sm:mb-10 flex items-center gap-3 sm:gap-4 uppercase italic justify-center text-center flex-wrap">
                                <Lightbulb className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 shrink-0" />
                                Frequently Asked Questions
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-5xl mx-auto">
                                <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
                                    <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">When will the exact dates be announced?</h4>
                                    <p className="text-slate-600 font-medium text-sm sm:text-base">We are finalizing the venue and logistics. The exact dates will be revealed to registered waitlist members first. Please enquire to secure your spot in the queue.</p>
                                </div>
                                <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
                                    <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">How does the hybrid model work?</h4>
                                    <p className="text-slate-600 font-medium text-sm sm:text-base">Core networking and keynote sessions will happen in-person in New Delhi, while global investors and remote attendees can participate via our high-fidelity virtual platform.</p>
                                </div>
                                <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
                                    <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">Is there a fee to attend?</h4>
                                    <p className="text-slate-600 font-medium text-sm sm:text-base">Yes, the summit will have tiered ticketing (Delegate, VIP, Exhibitor). However, early applicants will receive exclusive early-bird pricing details once tickets go live.</p>
                                </div>
                                <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl border border-slate-100">
                                    <h4 className="text-base sm:text-lg font-bold text-[#1B3358] mb-2">How do I apply for a speaking slot?</h4>
                                    <p className="text-slate-600 font-medium text-sm sm:text-base">If you are an industry expert or a visionary founder, please use the enquiry form above and mention your interest in speaking in the "Remarks" section.</p>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>

                {/* Enquiry Form Modal */}
                <AnimatePresence>
                    {isFormOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsFormOpen(false)}
                                className="absolute inset-0 bg-[#1B3358]/60 backdrop-blur-sm"
                            />
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative w-full max-w-3xl bg-white rounded-[1.75rem] sm:rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden max-h-[90vh] flex flex-col border border-slate-100"
                            >
                                <div className="px-5 sm:px-8 py-5 sm:py-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10 gap-3">
                                    <div className="min-w-0">
                                        <div className="inline-flex items-center gap-2 text-blue-600 text-[10px] sm:text-xs font-black uppercase tracking-widest mb-2 bg-blue-50 px-3 py-1 rounded-full">
                                            <Zap className="w-3.5 h-3.5" /> Official Enquiry
                                        </div>
                                        <h2 className="text-2xl sm:text-3xl font-black italic tracking-tight uppercase text-[#1B3358]">ENQUIRE <span className="text-blue-600">NOW.</span></h2>
                                    </div>
                                    <button onClick={() => setIsFormOpen(false)} className="p-2.5 sm:p-3 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors shrink-0">
                                        <X className="w-5 h-5 sm:w-6 sm:h-6 text-slate-500" />
                                    </button>
                                </div>

                                <div className="p-4 sm:p-8 overflow-y-auto custom-scrollbar bg-slate-50/50">
                                    {formStatus === 'success' ? (
                                        <div className="text-center py-12 sm:py-16">
                                            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 sm:mb-8 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                                                <svg className="w-10 h-10 sm:w-12 sm:h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                            <h3 className="text-2xl sm:text-3xl font-black text-[#1B3358] mb-4 uppercase italic tracking-tight">Enquiry Received!</h3>
                                            <p className="text-base sm:text-lg text-slate-600 mb-8 sm:mb-10 max-w-md mx-auto font-medium">Thank you for your interest in BharatNivesh Summit. Our team will review your details and get back to you shortly.</p>
                                            <button 
                                                onClick={() => setIsFormOpen(false)}
                                                className="px-8 sm:px-10 py-3.5 sm:py-4 bg-[#1B3358] text-white rounded-2xl font-bold hover:opacity-90 transition-colors shadow-xl"
                                            >
                                                Return to Summit
                                            </button>
                                        </div>
                                    ) : (
                                        <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8 bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
                                            {formStatus === 'error' && (
                                                <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium flex items-center gap-3">
                                                    <X className="w-5 h-5 shrink-0" />
                                                    {errorMessage}
                                                </div>
                                            )}

                                            <div className="space-y-2">
                                                <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Full Name <span className="text-red-500">*</span></label>
                                                <input required name="fullName" type="text" placeholder="e.g. Rahul Sharma" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Email Address <span className="text-red-500">*</span></label>
                                                    <input required name="email" type="email" placeholder="Enter your email address" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Phone / Mobile <span className="text-red-500">*</span></label>
                                                    <input required name="phone" type="tel" placeholder="+91 XXXXX XXXXX" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Company Name <span className="text-red-500">*</span></label>
                                                    <input required name="companyName" type="text" placeholder="Your organization name" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Designation <span className="text-red-500">*</span></label>
                                                    <input required name="designation" type="text" placeholder="e.g. Founder, CEO, Partner" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white" />
                                                </div>
                                            </div>

                                            <div className="space-y-4 pt-4 border-t border-slate-100">
                                                <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest block">What are you interested in? <span className="text-red-500">*</span></label>
                                                <div className="flex flex-wrap gap-2.5 sm:gap-3">
                                                    {interests.map(interest => (
                                                        <label key={interest} className="relative cursor-pointer">
                                                            <input required type="radio" name="interest" value={interest} className="peer sr-only" />
                                                            <div className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl border-2 border-slate-100 text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wide peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:text-blue-700 transition-all hover:border-slate-300 bg-white">
                                                                {interest}
                                                            </div>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="space-y-2 pt-4 border-t border-slate-100">
                                                <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Which industry you belong to? <span className="text-red-500">*</span></label>
                                                <select required name="industry" defaultValue="" className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-bold bg-slate-50 focus:bg-white appearance-none cursor-pointer">
                                                    <option value="" disabled>— Select Industry —</option>
                                                    {industries.map(ind => (
                                                        <option key={ind} value={ind}>{ind}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="space-y-2 pt-4 border-t border-slate-100">
                                                <label className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Remarks <span className="text-slate-400 font-medium lowercase">(optional)</span></label>
                                                <textarea name="remarks" placeholder="Any specific message, requirements, or questions..." rows={4} className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-xl border-2 border-slate-100 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all text-slate-800 font-medium bg-slate-50 focus:bg-white resize-none"></textarea>
                                            </div>

                                            <div className="pt-6 mt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-end gap-4 items-center">
                                                <button 
                                                    type="button" 
                                                    onClick={() => setIsFormOpen(false)}
                                                    className="w-full sm:w-auto px-6 py-4 text-slate-500 font-bold hover:text-slate-900 transition-colors order-2 sm:order-1"
                                                >
                                                    Cancel
                                                </button>
                                                <button 
                                                    disabled={isSubmitting}
                                                    type="submit" 
                                                    className="w-full sm:w-auto bg-[#1B3358] hover:opacity-90 disabled:opacity-50 text-white font-black text-base sm:text-lg px-8 sm:px-10 py-3.5 sm:py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-[0_10px_20px_rgba(27,51,88,0.25)] order-1 sm:order-2"
                                                >
                                                    {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : (
                                                        <>
                                                            SUBMIT ENQUIRY
                                                            <ArrowRight className="w-5 h-5" />
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}