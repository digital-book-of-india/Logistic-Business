"use client";

import Image from "next/image";
import Link from "next/link";
import { Truck, MapPin, ShieldCheck, Navigation, PackageCheck, BadgeCheck, ArrowRight } from "lucide-react";

export type LogisticsListingCard = {
    businessId: string;
    businessName: string;
    brandName?: string;
    city?: string;
    state?: string;
    coverImage?: string | null;
    isVerified?: boolean;
    approvalStatus?: string;
    servicesOffered?: string[];
    otherService?: string;
    modesSupported?: string[];
    operatingModel?: string;
    shipmentTypeAccepted?: string[];
    serviceCoverage?: string[];
    internationalCoverage?: {
        countries?: string[];
        exportSupport?: boolean;
        importSupport?: boolean;
        crossBorder?: boolean;
        customsSupport?: boolean;
    };
    routes?: { fromCity?: string; fromState?: string; toCity?: string; toState?: string; frequency?: string }[];
    cargoTypesHandled?: string[];
    handlingCapability?: string[];
    restrictions?: string;
    pickupService?: string;
    deliveryService?: string;
    doorToDoorService?: boolean;
    doorToDoorAreas?: string;
    packingService?: string;
    loadingUnloading?: string[];
    installationAssembly?: string;
    tracking?: string[];
    insurance?: string;
    proofOfDelivery?: string[];
    codAvailable?: boolean;
    reverseLogisticsAvailable?: boolean;
    fleetVehicleCount?: number;
    vehicleCategories?: string[];
    fleetVehicles?: {
        vehicleCategory?: string; bodyType?: string; numberOfVehicles?: number | null;
        payloadValue?: number; payloadUnit?: string; availability?: string; specialCapabilities?: string[];
    }[];
    warehouseAvailable?: boolean;
    warehouseType?: string[];
    storageCapacityValue?: number;
    storageCapacityUnit?: string;
    warehouseFacilities?: string[];
    warehouseLocations?: { city?: string; state?: string; pincode?: string }[];
    pricingEntries?: any[];
    profileStatus?: string;
};

// The cheapest / most representative indicative rate to show on the card.
// Pricing is always labelled indicative — never shown as a final quote
// (per the Pincode Partner Logistics Forms & Pricing Specification safeguards).
export const pricingHeadline = (entries: any[] = []) => {
    if (!entries.length) return { label: "Request a quote", detail: null as string | null };
    const withAmount = entries.find((e) => e.rateType === "Fixed price" || e.rateType === "Starting from");
    if (withAmount?.amount) {
        const prefix = withAmount.rateType === "Starting from" ? "Starting from " : "";
        return { label: `${prefix}₹${withAmount.amount}`, detail: withAmount.pricingUnit || null };
    }
    const range = entries.find((e) => e.rateType === "Price range" && e.minPrice && e.maxPrice);
    if (range) return { label: `₹${range.minPrice}–₹${range.maxPrice}`, detail: `${range.pricingUnit || ""} (indicative)` };
    return { label: "Request a quote", detail: null };
};

export default function LogisticsPartnerCard({ data, pendingBadge }: { data: LogisticsListingCard; pendingBadge?: boolean }) {
    const price = pricingHeadline(data.pricingEntries);
    const topServices = (data.servicesOffered || []).slice(0, 3);
    const extraServices = Math.max((data.servicesOffered || []).length - topServices.length, 0);

    return (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
            <div className="relative h-32 bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center">
                {data.coverImage ? (
                    <Image
                        src={data.coverImage.startsWith("http") ? data.coverImage : `${(process.env.NEXT_PUBLIC_API_URL || "").replace("/api", "")}/${data.coverImage}`}
                        alt={data.businessName}
                        fill
                        className="object-cover"
                    />
                ) : (
                    <Truck className="text-blue-300" size={40} />
                )}
                {pendingBadge && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wider shadow">
                        Pending review
                    </span>
                )}
            </div>

            <div className="p-5 space-y-4">
                <div>
                    <div className="flex items-center gap-1.5">
                        <h3 className="font-black text-slate-900 text-base truncate">{data.brandName || data.businessName}</h3>
                        {data.isVerified && <BadgeCheck size={16} className="text-blue-600 shrink-0" />}
                    </div>
                    {(data.city || data.state) && (
                        <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                            <MapPin size={12} /> {[data.city, data.state].filter(Boolean).join(", ")}
                        </p>
                    )}
                </div>

                {topServices.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {topServices.map((s) => (
                            <span key={s} className="px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wide">
                                {s}
                            </span>
                        ))}
                        {extraServices > 0 && (
                            <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 text-[10px] font-bold uppercase tracking-wide">
                                +{extraServices} more
                            </span>
                        )}
                    </div>
                )}

                <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 font-semibold">
                    {(data.serviceCoverage || []).length > 0 && (
                        <span className="flex items-center gap-1"><Navigation size={12} /> {data.serviceCoverage!.join(" / ")}</span>
                    )}
                    {data.doorToDoorService && <span className="flex items-center gap-1"><PackageCheck size={12} /> Door-to-door</span>}
                    {data.insurance === "Transit insurance available" && <span className="flex items-center gap-1"><ShieldCheck size={12} /> Insured</span>}
                </div>

                <div className="flex items-end justify-between pt-3 border-t border-slate-100">
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{price.detail ? "Indicative rate" : "Pricing"}</p>
                        <p className="text-sm font-black text-slate-900">{price.label}{price.detail ? <span className="text-slate-400 font-semibold"> / {price.detail}</span> : null}</p>
                    </div>
                    <Link
                        href={`/business/${data.businessId}`}
                        className="flex items-center gap-1 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-black uppercase tracking-wider transition-colors"
                    >
                        View <ArrowRight size={13} />
                    </Link>
                </div>
            </div>
        </div>
    );
}
