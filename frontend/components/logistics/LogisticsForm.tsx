"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
    Truck, Plus, X, MapPin, Package, Warehouse, IndianRupee, Globe2,
    CheckCircle2, Loader2, Save, ChevronLeft, ChevronRight, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { getDecryptedItem } from "@/lib/storage";
import ChipToggle from "./ChipToggle";
import {
    SERVICE_CATEGORIES, MODES_SUPPORTED, OPERATING_MODELS, SHIPMENT_TYPES, SERVICE_COVERAGE,
    FREQUENCIES, VEHICLE_CATEGORIES, VEHICLE_BODY_TYPES, VEHICLE_AVAILABILITY, SPECIAL_CAPABILITIES,
    CARGO_TYPES, HANDLING_CAPABILITIES, PICKUP_SERVICE_OPTIONS, DELIVERY_SERVICE_OPTIONS,
    PACKING_SERVICE_OPTIONS, LOADING_UNLOADING_OPTIONS, INSTALLATION_OPTIONS, PROOF_OF_DELIVERY_OPTIONS,
    TRACKING_OPTIONS, INSURANCE_OPTIONS, WAREHOUSE_TYPES, WAREHOUSE_FACILITIES, STORAGE_CAPACITY_UNITS,
    RATE_TYPES, PRICING_UNITS, INCLUDED_SERVICES_OPTIONS, EXCLUDED_CHARGES_OPTIONS, ROAD_TRANSPORT_TRIGGER_SERVICES,
    emptyLogisticsProfile, emptyVehicle, emptyRoute, emptyWarehouseLocation, emptyPricingEntry,
    type LogisticsProfileFormData
} from "./logisticsOptions";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// One step of the wizard — always shown expanded since only the active
// step's <Section> is ever rendered (see SECTION_KEYS / currentKey below).
function Section({
    letter, icon: Icon, title, subtitle, children,
}: {
    letter: string; icon: any; title: string; subtitle: string; children: React.ReactNode;
}) {
    return (
        <motion.div
            key={letter}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="bg-white border-2 border-slate-200 rounded-2xl shadow-sm overflow-hidden"
        >
            <div className="flex items-center gap-3.5 p-5 sm:p-6 bg-slate-50 border-b-2 border-slate-100">
                <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0 font-black text-base shadow-sm shadow-blue-600/30">
                    {letter}
                </div>
                <div>
                    <h3 className="flex items-center gap-2 font-black text-slate-900 text-base sm:text-lg">
                        <Icon size={18} className="text-blue-600" /> {title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-500 font-semibold">{subtitle}</p>
                </div>
            </div>
            <div className="px-5 sm:px-6 pb-6 pt-5 space-y-6">
                {children}
            </div>
        </motion.div>
    );
}

const SECTION_META: Record<string, { letter: string; label: string }> = {
    services: { letter: "A", label: "Services" },
    operations: { letter: "B", label: "Coverage" },
    fleet: { letter: "C", label: "Fleet" },
    cargo: { letter: "D", label: "Cargo" },
    handling: { letter: "E", label: "Handling" },
    warehouse: { letter: "F", label: "Warehouse" },
    pricing: { letter: "G", label: "Pricing" },
};

// A field's question text: clearly bigger/darker than the chip options under it,
// and visually distinct from both the section heading above and the input below.
const fieldLabel = "text-[14px] font-bold text-slate-800 mb-2 block";
const inputCls = "bg-slate-50 border-2 border-slate-300 text-slate-900 placeholder:text-slate-400 h-11 rounded-xl focus-visible:bg-white focus-visible:border-blue-400";
const textareaCls = "bg-slate-50 border-2 border-slate-300 text-slate-900 placeholder:text-slate-400 rounded-xl focus-visible:bg-white focus-visible:border-blue-400";

export default function LogisticsForm() {
    const router = useRouter();
    const [data, setData] = useState<LogisticsProfileFormData>(emptyLogisticsProfile());
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [alreadySubmitted, setAlreadySubmitted] = useState(false);
    const [step, setStep] = useState(0);

    // A business can reach this page two ways: right after Step 9 (only a localStorage
    // token exists yet, no cookie), or later from its dashboard after a normal login
    // (a real httpOnly session cookie exists, localStorage token may be stale/absent).
    // So every call below sends BOTH — `credentials: "include"` for the cookie and an
    // Authorization header when a token happens to be in storage — and only a real 401
    // from the backend is treated as "not logged in".
    const authedFetch = (path: string, init: RequestInit = {}) => {
        const token = getDecryptedItem("businessToken");
        return fetch(`${API_URL}${path}`, {
            ...init,
            credentials: "include",
            headers: {
                ...(init.headers || {}),
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        });
    };

    useEffect(() => {
        (async () => {
            try {
                const res = await authedFetch("/logistics/profile");
                if (res.status === 401) {
                    toast.error("Please log in to complete your Logistics Partner profile.");
                    router.push("/login?type=business&redirect=/register/logistics");
                    return;
                }
                const json = await res.json();
                if (json.success && json.data) {
                    setData((prev) => ({ ...prev, ...json.data }));
                    if (json.data.profileStatus === "submitted") setAlreadySubmitted(true);
                }
            } catch (err) {
                // No saved draft yet — start blank, that's fine
            } finally {
                setLoading(false);
            }
        })();
    }, [router]);

    const needsFleetSection =
        data.servicesOffered.some((s) => ROAD_TRANSPORT_TRIGGER_SERVICES.includes(s)) ||
        data.modesSupported.includes("Road");

    // Wizard: one section per screen, Next/Previous between them. Section C only
    // exists in the list when road-transport-type services are selected, so the
    // step count can shrink/grow as the business edits Section A/B — the index is
    // clamped below so that never leaves `step` pointing past the end.
    const sectionKeys = ["services", "operations", ...(needsFleetSection ? ["fleet"] : []), "cargo", "handling", "warehouse", "pricing"];
    const safeStep = Math.min(step, sectionKeys.length - 1);
    const currentKey = sectionKeys[safeStep];
    const isFirstStep = safeStep === 0;
    const isLastStep = safeStep === sectionKeys.length - 1;

    // Required-field check per step — run before Next (current step only) and before
    // Publish (every step), same pattern as the main 9-step registration's "validate
    // all steps before payment". Returns plain-English labels of what's missing.
    const getStepErrors = (key: string): string[] => {
        const errs: string[] = [];
        if (key === "services") {
            if (data.servicesOffered.length === 0 && !data.otherService.trim()) errs.push("at least one service");
        } else if (key === "operations") {
            if (data.modesSupported.length === 0) errs.push("modes supported");
            if (!data.operatingModel) errs.push("operating model");
            if (data.serviceCoverage.length === 0) errs.push("service coverage");
        } else if (key === "fleet") {
            if (data.fleetVehicles.length === 0) errs.push("at least one vehicle");
            data.fleetVehicles.forEach((v, i) => {
                if (!v.vehicleCategory) errs.push(`vehicle #${i + 1}: category`);
                if (!v.bodyType) errs.push(`vehicle #${i + 1}: body type`);
                if (!v.payloadValue) errs.push(`vehicle #${i + 1}: max payload`);
            });
        } else if (key === "cargo") {
            if (data.cargoTypesHandled.length === 0) errs.push("at least one cargo type");
        } else if (key === "handling") {
            if (!data.pickupService) errs.push("pickup service");
            if (!data.deliveryService) errs.push("delivery service");
        } else if (key === "warehouse") {
            if (data.warehouseAvailable) {
                if (data.warehouseType.length === 0) errs.push("warehouse type");
                if (data.storageCapacityValue && !data.storageCapacityUnit) errs.push("storage capacity unit");
                if (!data.storageCapacityValue && data.storageCapacityUnit) errs.push("storage capacity value");
            }
        } else if (key === "pricing") {
            data.pricingEntries.forEach((p, i) => {
                if (!p.serviceName) errs.push(`rate #${i + 1}: service`);
                if (!p.pricingUnit) errs.push(`rate #${i + 1}: pricing unit`);
                if ((p.rateType === "Fixed price" || p.rateType === "Starting from") && !p.amount) errs.push(`rate #${i + 1}: amount`);
                if (p.rateType === "Price range" && (!p.minPrice || !p.maxPrice)) errs.push(`rate #${i + 1}: min/max price`);
            });
        }
        return errs;
    };

    const goNext = () => {
        const errs = getStepErrors(currentKey);
        if (errs.length > 0) {
            toast.error(`Please fill: ${errs.join(", ")}`);
            return;
        }
        setStep((s) => Math.min(s + 1, sectionKeys.length - 1));
        window.scrollTo({ top: 0, behavior: "smooth" });
    };
    const goPrev = () => { setStep((s) => Math.max(s - 1, 0)); window.scrollTo({ top: 0, behavior: "smooth" }); };
    const goToStep = (i: number) => { if (i <= safeStep) { setStep(i); window.scrollTo({ top: 0, behavior: "smooth" }); } };

    const toggleArray = <K extends keyof LogisticsProfileFormData>(field: K, value: string) => {
        setData((prev) => {
            const arr = (prev[field] as unknown as string[]) || [];
            const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
            return { ...prev, [field]: next } as LogisticsProfileFormData;
        });
    };

    const save = async (submit: boolean) => {
        // Publishing goes live, so every step is checked (not just the one on screen) —
        // a draft save stays exempt so partial progress can always be saved.
        if (submit) {
            for (let i = 0; i < sectionKeys.length; i++) {
                const errs = getStepErrors(sectionKeys[i]);
                if (errs.length > 0) {
                    setStep(i);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                    toast.error(`${SECTION_META[sectionKeys[i]].label}: please fill ${errs.join(", ")}`);
                    return;
                }
            }
        }
        submit ? setSubmitting(true) : setSaving(true);
        try {
            const res = await authedFetch("/logistics/profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...data, submit }),
            });
            if (res.status === 401) {
                toast.error("Your session expired. Please log in again.");
                router.push("/login?type=business&redirect=/register/logistics");
                return;
            }
            const json = await res.json();
            if (json.success) {
                if (submit) {
                    toast.success("Your Logistics Partner listing is live!");
                    router.push(`/business/${json.data.business}`);
                } else {
                    toast.success("Draft saved.");
                }
            } else {
                toast.error(json.error || "Could not save your logistics profile.");
            }
        } catch (err) {
            toast.error("Network error. Please try again.");
        } finally {
            setSaving(false);
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-3" />
                <p className="text-sm text-slate-500 font-medium">Loading your logistics profile...</p>
            </div>
        );
    }

    return (
        <main className="pt-24 md:pt-28 pb-24 mx-auto px-4 max-w-3xl">
            <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 text-white mb-4 shadow-lg shadow-blue-600/30">
                    <Truck size={26} />
                </div>
                <h1 className="text-2xl sm:text-4xl font-display font-black uppercase tracking-tight text-slate-900">
                    Logistics Partner Profile
                </h1>
                <p className="text-slate-500 text-sm sm:text-base mt-2 max-w-xl mx-auto font-medium">
                    Tell customers what you move, where you cover, your fleet and your rates. You can save a draft
                    and come back any time — only the services and prices you publish go live.
                </p>
                {alreadySubmitted && (
                    <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
                        <CheckCircle2 size={14} /> Already published — editing will update your live listing
                    </div>
                )}
            </div>

            {/* Step indicator */}
            <div className="mb-6 overflow-x-auto">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-max px-1 pb-1">
                    {sectionKeys.map((key, i) => {
                        const meta = SECTION_META[key];
                        const isDone = i < safeStep;
                        const isActive = i === safeStep;
                        return (
                            <div key={key} className="flex items-center gap-1.5 sm:gap-2">
                                <button
                                    type="button"
                                    onClick={() => goToStep(i)}
                                    disabled={i > safeStep}
                                    className="flex flex-col items-center gap-1 group"
                                >
                                    <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-black text-xs sm:text-sm transition-all border-2 ${isActive
                                        ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/30 scale-110"
                                        : isDone
                                            ? "bg-blue-50 border-blue-300 text-blue-600 cursor-pointer group-hover:bg-blue-100"
                                            : "bg-slate-100 border-slate-200 text-slate-400"
                                        }`}>
                                        {isDone ? <Check size={15} /> : meta.letter}
                                    </div>
                                    <span className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wide whitespace-nowrap ${isActive ? "text-blue-700" : "text-slate-400"}`}>
                                        {meta.label}
                                    </span>
                                </button>
                                {i < sectionKeys.length - 1 && (
                                    <div className={`w-4 sm:w-8 h-0.5 rounded-full shrink-0 ${isDone ? "bg-blue-300" : "bg-slate-200"}`} />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {currentKey === "services" && (
                <Section letter="A" icon={Truck} title="Services offered" subtitle="Select all services that apply">
                    {SERVICE_CATEGORIES.map((cat) => (
                        <div key={cat.category}>
                            <Label className={fieldLabel}>{cat.category}</Label>
                            <ChipToggle
                                options={cat.options}
                                selected={data.servicesOffered}
                                onToggle={(v) => toggleArray("servicesOffered", v)}
                            />
                        </div>
                    ))}
                    <div>
                        <Label className={fieldLabel}>Other service (optional)</Label>
                        <Input
                            value={data.otherService}
                            onChange={(e) => setData((p) => ({ ...p, otherService: e.target.value }))}
                            placeholder="Describe any other service you offer"
                            className={inputCls}
                        />
                    </div>
                </Section>
                )}

                {currentKey === "operations" && (
                <Section letter="B" icon={Globe2} title="Transport modes & coverage" subtitle="Operating model, routes and reach">
                    <div>
                        <Label className={fieldLabel}>Modes supported</Label>
                        <ChipToggle options={MODES_SUPPORTED} selected={data.modesSupported} onToggle={(v) => toggleArray("modesSupported", v)} />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Operating model</Label>
                        <ChipToggle
                            options={OPERATING_MODELS}
                            selected={data.operatingModel ? [data.operatingModel] : []}
                            onToggle={(v) => setData((p) => ({ ...p, operatingModel: p.operatingModel === v ? "" : v }))}
                        />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Shipment type accepted</Label>
                        <ChipToggle options={SHIPMENT_TYPES} selected={data.shipmentTypeAccepted} onToggle={(v) => toggleArray("shipmentTypeAccepted", v)} />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Service coverage</Label>
                        <ChipToggle options={SERVICE_COVERAGE} selected={data.serviceCoverage} onToggle={(v) => toggleArray("serviceCoverage", v)} />
                    </div>

                    {data.serviceCoverage.includes("International") && (
                        <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 space-y-3">
                            <Label className={fieldLabel}>International coverage</Label>
                            <Input
                                value={data.internationalCoverage.countries.join(", ")}
                                onChange={(e) => setData((p) => ({
                                    ...p,
                                    internationalCoverage: { ...p.internationalCoverage, countries: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }
                                }))}
                                placeholder="Countries / regions served (comma separated)"
                                className={inputCls}
                            />
                            <div className="flex flex-wrap gap-4 pt-1">
                                {([
                                    ["exportSupport", "Export"], ["importSupport", "Import"],
                                    ["crossBorder", "Cross-border"], ["customsSupport", "Customs support"],
                                ] as const).map(([key, label]) => (
                                    <label key={key} className="flex items-center gap-2 text-xs font-bold text-slate-600">
                                        <Switch
                                            checked={data.internationalCoverage[key]}
                                            onCheckedChange={(v) => setData((p) => ({ ...p, internationalCoverage: { ...p.internationalCoverage, [key]: v } }))}
                                        />
                                        {label}
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <Label className={fieldLabel + " mb-0"}>Route coverage (optional)</Label>
                            <button type="button" onClick={() => setData((p) => ({ ...p, routes: [...p.routes, emptyRoute()] }))}
                                className="flex items-center gap-1 text-[11px] font-bold uppercase text-blue-600 hover:text-blue-700">
                                <Plus size={14} /> Add route
                            </button>
                        </div>
                        <div className="space-y-3">
                            {data.routes.map((route, i) => (
                                <div key={i} className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 relative">
                                    <button type="button" onClick={() => setData((p) => ({ ...p, routes: p.routes.filter((_, idx) => idx !== i) }))}
                                        className="absolute top-3 right-3 text-slate-400 hover:text-red-500">
                                        <X size={16} />
                                    </button>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pr-6">
                                        <Input placeholder="From city" value={route.fromCity} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, routes: p.routes.map((r, idx) => idx === i ? { ...r, fromCity: v } : r) }));
                                        }} className={inputCls} />
                                        <Input placeholder="From state" value={route.fromState} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, routes: p.routes.map((r, idx) => idx === i ? { ...r, fromState: v } : r) }));
                                        }} className={inputCls} />
                                        <Input placeholder="From pincode" value={route.fromPincode} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, routes: p.routes.map((r, idx) => idx === i ? { ...r, fromPincode: v } : r) }));
                                        }} className={inputCls} />
                                        <Input placeholder="To city" value={route.toCity} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, routes: p.routes.map((r, idx) => idx === i ? { ...r, toCity: v } : r) }));
                                        }} className={inputCls} />
                                        <Input placeholder="To state" value={route.toState} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, routes: p.routes.map((r, idx) => idx === i ? { ...r, toState: v } : r) }));
                                        }} className={inputCls} />
                                        <Input placeholder="To pincode" value={route.toPincode} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, routes: p.routes.map((r, idx) => idx === i ? { ...r, toPincode: v } : r) }));
                                        }} className={inputCls} />
                                    </div>
                                    <div className="mt-3">
                                        <ChipToggle size="sm" options={FREQUENCIES} selected={[route.frequency]}
                                            onToggle={(v) => setData((p) => ({ ...p, routes: p.routes.map((r, idx) => idx === i ? { ...r, frequency: v } : r) }))} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </Section>
                )}

                {currentKey === "fleet" && (
                    <Section letter="C" icon={Truck} title="Fleet & vehicle capacity" subtitle="Add each vehicle type separately">
                        <div className="flex items-center justify-between">
                            <p className="text-xs text-slate-500 font-medium max-w-md">
                                Payload and body dimensions vary by vehicle, so add one entry per vehicle type you operate.
                            </p>
                            <button type="button" onClick={() => setData((p) => ({ ...p, fleetVehicles: [...p.fleetVehicles, emptyVehicle()] }))}
                                className="flex items-center gap-1 text-[11px] font-bold uppercase text-blue-600 hover:text-blue-700 shrink-0">
                                <Plus size={14} /> Add vehicle
                            </button>
                        </div>
                        <div className="space-y-4">
                            {data.fleetVehicles.map((v, i) => (
                                <div key={i} className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 relative space-y-3">
                                    <button type="button" onClick={() => setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.filter((_, idx) => idx !== i) }))}
                                        className="absolute top-3 right-3 text-slate-400 hover:text-red-500">
                                        <X size={16} />
                                    </button>
                                    <div>
                                        <Label className={fieldLabel}>Vehicle category</Label>
                                        <ChipToggle size="sm" options={VEHICLE_CATEGORIES} selected={v.vehicleCategory ? [v.vehicleCategory] : []}
                                            onToggle={(val) => setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i ? { ...x, vehicleCategory: val } : x) }))} />
                                    </div>
                                    <div>
                                        <Label className={fieldLabel}>Body type</Label>
                                        <ChipToggle size="sm" options={VEHICLE_BODY_TYPES} selected={v.bodyType ? [v.bodyType] : []}
                                            onToggle={(val) => setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i ? { ...x, bodyType: val } : x) }))} />
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        <div>
                                            <Label className={fieldLabel}>No. of vehicles</Label>
                                            <Input placeholder="e.g. 5" value={v.numberOfVehicles} onChange={(e) => {
                                                const val = e.target.value; setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i ? { ...x, numberOfVehicles: val } : x) }));
                                            }} className={inputCls} />
                                        </div>
                                        <div>
                                            <Label className={fieldLabel}>Max payload</Label>
                                            <Input placeholder="e.g. 1500" value={v.payloadValue} onChange={(e) => {
                                                const val = e.target.value; setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i ? { ...x, payloadValue: val } : x) }));
                                            }} className={inputCls} />
                                        </div>
                                        <div>
                                            <Label className={fieldLabel}>Payload unit</Label>
                                            <ChipToggle size="sm" options={["kg", "tonnes"]} selected={[v.payloadUnit]}
                                                onToggle={(val) => setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i ? { ...x, payloadUnit: val as 'kg' | 'tonnes' } : x) }))} />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className={fieldLabel}>Availability</Label>
                                        <ChipToggle size="sm" options={VEHICLE_AVAILABILITY} selected={v.availability ? [v.availability] : []}
                                            onToggle={(val) => setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i ? { ...x, availability: val } : x) }))} />
                                    </div>
                                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                                        <Input placeholder="Length" value={v.length} onChange={(e) => {
                                            const val = e.target.value; setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i ? { ...x, length: val } : x) }));
                                        }} className={inputCls} />
                                        <Input placeholder="Width" value={v.width} onChange={(e) => {
                                            const val = e.target.value; setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i ? { ...x, width: val } : x) }));
                                        }} className={inputCls} />
                                        <Input placeholder="Height" value={v.height} onChange={(e) => {
                                            const val = e.target.value; setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i ? { ...x, height: val } : x) }));
                                        }} className={inputCls} />
                                        <div className="col-span-2 sm:col-span-2">
                                            <ChipToggle size="sm" options={["cm", "ft", "m"]} selected={[v.dimensionUnit]}
                                                onToggle={(val) => setData((p) => ({ ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i ? { ...x, dimensionUnit: val as 'cm' | 'ft' | 'm' } : x) }))} />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className={fieldLabel}>Special capability</Label>
                                        <ChipToggle size="sm" options={SPECIAL_CAPABILITIES} selected={v.specialCapabilities}
                                            onToggle={(val) => setData((p) => ({
                                                ...p, fleetVehicles: p.fleetVehicles.map((x, idx) => idx === i
                                                    ? { ...x, specialCapabilities: x.specialCapabilities.includes(val) ? x.specialCapabilities.filter((s) => s !== val) : [...x.specialCapabilities, val] }
                                                    : x)
                                            }))} />
                                    </div>
                                </div>
                            ))}
                            {data.fleetVehicles.length === 0 && (
                                <p className="text-xs text-slate-400 font-medium italic">No vehicles added yet.</p>
                            )}
                        </div>
                    </Section>
                )}

                {currentKey === "cargo" && (
                <Section letter="D" icon={Package} title="Cargo types handled" subtitle="What you transport">
                    <div>
                        <Label className={fieldLabel}>What goods do you transport?</Label>
                        <ChipToggle options={CARGO_TYPES} selected={data.cargoTypesHandled} onToggle={(v) => toggleArray("cargoTypesHandled", v)} />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Handling capability</Label>
                        <ChipToggle options={HANDLING_CAPABILITIES} selected={data.handlingCapability} onToggle={(v) => toggleArray("handlingCapability", v)} />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Restrictions / exclusions</Label>
                        <Textarea
                            value={data.restrictions}
                            onChange={(e) => setData((p) => ({ ...p, restrictions: e.target.value }))}
                            placeholder="State any prohibited or unsupported cargo"
                            className={textareaCls}
                        />
                    </div>
                </Section>
                )}

                {currentKey === "handling" && (
                <Section letter="E" icon={MapPin} title="Door-to-door & handling" subtitle="Pickup, delivery, tracking, insurance">
                    <div>
                        <Label className={fieldLabel}>Pickup service</Label>
                        <ChipToggle size="sm" options={PICKUP_SERVICE_OPTIONS} selected={data.pickupService ? [data.pickupService] : []}
                            onToggle={(v) => setData((p) => ({ ...p, pickupService: p.pickupService === v ? "" : v }))} />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Delivery service</Label>
                        <ChipToggle size="sm" options={DELIVERY_SERVICE_OPTIONS} selected={data.deliveryService ? [data.deliveryService] : []}
                            onToggle={(v) => setData((p) => ({ ...p, deliveryService: p.deliveryService === v ? "" : v }))} />
                    </div>
                    <label className="flex items-center gap-3">
                        <Switch checked={data.doorToDoorService} onCheckedChange={(v) => setData((p) => ({ ...p, doorToDoorService: v }))} />
                        <span className="text-xs font-bold text-slate-700">Door-to-door service available</span>
                    </label>
                    {data.doorToDoorService && (
                        <Input
                            value={data.doorToDoorAreas}
                            onChange={(e) => setData((p) => ({ ...p, doorToDoorAreas: e.target.value }))}
                            placeholder="Areas / routes where door-to-door is available"
                            className={inputCls}
                        />
                    )}
                    <div>
                        <Label className={fieldLabel}>Packing service</Label>
                        <ChipToggle size="sm" options={PACKING_SERVICE_OPTIONS} selected={[data.packingService]}
                            onToggle={(v) => setData((p) => ({ ...p, packingService: v }))} />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Loading / unloading</Label>
                        <ChipToggle size="sm" options={LOADING_UNLOADING_OPTIONS} selected={data.loadingUnloading} onToggle={(v) => toggleArray("loadingUnloading", v)} />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Installation / assembly</Label>
                        <ChipToggle size="sm" options={INSTALLATION_OPTIONS} selected={[data.installationAssembly]}
                            onToggle={(v) => setData((p) => ({ ...p, installationAssembly: v }))} />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Proof of delivery</Label>
                        <ChipToggle size="sm" options={PROOF_OF_DELIVERY_OPTIONS} selected={data.proofOfDelivery} onToggle={(v) => toggleArray("proofOfDelivery", v)} />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Tracking</Label>
                        <ChipToggle size="sm" options={TRACKING_OPTIONS} selected={data.tracking} onToggle={(v) => toggleArray("tracking", v)} />
                    </div>
                    <div>
                        <Label className={fieldLabel}>Insurance</Label>
                        <ChipToggle size="sm" options={INSURANCE_OPTIONS} selected={[data.insurance]}
                            onToggle={(v) => setData((p) => ({ ...p, insurance: v }))} />
                    </div>
                    <div className="flex flex-wrap gap-6">
                        <label className="flex items-center gap-3">
                            <Switch checked={data.codAvailable} onCheckedChange={(v) => setData((p) => ({ ...p, codAvailable: v }))} />
                            <span className="text-xs font-bold text-slate-700">COD available</span>
                        </label>
                        <label className="flex items-center gap-3">
                            <Switch checked={data.reverseLogisticsAvailable} onCheckedChange={(v) => setData((p) => ({ ...p, reverseLogisticsAvailable: v }))} />
                            <span className="text-xs font-bold text-slate-700">Reverse logistics / returns</span>
                        </label>
                    </div>
                </Section>
                )}

                {currentKey === "warehouse" && (
                <Section letter="F" icon={Warehouse} title="Warehouse & facilities" subtitle="Only if you offer storage">
                    <label className="flex items-center gap-3">
                        <Switch checked={data.warehouseAvailable} onCheckedChange={(v) => setData((p) => ({ ...p, warehouseAvailable: v }))} />
                        <span className="text-xs font-bold text-slate-700">We offer warehouse / storage</span>
                    </label>
                    {data.warehouseAvailable && (
                        <>
                            <div>
                                <Label className={fieldLabel}>Warehouse type</Label>
                                <ChipToggle options={WAREHOUSE_TYPES} selected={data.warehouseType} onToggle={(v) => toggleArray("warehouseType", v)} />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <Label className={fieldLabel}>Storage capacity</Label>
                                    <Input value={data.storageCapacityValue} onChange={(e) => setData((p) => ({ ...p, storageCapacityValue: e.target.value }))}
                                        placeholder="e.g. 10000" className={inputCls} />
                                </div>
                                <div>
                                    <Label className={fieldLabel}>Unit</Label>
                                    <ChipToggle size="sm" options={STORAGE_CAPACITY_UNITS} selected={data.storageCapacityUnit ? [data.storageCapacityUnit] : []}
                                        onToggle={(v) => setData((p) => ({ ...p, storageCapacityUnit: v }))} />
                                </div>
                            </div>
                            <div>
                                <Label className={fieldLabel}>Facilities</Label>
                                <ChipToggle options={WAREHOUSE_FACILITIES} selected={data.warehouseFacilities} onToggle={(v) => toggleArray("warehouseFacilities", v)} />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <Label className={fieldLabel + " mb-0"}>Warehouse locations</Label>
                                    <button type="button" onClick={() => setData((p) => ({ ...p, warehouseLocations: [...p.warehouseLocations, emptyWarehouseLocation()] }))}
                                        className="flex items-center gap-1 text-[11px] font-bold uppercase text-blue-600 hover:text-blue-700">
                                        <Plus size={14} /> Add location
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {data.warehouseLocations.map((loc, i) => (
                                        <div key={i} className="grid grid-cols-3 gap-2 relative pr-6">
                                            <Input placeholder="City" value={loc.city} onChange={(e) => {
                                                const v = e.target.value; setData((p) => ({ ...p, warehouseLocations: p.warehouseLocations.map((l, idx) => idx === i ? { ...l, city: v } : l) }));
                                            }} className={inputCls} />
                                            <Input placeholder="State" value={loc.state} onChange={(e) => {
                                                const v = e.target.value; setData((p) => ({ ...p, warehouseLocations: p.warehouseLocations.map((l, idx) => idx === i ? { ...l, state: v } : l) }));
                                            }} className={inputCls} />
                                            <Input placeholder="Pincode" value={loc.pincode} onChange={(e) => {
                                                const v = e.target.value; setData((p) => ({ ...p, warehouseLocations: p.warehouseLocations.map((l, idx) => idx === i ? { ...l, pincode: v } : l) }));
                                            }} className={inputCls} />
                                            <button type="button" onClick={() => setData((p) => ({ ...p, warehouseLocations: p.warehouseLocations.filter((_, idx) => idx !== i) }))}
                                                className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500">
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </Section>
                )}

                {currentKey === "pricing" && (
                <Section letter="G" icon={IndianRupee} title="Service pricing" subtitle="Add a rate per service, route or vehicle">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-500 font-medium max-w-md">
                            Add as many rates as you need. Unconfirmed prices are shown to customers as indicative /
                            starting from — never as a final quote.
                        </p>
                        <button type="button" onClick={() => setData((p) => ({ ...p, pricingEntries: [...p.pricingEntries, emptyPricingEntry()] }))}
                            className="flex items-center gap-1 text-[11px] font-bold uppercase text-blue-600 hover:text-blue-700 shrink-0">
                            <Plus size={14} /> Add rate
                        </button>
                    </div>
                    <div className="space-y-4">
                        {data.pricingEntries.map((entry, i) => (
                            <div key={i} className="p-4 rounded-xl bg-blue-50/60 border border-blue-100 relative space-y-3">
                                <button type="button" onClick={() => setData((p) => ({ ...p, pricingEntries: p.pricingEntries.filter((_, idx) => idx !== i) }))}
                                    className="absolute top-3 right-3 text-slate-400 hover:text-red-500">
                                    <X size={16} />
                                </button>
                                <div>
                                    <Label className={fieldLabel}>Service being priced</Label>
                                    <ChipToggle size="sm" options={data.servicesOffered.length ? data.servicesOffered : ["Add services in Section A first"]}
                                        selected={entry.serviceName ? [entry.serviceName] : []}
                                        onToggle={(v) => setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, serviceName: v } : x) }))} />
                                </div>
                                <div>
                                    <Label className={fieldLabel}>Rate type</Label>
                                    <ChipToggle size="sm" options={[...RATE_TYPES]} selected={[entry.rateType]}
                                        onToggle={(v) => setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, rateType: v as any } : x) }))} />
                                </div>
                                <div>
                                    <Label className={fieldLabel}>Pricing unit</Label>
                                    <ChipToggle size="sm" options={PRICING_UNITS} selected={entry.pricingUnit ? [entry.pricingUnit] : []}
                                        onToggle={(v) => setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, pricingUnit: v } : x) }))} />
                                </div>

                                {(entry.rateType === "Fixed price" || entry.rateType === "Starting from") && (
                                    <div>
                                        <Label className={fieldLabel}>Amount (INR)</Label>
                                        <Input type="number" value={entry.amount} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, amount: v } : x) }));
                                        }} className={inputCls} />
                                    </div>
                                )}
                                {entry.rateType === "Price range" && (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <Label className={fieldLabel}>Minimum (INR)</Label>
                                            <Input type="number" value={entry.minPrice} onChange={(e) => {
                                                const v = e.target.value; setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, minPrice: v } : x) }));
                                            }} className={inputCls} />
                                        </div>
                                        <div>
                                            <Label className={fieldLabel}>Maximum (INR)</Label>
                                            <Input type="number" value={entry.maxPrice} onChange={(e) => {
                                                const v = e.target.value; setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, maxPrice: v } : x) }));
                                            }} className={inputCls} />
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <Label className={fieldLabel}>Minimum charge (optional)</Label>
                                        <Input type="number" value={entry.minimumCharge} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, minimumCharge: v } : x) }));
                                        }} className={inputCls} />
                                    </div>
                                    <div>
                                        <Label className={fieldLabel}>Min. quantity / weight (optional)</Label>
                                        <Input value={entry.minimumQuantityValue} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, minimumQuantityValue: v } : x) }));
                                        }} placeholder="e.g. 50 kg" className={inputCls} />
                                    </div>
                                </div>

                                <div>
                                    <Label className={fieldLabel}>Included services</Label>
                                    <ChipToggle size="sm" options={INCLUDED_SERVICES_OPTIONS} selected={entry.includedServices}
                                        onToggle={(v) => setData((p) => ({
                                            ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i
                                                ? { ...x, includedServices: x.includedServices.includes(v) ? x.includedServices.filter((s) => s !== v) : [...x.includedServices, v] }
                                                : x)
                                        }))} />
                                </div>
                                <div>
                                    <Label className={fieldLabel}>Excluded / extra charges</Label>
                                    <ChipToggle size="sm" options={EXCLUDED_CHARGES_OPTIONS} selected={entry.excludedExtraCharges}
                                        onToggle={(v) => setData((p) => ({
                                            ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i
                                                ? { ...x, excludedExtraCharges: x.excludedExtraCharges.includes(v) ? x.excludedExtraCharges.filter((s) => s !== v) : [...x.excludedExtraCharges, v] }
                                                : x)
                                        }))} />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <Label className={fieldLabel}>Valid from (optional)</Label>
                                        <Input type="date" value={entry.validFrom} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, validFrom: v } : x) }));
                                        }} className={inputCls} />
                                    </div>
                                    <div>
                                        <Label className={fieldLabel}>Valid until (blank = ongoing)</Label>
                                        <Input type="date" value={entry.validUntil} onChange={(e) => {
                                            const v = e.target.value; setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, validUntil: v } : x) }));
                                        }} className={inputCls} />
                                    </div>
                                </div>
                                <div>
                                    <Label className={fieldLabel}>Notes</Label>
                                    <Textarea value={entry.notes} onChange={(e) => {
                                        const v = e.target.value; setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, notes: v } : x) }));
                                    }} placeholder="e.g. subject to dimensions, access, tolls, fuel and availability" className={textareaCls} />
                                </div>
                                <label className="flex items-center gap-3">
                                    <Switch checked={entry.status === "active"} onCheckedChange={(v) => setData((p) => ({ ...p, pricingEntries: p.pricingEntries.map((x, idx) => idx === i ? { ...x, status: v ? "active" : "unavailable" } : x) }))} />
                                    <span className="text-xs font-bold text-slate-700">Rate currently active</span>
                                </label>
                            </div>
                        ))}
                        {data.pricingEntries.length === 0 && (
                            <p className="text-xs text-slate-400 font-medium italic">No pricing entries yet — customers will see "Request a quote".</p>
                        )}
                    </div>
                </Section>
                )}
            </AnimatePresence>

            <div className="mt-8 flex items-center justify-between gap-3">
                <Button
                    type="button"
                    variant="outline"
                    onClick={goPrev}
                    disabled={isFirstStep}
                    className="rounded-xl px-5 sm:px-8 h-12 bg-white border-slate-300 text-slate-600 font-black text-xs uppercase tracking-wider shadow-sm disabled:opacity-40"
                >
                    <ChevronLeft className="w-4 h-4 mr-1" /> Prev
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    disabled={saving || submitting}
                    onClick={() => save(false)}
                    className="rounded-xl px-4 sm:px-6 h-12 bg-white border-slate-300 text-slate-600 font-black text-xs uppercase tracking-wider shadow-sm hidden sm:inline-flex"
                >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Save draft
                </Button>

                {isLastStep ? (
                    <Button
                        type="button"
                        disabled={saving || submitting}
                        onClick={() => save(true)}
                        className="rounded-xl px-5 sm:px-8 h-12 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider shadow-md shadow-blue-600/30"
                    >
                        {submitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle2 className="w-4 h-4 mr-2" />}
                        Publish listing
                    </Button>
                ) : (
                    <Button
                        type="button"
                        onClick={goNext}
                        className="rounded-xl px-5 sm:px-8 h-12 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wider shadow-md shadow-blue-600/30"
                    >
                        Next <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                )}
            </div>
            <button
                type="button"
                onClick={() => save(false)}
                disabled={saving || submitting}
                className="sm:hidden w-full mt-3 h-11 rounded-xl bg-white border border-slate-300 text-slate-600 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2"
            >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save draft
            </button>
        </main>
    );
}
