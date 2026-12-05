"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, ArrowRight, X } from "lucide-react";
import { PLAN_FAMILIES, BASIC_FEATURES, planKey, priceOf, withGst, yearlySaving, rupees, type PlanCycle, type PlanFamilyInfo } from "@/lib/plans";

function PlanCard({ plan, cycle, wide = false }: { plan: PlanFamilyInfo; cycle: PlanCycle; wide?: boolean }) {
    const base = priceOf(plan.family, cycle);
    const { total } = withGst(base);
    const saving = cycle === "yearly" ? yearlySaving(plan.family) : 0;
    const isUtility = plan.family === "utility";
    const featured = plan.family === "small"; // shown dark, as the recommended plan

    // The IMEs -> Micro -> Small -> Medium ladder is cumulative: each plan has its own features and everything of the plans
    // below it; the features of the plans above it are shown with a cross. Utility is a separate plan with its own five.
    const ladder = PLAN_FAMILIES.filter((p) => p.family !== "utility");
    const rung = ladder.findIndex((p) => p.family === plan.family);
    const ownIncluded = rung >= 0 ? ladder.slice(0, rung + 1).flatMap((p) => p.advanced) : plan.advanced;
    const notIncluded = rung >= 0 ? ladder.slice(rung + 1).flatMap((p) => p.advanced) : [];

    const label = `text-[12px] font-bold uppercase tracking-[0.16em] ${featured ? "text-blue-200" : "text-[#1d4ed8]"}`;
    const divider = featured ? "border-white/20" : "border-slate-100";

    return (
        <motion.div
            key={`${plan.family}-${cycle}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className={`group relative flex flex-col rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 ${
                featured
                    ? "border-[#1d4ed8] bg-gradient-to-b from-[#1d4ed8] to-[#1e3a8a] shadow-[0_18px_40px_rgba(29,78,216,0.35)]"
                    : "border-slate-200 bg-white shadow-[0_4px_16px_rgba(15,23,42,0.05)] hover:border-[#1d4ed8]/40 hover:shadow-[0_14px_32px_rgba(37,99,235,0.14)]"
            } ${
                wide ? "lg:flex-row lg:items-start lg:gap-10" : ""
            }`}
        >
            <div className={wide ? "lg:w-1/4" : ""}>
                <div className="flex items-center gap-2">
                    <h3 className={`text-xl font-bold uppercase tracking-wide ${featured ? "text-white" : "text-[#1d4ed8]"}`}>{plan.title}</h3>
                </div>
                <p className="mt-4 flex items-baseline gap-1.5">
                    <span className={`text-4xl font-bold ${featured ? "text-white" : "text-[#0d1d3a]"}`}>{rupees(base)}</span>
                    <span className={`text-base font-medium ${featured ? "text-blue-100" : "text-[#1d4ed8]"}`}>/{cycle === "yearly" ? "year" : "month"}</span>
                </p>
                <p className={`mt-1 text-[13.5px] font-medium ${featured ? "text-blue-100" : "text-slate-500"}`}>
                    + 18% GST · {rupees(Math.round(total))} total
                </p>
                {saving > 0 && (
                    <p className="mt-2 inline-block rounded-full bg-emerald-50 px-3 py-1 text-[12.5px] font-semibold text-emerald-700">
                        Saves {rupees(saving)} compared with 12 monthly payments
                    </p>
                )}
            </div>

            <div className={`mt-5 flex-1 space-y-4 ${wide ? "lg:mt-0" : ""}`}>
                <div>
                    <p className={label}>{isUtility ? "Who it is for" : "Annual turnover"}</p>
                    <ul className="mt-2 space-y-1.5">
                        {plan.eligibility.map((line) => (
                            <li key={line} className={`text-[15px] font-medium leading-snug ${featured ? "text-white" : "text-slate-700"}`}>
                                {line}
                            </li>
                        ))}
                    </ul>
                </div>

                <div className={`border-t pt-4 ${divider}`}>
                    <p className={label}>Features</p>
                    <ul className={`mt-2 space-y-1.5 ${wide ? "lg:grid lg:grid-cols-2 lg:gap-x-8 lg:gap-y-1.5 lg:space-y-0" : ""}`}>
                        {BASIC_FEATURES.map((line) => (
                            <li key={line} className={`flex items-start gap-2 text-[14px] font-normal ${featured ? "text-blue-50" : "text-slate-600"}`}>
                                <BadgeCheck size={17} className={`mt-0.5 shrink-0 ${featured ? "text-white" : "text-[#1d4ed8]"}`} />
                                <span>{line}</span>
                            </li>
                        ))}
                        {ownIncluded.map((line) => (
                            <li key={line} className={`flex items-start gap-2 text-[14px] font-normal ${featured ? "text-blue-50" : "text-slate-600"}`}>
                                <BadgeCheck size={17} className={`mt-0.5 shrink-0 ${featured ? "text-white" : "text-[#1d4ed8]"}`} />
                                <span>{line}</span>
                            </li>
                        ))}
                        {notIncluded.map((line) => (
                            <li key={line} className={`flex items-start gap-2 text-[14px] font-normal ${featured ? "text-blue-200/70" : "text-slate-400"}`}>
                                <X size={17} className={`mt-0.5 shrink-0 ${featured ? "text-blue-200/60" : "text-slate-300"}`} />
                                <span>{line}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <Link
                href={`/community/register?plan=${planKey(plan.family, cycle)}`}
                className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-base font-semibold tracking-wide transition-all active:scale-95 ${
                    featured
                        ? "bg-white text-[#1d4ed8] shadow-[0_6px_18px_rgba(0,0,0,0.2)] hover:bg-blue-50"
                        : "bg-[#1d4ed8] text-white shadow-[0_6px_18px_rgba(29,78,216,0.28)] hover:bg-[#1d4ed8]"
                } ${
                    wide ? "lg:mt-0 lg:shrink-0" : ""
                }`}
            >
                Register
                <ArrowRight size={16} />
            </Link>
        </motion.div>
    );
}

export default function MappingPlans() {
    // The choice at the top decides which plans are shown below: monthly shows every monthly plan, yearly every yearly plan.
    const [cycle, setCycle] = useState<PlanCycle>("monthly");
    const byTurnover = PLAN_FAMILIES.filter((p) => p.family !== "utility");
    const utility = PLAN_FAMILIES.find((p) => p.family === "utility")!;

    const toggle = (value: PlanCycle, label: string) => {
        const active = cycle === value;
        return (
            <button
                type="button"
                onClick={() => setCycle(value)}
                aria-pressed={active}
                className={`rounded-full px-9 py-2.5 text-base font-semibold uppercase tracking-wider transition-all duration-300 ${
                    active ? "bg-[#1d4ed8] text-white shadow-[0_6px_18px_rgba(29,78,216,0.35)]" : "text-slate-600 hover:text-[#1d4ed8]"
                }`}
            >
                {label}
            </button>
        );
    };

    return (
        <section id="mapping-plans" className="relative z-10 overflow-hidden bg-white pt-8 pb-20 text-[#0d1d3a] sm:pt-12">
            <div className="container mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
                <div className="mb-10 text-center">
                    <h1 className="mb-3 text-3xl font-extrabold uppercase leading-[1.12] tracking-tight sm:text-5xl">
                        AI-Powered <span className="font-serif italic normal-case font-extrabold tracking-normal text-[#1d4ed8]">Mapping Plans</span>
                    </h1>
                    <p className="mx-auto max-w-2xl text-base font-medium text-slate-600 sm:text-lg">
                        Choose monthly or yearly, then pick the plan that fits your logistics business&apos;s annual turnover.
                    </p>

                    <div className="mx-auto mt-8 inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1.5 shadow-sm" role="group" aria-label="Billing period">
                        {toggle("monthly", "Monthly")}
                        {toggle("yearly", "Yearly")}
                    </div>
                    <p className="mt-3 text-[13.5px] font-medium text-slate-500">All prices exclude GST. 18% GST is added at checkout.</p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {byTurnover.map((plan) => (
                        <PlanCard key={plan.family} plan={plan} cycle={cycle} />
                    ))}
                </div>

                <div className="mt-8">
                    <PlanCard plan={utility} cycle={cycle} wide />
                </div>
            </div>
        </section>
    );
}
