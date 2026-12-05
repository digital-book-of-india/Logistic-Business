"use client";

import { motion } from "framer-motion";
import {
    MapPin, Users, Zap, ShieldCheck, Star, Target,
    TrendingUp, Handshake, ChevronRight, CheckCircle2,
    Globe, Flag, Heart, Crown, ArrowRight, Minus, LucideIcon
} from "lucide-react";
import Link from "next/link";

const ICON_MAP: Record<string, LucideIcon> = {
    Globe, Target, Users, Zap, TrendingUp, ShieldCheck,
    Star, Handshake, MapPin, CheckCircle2, Flag, Heart
};

const LEVELS = [
    { name: "Area", href: "/community-area-head", icon: MapPin },
    { name: "Zone", href: "/community-zone-head", icon: Globe },
    { name: "City", href: "/community-city-head", icon: Users },
    { name: "State", href: "/community-state-head", icon: Flag },
    { name: "India", href: "/community-india-head", icon: Heart },
] as const;

const CARD = "rounded-3xl border border-slate-200/80 bg-white/90 backdrop-blur-sm shadow-[0_10px_40px_-12px_rgba(15,23,42,0.12)]";
const ICON_CHIP = "rounded-xl bg-gradient-to-br from-blue-50 to-sky-100 border border-blue-200/80 flex items-center justify-center shrink-0 shadow-[0_4px_10px_-2px_rgba(37,99,235,0.25),inset_0_1px_0_rgba(255,255,255,0.9)]";

interface LeadershipProposalProps {
    level: "Area" | "Zone" | "City" | "State" | "India";
    title: string;
    description: string;
    visionPoints: { title: string; desc: string; icon: string }[];
    mentorshipPoints: { title: string; desc: string; icon: string }[];
    commercialBenefits: { title: string; desc: string; icon: string }[];
    roles: { title: string; desc: string; icon: string }[];
    tableData: { feature: string; member: string; head: string }[];
}

const DynamicIcon = ({ name, ...props }: { name: string, [key: string]: any }) => {
    const Icon = ICON_MAP[name] || Target;
    return <Icon {...props} />;
};

const SectionHeading = ({ num, lead, accent, center }: { num: string; lead: string; accent: string; center?: boolean }) => (
    <div className={`mb-6 sm:mb-8 ${center ? "text-center" : ""}`}>
        <p className="text-[11px] sm:text-xs font-extrabold text-[#2563eb] tracking-[0.2em] uppercase mb-2">Step {num}</p>
        <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight font-display leading-tight">
            <span className="text-[#0d1d3a]">{lead} </span>
            <span className="text-[#2563eb] font-serif italic font-normal">{accent}</span>
        </h2>
    </div>
);

const fadeUp = {
    initial: { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.5 },
};

export default function LeadershipProposal({
    level,
    title,
    description,
    visionPoints,
    mentorshipPoints,
    commercialBenefits,
    roles,
    tableData
}: LeadershipProposalProps) {
    const levelIndex = LEVELS.findIndex(l => l.name === level);
    const MainIcon = LEVELS[levelIndex]?.icon || Target;

    return (
        <section className="pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-24 relative overflow-hidden bg-white text-[#0d1d3a]">
            {/* Background geometry */}
            <div className="absolute -top-10 sm:-top-12 -right-10 sm:-right-14 w-44 sm:w-60 lg:w-72 h-44 sm:h-60 lg:h-72 rounded-full bg-[#cadbec]/70 pointer-events-none z-0" />
            <div className="absolute top-[24%] -left-16 sm:-left-24 w-52 sm:w-72 lg:w-80 h-52 sm:h-72 lg:h-80 rounded-full bg-[#d2e2f0]/60 pointer-events-none z-0" />
            <div className="absolute top-[30%] -left-6 sm:-left-10 w-28 sm:w-36 h-28 sm:h-36 rounded-full border-[8px] sm:border-[12px] border-[#c0d5e8]/45 pointer-events-none z-0" />
            <div className="absolute top-[52%] -right-16 sm:-right-24 w-48 sm:w-64 lg:w-72 h-48 sm:h-64 lg:h-72 rounded-full bg-[#d6e5f3]/60 pointer-events-none z-0" />
            <div className="absolute top-[78%] -left-12 sm:-left-16 w-40 sm:w-56 h-40 sm:h-56 rounded-full bg-[#cee0f0]/55 pointer-events-none z-0" />

            <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl relative z-10">

                {/* ─── Hero ─── */}
                <div className="max-w-4xl mx-auto text-center mb-10 sm:mb-14">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-5"
                    >
                        <div className="absolute inset-0 rounded-[1.5rem] bg-blue-300/40 blur-xl" />
                        <div className="relative w-full h-full rounded-[1.5rem] bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] flex items-center justify-center shadow-[0_16px_34px_-8px_rgba(37,99,235,0.6),inset_0_2px_0_rgba(255,255,255,0.25)]">
                            <MainIcon className="w-8 h-8 sm:w-10 sm:h-10 text-white" strokeWidth={2.2} />
                        </div>
                    </motion.div>
                    <motion.span
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#2563eb] text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.18em] mb-5"
                    >
                        <Crown size={14} /> {level} Leadership Program
                    </motion.span>
                    <motion.h1
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-3xl sm:text-5xl lg:text-[58px] font-black tracking-tight font-display leading-[1.08]"
                    >
                        Become a <span className="font-serif italic font-normal text-[#2563eb]">{title}</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="mt-5 text-base sm:text-lg font-medium text-slate-600 leading-relaxed max-w-2xl mx-auto"
                    >
                        {description}
                    </motion.p>
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mt-7"
                    >
                        <Link
                            href="/contact"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-bold px-7 py-3.5 rounded-full shadow-[0_8px_20px_-6px_rgba(37,99,235,0.6)] hover:-translate-y-0.5 active:scale-95 transition-all"
                        >
                            Apply as {level} Head <ArrowRight size={16} />
                        </Link>
                    </motion.div>
                </div>

                {/* ─── Level ladder ─── */}
                <motion.nav
                    {...fadeUp}
                    aria-label="Leadership levels"
                    className={`${CARD} p-3 sm:p-4 mb-14 sm:mb-20`}
                >
                    <div className="flex items-center overflow-x-auto gap-1 sm:gap-0 sm:justify-between -mx-1 px-1">
                        {LEVELS.map((l, i) => {
                            const isCurrent = i === levelIndex;
                            const isBelow = i < levelIndex;
                            return (
                                <div key={l.name} className="flex items-center sm:flex-1 last:flex-none">
                                    <Link
                                        href={l.href}
                                        aria-current={isCurrent ? "page" : undefined}
                                        className={`flex flex-col items-center gap-1.5 px-3 py-2 rounded-2xl transition-all shrink-0 ${isCurrent ? "bg-blue-50" : "hover:bg-slate-50"}`}
                                    >
                                        <span className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border-2 transition-all ${isCurrent
                                            ? "bg-[#2563eb] border-[#2563eb] text-white shadow-[0_0_0_5px_rgba(37,99,235,0.15),0_8px_18px_-6px_rgba(37,99,235,0.6)]"
                                            : isBelow
                                                ? "bg-white border-[#2563eb]/60 text-[#2563eb]"
                                                : "bg-white border-slate-200 text-slate-400"
                                            }`}>
                                            <l.icon size={17} />
                                        </span>
                                        <span className={`text-[11px] sm:text-xs font-bold whitespace-nowrap ${isCurrent ? "text-[#1d4ed8]" : "text-slate-500"}`}>{l.name} Head</span>
                                    </Link>
                                    {i < LEVELS.length - 1 && (
                                        <div className="w-6 sm:w-auto sm:flex-1 h-0.5 mx-1 sm:mx-2 mb-6 rounded-full bg-slate-200 overflow-hidden shrink-0">
                                            <div className={`h-full bg-[#2563eb]/60 ${i < levelIndex ? "w-full" : "w-0"}`} />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </motion.nav>

                {/* ─── 1 & 2: Vision + Mentorship ─── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 mb-14 sm:mb-20">
                    <motion.div {...fadeUp} className={`${CARD} p-6 sm:p-8 relative overflow-hidden`}>
                        <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-blue-100/50 pointer-events-none" />
                        <div className="relative">
                            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0d1d3a] text-white text-sm font-black mb-4">01</span>
                            <h3 className="text-xl sm:text-2xl font-black tracking-tight mb-6">
                                The Vision: <span className="font-serif italic font-normal text-[#2563eb]">Leading the Lobby</span>
                            </h3>
                            <div className="space-y-5">
                                {visionPoints.map((point) => (
                                    <div key={point.title} className="flex gap-4">
                                        <div className={`w-12 h-12 ${ICON_CHIP}`}>
                                            <DynamicIcon name={point.icon} size={21} className="text-[#2563eb]" />
                                        </div>
                                        <div>
                                            <h4 className="font-extrabold text-[15px] mb-1">{point.title}</h4>
                                            <p className="text-sm text-slate-600 font-medium leading-relaxed">{point.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        {...fadeUp}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="rounded-3xl p-6 sm:p-8 relative overflow-hidden bg-gradient-to-br from-[#2563eb] via-[#3b82f6] to-[#1d4ed8] text-white shadow-[0_20px_44px_-14px_rgba(37,99,235,0.6)]"
                    >
                        <div className="absolute -bottom-16 -right-10 w-48 h-48 rounded-full border-[16px] border-white/10 pointer-events-none" />
                        <div className="absolute -top-10 -left-10 w-32 h-32 rounded-full bg-white/10 pointer-events-none" />
                        <div className="relative">
                            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white text-[#2563eb] text-sm font-black mb-4">02</span>
                            <h3 className="text-xl sm:text-2xl font-black tracking-tight mb-6">
                                Power of <span className="font-serif italic font-normal">&ldquo;Tiered Mentorship&rdquo;</span>
                            </h3>
                            <div className="space-y-5">
                                {mentorshipPoints.map((point) => (
                                    <div key={point.title} className="flex gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
                                            <DynamicIcon name={point.icon} size={21} className="text-white" />
                                        </div>
                                        <div>
                                            <h4 className="font-extrabold text-[15px] mb-1">{point.title}</h4>
                                            <p className="text-sm text-blue-50 font-medium leading-relaxed">{point.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* ─── 3: Benefits ─── */}
                <motion.section {...fadeUp} className="mb-14 sm:mb-20">
                    <SectionHeading num="03" lead="Scale-specific" accent="Commercial Benefits" center />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                        {commercialBenefits.map((benefit, i) => (
                            <motion.div
                                key={benefit.title}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.08 }}
                                whileHover={{ y: -5 }}
                                className="group p-6 sm:p-7 rounded-3xl bg-white border border-slate-200/80 hover:border-blue-200 shadow-[0_2px_10px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-14px_rgba(37,99,235,0.35)] transition-[border-color,box-shadow] text-center md:text-left"
                            >
                                <div className={`w-14 h-14 ${ICON_CHIP} rounded-2xl mx-auto md:mx-0 mb-5 group-hover:scale-105 transition-transform`}>
                                    <DynamicIcon name={benefit.icon} size={25} className="text-[#2563eb]" />
                                </div>
                                <h4 className="font-black text-lg tracking-tight mb-2">{benefit.title}</h4>
                                <p className="text-sm text-slate-600 font-medium leading-relaxed">{benefit.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.section>

                {/* ─── 4: Roles + Comparison ─── */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10 items-start mb-14 sm:mb-20">
                    <motion.div {...fadeUp} className="lg:col-span-2">
                        <SectionHeading num="04" lead="Strategic" accent="Responsibilities" />
                        <div className="space-y-3">
                            {roles.map((role) => (
                                <div key={role.title} className="p-4 sm:p-5 rounded-2xl flex items-center gap-4 bg-white border border-slate-200/80 hover:border-blue-200 shadow-[0_2px_8px_rgba(15,23,42,0.04)] transition-colors">
                                    <div className={`w-11 h-11 ${ICON_CHIP}`}>
                                        <DynamicIcon name={role.icon} className="text-[#2563eb]" size={19} />
                                    </div>
                                    <div>
                                        <h4 className="font-extrabold text-[15px]">{role.title}</h4>
                                        <p className="text-[13px] text-slate-600 font-medium">{role.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.1 }} className="lg:col-span-3">
                        <div className="mb-6 sm:mb-8">
                            <p className="text-[11px] sm:text-xs font-extrabold text-[#2563eb] tracking-[0.2em] uppercase mb-2">Comparison</p>
                            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight font-display leading-tight">
                                Tier <span className="text-[#2563eb] font-serif italic font-normal">Advantage</span>
                            </h2>
                        </div>

                        {/* Desktop / tablet table */}
                        <div className={`${CARD} overflow-hidden hidden sm:block`}>
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-black uppercase tracking-widest">
                                        <th className="py-4 px-5 text-[#0d1d3a]">Tier Advantage</th>
                                        <th className="py-4 px-5 text-slate-500">Standard Head</th>
                                        <th className="py-4 px-5 text-[#2563eb] bg-blue-50/70">{level} Leader</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm">
                                    {tableData.map((row) => (
                                        <tr key={row.feature} className="hover:bg-blue-50/30 transition-colors">
                                            <td className="py-4 px-5 font-extrabold text-[#0d1d3a]">{row.feature}</td>
                                            <td className="py-4 px-5 text-slate-500 font-medium">
                                                <span className="inline-flex items-center gap-2"><Minus size={13} className="text-slate-300" /> {row.member}</span>
                                            </td>
                                            <td className="py-4 px-5 font-bold text-[#1d4ed8] bg-blue-50/40">
                                                <span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-[#2563eb] shrink-0" /> {row.head}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile cards */}
                        <div className="sm:hidden space-y-3">
                            {tableData.map((row) => (
                                <div key={row.feature} className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
                                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-2.5">{row.feature}</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                                            <p className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">Standard</p>
                                            <p className="text-[13px] font-semibold text-slate-600 mt-0.5">{row.member}</p>
                                        </div>
                                        <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200">
                                            <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#2563eb]">{level} Leader</p>
                                            <p className="text-[13px] font-bold text-[#1d4ed8] mt-0.5">{row.head}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* ─── Final CTA ─── */}
                <motion.div
                    {...fadeUp}
                    className="relative overflow-hidden rounded-3xl p-6 sm:p-10 lg:p-14 bg-[#0d1d3a] text-white text-center shadow-[0_24px_60px_-20px_rgba(13,29,58,0.6)]"
                >
                    <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#2563eb]/40 blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-16 w-56 h-56 rounded-full border-[18px] border-white/5 pointer-events-none" />
                    <div className="relative z-10">
                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#93c5fd] text-[11px] font-extrabold uppercase tracking-[0.18em] mb-5">
                            <Crown size={13} /> Top 1% of the Pincode Partner Guild
                        </span>
                        <h3 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-5">
                            Evolving the <span className="font-serif italic font-normal text-[#93c5fd]">National Ecosystem</span>
                        </h3>
                        <p className="text-sm sm:text-base text-slate-300 font-medium mb-8 max-w-2xl mx-auto leading-relaxed">
                            {level} Leadership is a strategic appointment for high-qualified logistics veterans.
                            You represent the top 1% of the Pincode Partner Guild, driving the onboarding and verification of transporters, courier partners, fleet operators, and warehouses in your region.
                        </p>
                        <Link
                            href="/contact"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#2563eb] hover:bg-[#3b82f6] text-white rounded-full font-bold text-sm sm:text-base shadow-[0_10px_24px_-8px_rgba(37,99,235,0.8)] hover:-translate-y-0.5 active:scale-95 transition-all"
                        >
                            Become a {title} <ChevronRight size={18} />
                        </Link>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
