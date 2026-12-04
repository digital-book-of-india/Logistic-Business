"use client";

import {
    Truck, ShieldCheck, PackageCheck, Navigation, Warehouse, Globe2, Package, IndianRupee,
    CheckCircle2, MapPinned, ArrowRight, Boxes, MapPin, RotateCcw, Wallet, ClipboardList,
} from "lucide-react";
import { useState } from "react";
import LoginRequiredDialog from "@/components/LoginRequiredDialog";
import { useAuth } from "@/hooks/useAuth";
import type { LogisticsListingCard } from "@/components/logistics/LogisticsPartnerCard";

// Full logistics details, shown right inside the normal business listing page
// (no separate page to open).
const rateLabel = (p: any) => {
    if (p.rateType === "Fixed price") return `₹${p.amount}`;
    if (p.rateType === "Starting from") return `₹${p.amount}`;
    if (p.rateType === "Price range") return `₹${p.minPrice} – ₹${p.minPrice === p.maxPrice ? "" : p.maxPrice}`;
    return "Request a quote";
};
const rateNote = (p: any) => {
    if (p.rateType === "Starting from") return "Starting from";
    if (p.rateType === "Fixed price") return "Fixed price";
    if (p.rateType === "Price range") return "Price range";
    return "On request";
};

function Block({ icon: Icon, title, children }: { icon: any; title: string; children: React.ReactNode }) {
    return (
        <section>
            <h4 className="mb-3 flex items-center gap-2.5 text-[13px] font-bold uppercase tracking-wider text-[#0d1d3a]">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563eb]/10 text-[#2563eb]">
                    <Icon size={15} />
                </span>
                {title}
            </h4>
            {children}
        </section>
    );
}

function Chips({ items, tone = "light" }: { items: string[]; tone?: "light" | "dark" }) {
    return (
        <div className="flex flex-wrap gap-2">
            {items.map((s) => (
                <span
                    key={s}
                    className={
                        tone === "dark"
                            ? "rounded-full bg-[#0d1d3a] px-4 py-1.5 text-[12px] font-bold text-white"
                            : "rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-[12px] font-bold text-blue-700"
                    }
                >
                    {s}
                </span>
            ))}
        </div>
    );
}

export default function LogisticsProfileDetails({ data }: { data: LogisticsListingCard }) {
    const { isLoggedIn, loading: authLoading } = useAuth();
    const [loginOpen, setLoginOpen] = useState(false);

    // "Request a quote" needs a login: logged-out visitors get a login popup (and come back to
    // this listing's enquiry form after signing in); logged-in ones scroll to the form.
    const goToEnquiry = () => {
        if (authLoading) return;
        if (!isLoggedIn) {
            setLoginOpen(true);
            return;
        }
        document.getElementById("enquiry")?.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    const services = data.servicesOffered || [];
    const coverage = data.serviceCoverage || [];
    const vehicles = data.vehicleCategories || [];
    const fleetVehicles = data.fleetVehicles || [];
    const pricing = data.pricingEntries || [];
    const fleetCount = data.fleetVehicleCount || vehicles.length;
    const shipmentTypes = data.shipmentTypeAccepted || [];
    const cargoTypes = data.cargoTypesHandled || [];
    const handling = data.handlingCapability || [];
    const intl = data.internationalCoverage;
    const hasIntl = coverage.includes("International") && intl;
    const intlBadges = [
        intl?.exportSupport && "Export",
        intl?.importSupport && "Import",
        intl?.crossBorder && "Cross-border",
        intl?.customsSupport && "Customs support",
    ].filter(Boolean) as string[];
    const warehouseLocations = data.warehouseLocations || [];
    const warehouseFacilities = data.warehouseFacilities || [];
    const warehouseType = data.warehouseType || [];

    const badges = [
        data.doorToDoorService && { icon: PackageCheck, label: "Door-to-door" },
        data.insurance && data.insurance !== "Not available" && { icon: ShieldCheck, label: data.insurance === "Transit insurance available" ? "Insured transit" : data.insurance },
        data.warehouseAvailable && { icon: Warehouse, label: "Warehousing" },
        (data.tracking || []).filter((t) => t !== "Not available").length > 0 && { icon: Navigation, label: (data.tracking || []).filter((t) => t !== "Not available").join(" · ") },
        data.codAvailable && { icon: Wallet, label: "COD available" },
        data.reverseLogisticsAvailable && { icon: RotateCcw, label: "Returns / reverse logistics" },
    ].filter(Boolean) as { icon: any; label: string }[];

    const stats = [
        services.length > 0 && { icon: Truck, value: String(services.length), label: services.length === 1 ? "Service" : "Services" },
        coverage.length > 0 && { icon: MapPinned, value: coverage.join(" · "), label: "Coverage" },
        fleetCount > 0 && { icon: Package, value: String(fleetCount), label: fleetCount === 1 ? "Vehicle" : "Vehicles" },
    ].filter(Boolean) as { icon: any; value: string; label: string }[];

    // Pickup/delivery/handling facts shown as a simple label-value list
    const handlingFacts: { label: string; value: string }[] = [
        data.pickupService ? { label: "Pickup", value: data.pickupService } : null,
        data.deliveryService ? { label: "Delivery", value: data.deliveryService } : null,
        data.doorToDoorService && data.doorToDoorAreas ? { label: "Door-to-door areas", value: data.doorToDoorAreas } : null,
        data.packingService && data.packingService !== "Not provided" ? { label: "Packing", value: data.packingService } : null,
        (data.loadingUnloading || []).length > 0 && !(data.loadingUnloading || []).every((v) => v === "Not provided") ? { label: "Loading / unloading", value: (data.loadingUnloading || []).join(", ") } : null,
        data.installationAssembly && data.installationAssembly !== "Not available" ? { label: "Installation / assembly", value: data.installationAssembly } : null,
        (data.proofOfDelivery || []).filter((v) => v !== "Not available").length > 0 ? { label: "Proof of delivery", value: (data.proofOfDelivery || []).filter((v) => v !== "Not available").join(", ") } : null,
    ].filter(Boolean) as { label: string; value: string }[];

    return (
        <div className="space-y-7">
            <LoginRequiredDialog
                open={loginOpen}
                onOpenChange={setLoginOpen}
                redirectTo={typeof window !== "undefined" ? `${window.location.pathname}#enquiry` : "/"}
                message="Please login to continue. You need an account to request a quote."
            />
            {/* Highlight tiles */}
            {stats.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {stats.map((s) => (
                        <div
                            key={s.label}
                            className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-3.5"
                        >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563eb] text-white shadow-md shadow-blue-600/25">
                                <s.icon size={18} />
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold leading-tight text-[#0d1d3a]">{s.value}</p>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{s.label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Trust badges */}
            {badges.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {badges.map((b) => (
                        <span
                            key={b.label}
                            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-100"
                        >
                            <b.icon size={14} /> {b.label}
                        </span>
                    ))}
                </div>
            )}

            {services.length > 0 && (
                <Block icon={Truck} title="Services offered">
                    <div className="grid gap-2 sm:grid-cols-2">
                        {services.map((s) => (
                            <div
                                key={s}
                                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] font-bold text-[#0d1d3a] transition-colors hover:border-blue-200 hover:bg-blue-50/50"
                            >
                                <CheckCircle2 size={16} className="shrink-0 text-[#2563eb]" />
                                <span className="truncate">{s}</span>
                            </div>
                        ))}
                    </div>
                    {data.otherService && (
                        <p className="mt-2 text-[12px] font-medium text-slate-500">Also offers: {data.otherService}</p>
                    )}
                </Block>
            )}

            {shipmentTypes.length > 0 && (
                <Block icon={Boxes} title="Shipment types accepted">
                    <Chips items={shipmentTypes} />
                </Block>
            )}

            {coverage.length > 0 && (
                <Block icon={Globe2} title="Coverage">
                    <Chips items={coverage} tone="dark" />
                    {hasIntl && (
                        <div className="mt-3 space-y-2">
                            {(intl?.countries || []).length > 0 && (
                                <p className="text-[12px] font-semibold text-slate-600">
                                    Countries served: {(intl?.countries || []).join(", ")}
                                </p>
                            )}
                            {intlBadges.length > 0 && <Chips items={intlBadges} />}
                        </div>
                    )}
                </Block>
            )}

            {(cargoTypes.length > 0 || handling.length > 0 || data.restrictions) && (
                <Block icon={Package} title="Cargo & handling">
                    {cargoTypes.length > 0 && (
                        <div className="mb-3">
                            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Cargo types handled</p>
                            <Chips items={cargoTypes} />
                        </div>
                    )}
                    {handling.length > 0 && (
                        <div className="mb-3">
                            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Handling capability</p>
                            <Chips items={handling} />
                        </div>
                    )}
                    {data.restrictions && (
                        <p className="rounded-xl border border-amber-100 bg-amber-50 px-3.5 py-2.5 text-[12px] font-semibold text-amber-800">
                            {data.restrictions}
                        </p>
                    )}
                </Block>
            )}

            {vehicles.length > 0 && (
                <Block icon={Package} title="Fleet">
                    {fleetVehicles.length > 0 ? (
                        <div className="grid gap-2.5 sm:grid-cols-2">
                            {fleetVehicles.map((v, i) => (
                                <div key={i} className="rounded-xl border border-blue-100 bg-blue-50/40 p-3.5">
                                    <p className="text-[13px] font-bold text-[#0d1d3a]">{v.vehicleCategory || "Vehicle"}</p>
                                    <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                                        {[v.bodyType, v.availability].filter(Boolean).join(" · ")}
                                    </p>
                                    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] font-bold text-blue-700">
                                        {typeof v.numberOfVehicles === "number" && <span>{v.numberOfVehicles} vehicle{v.numberOfVehicles === 1 ? "" : "s"}</span>}
                                        {v.payloadValue ? <span>Payload up to {v.payloadValue} {v.payloadUnit || "kg"}</span> : null}
                                    </div>
                                    {(v.specialCapabilities || []).length > 0 && (
                                        <div className="mt-1.5">
                                            <Chips items={v.specialCapabilities || []} />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <Chips items={vehicles} />
                    )}
                </Block>
            )}

            {handlingFacts.length > 0 && (
                <Block icon={ClipboardList} title="Pickup, delivery & handling">
                    <div className="overflow-hidden rounded-2xl border border-slate-200">
                        {handlingFacts.map((f, i) => (
                            <div key={f.label} className={`flex items-start justify-between gap-3 bg-white px-4 py-3 ${i < handlingFacts.length - 1 ? "border-b border-slate-100" : ""}`}>
                                <span className="text-[12px] font-bold uppercase tracking-wide text-slate-400">{f.label}</span>
                                <span className="text-right text-[13px] font-bold text-[#0d1d3a]">{f.value}</span>
                            </div>
                        ))}
                    </div>
                </Block>
            )}

            {data.warehouseAvailable && (warehouseType.length > 0 || warehouseFacilities.length > 0 || warehouseLocations.length > 0 || data.storageCapacityValue) && (
                <Block icon={Warehouse} title="Warehouse & storage">
                    <div className="space-y-3">
                        {warehouseType.length > 0 && <Chips items={warehouseType} />}
                        {data.storageCapacityValue && (
                            <p className="text-[13px] font-bold text-[#0d1d3a]">
                                Capacity: {data.storageCapacityValue.toLocaleString("en-IN")} {data.storageCapacityUnit || ""}
                            </p>
                        )}
                        {warehouseFacilities.length > 0 && <Chips items={warehouseFacilities} />}
                        {warehouseLocations.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {warehouseLocations.map((l, i) => (
                                    <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-[12px] font-bold text-slate-700">
                                        <MapPin size={12} className="text-[#2563eb]" /> {[l.city, l.state].filter(Boolean).join(", ")}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </Block>
            )}

            <Block icon={IndianRupee} title="Indicative pricing">
                {pricing.length > 0 ? (
                    <div className="overflow-hidden rounded-2xl border border-slate-200">
                        {pricing.map((p: any, i: number) => {
                            const onRequest = rateNote(p) === "On request";
                            const extras: string[] = [
                                p.minimumCharge ? `Min. charge ₹${p.minimumCharge}` : "",
                                p.minimumQuantityValue ? `Min. qty ${p.minimumQuantityValue}${p.minimumQuantityUnit ? ` ${p.minimumQuantityUnit}` : ""}` : "",
                            ].filter(Boolean);
                            return (
                                <div key={i} className="border-b border-slate-100 bg-white px-4 py-3.5 last:border-b-0">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-[#0d1d3a]">{p.serviceName || "Service"}</p>
                                            {p.pricingUnit && (
                                                <p className="text-[11px] font-semibold text-slate-400">{p.pricingUnit}</p>
                                            )}
                                        </div>
                                        {onRequest ? (
                                            <button
                                                type="button"
                                                onClick={goToEnquiry}
                                                className="inline-flex shrink-0 cursor-pointer select-none items-center gap-1.5 rounded-full bg-[#2563eb] px-4 py-2 text-[11px] font-bold uppercase tracking-wide text-white shadow-md shadow-blue-600/25 transition-colors hover:bg-[#1d4ed8] active:scale-95"
                                            >
                                                Request a quote <ArrowRight size={13} />
                                            </button>
                                        ) : (
                                            <div className="shrink-0 text-right">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{rateNote(p)}</p>
                                                <p className="text-base font-bold text-[#2563eb]">{rateLabel(p)}</p>
                                            </div>
                                        )}
                                    </div>
                                    {extras.length > 0 && (
                                        <p className="mt-1.5 text-[11px] font-semibold text-slate-500">{extras.join(" · ")}</p>
                                    )}
                                    {(p.includedServices || []).length > 0 && (
                                        <p className="mt-1.5 text-[11px] font-semibold text-emerald-700">Includes: {p.includedServices.join(", ")}</p>
                                    )}
                                    {(p.excludedExtraCharges || []).length > 0 && (
                                        <p className="mt-1 text-[11px] font-semibold text-amber-700">Extra charges: {p.excludedExtraCharges.join(", ")}</p>
                                    )}
                                    {p.notes && <p className="mt-1.5 text-[11px] font-medium text-slate-400">{p.notes}</p>}
                                </div>
                            );
                        })}
                        <p className="bg-slate-50 px-4 py-2 text-[11px] font-medium text-slate-400">
                            Rates are indicative, not a final quote.
                        </p>
                    </div>
                ) : (
                    <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">
                        No published rates yet. Contact this business for a quote.
                    </p>
                )}
            </Block>
        </div>
    );
}
