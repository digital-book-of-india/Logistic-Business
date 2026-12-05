import type { Metadata } from "next";
import NearbyMapClient from "./NearbyMapClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Nearby Map",
    description:
        "Discover verified transporters, courier partners, warehouses and fleet operators near you with Pincode Partner's interactive 3D map view for real-time logistics partner exploration.",
    alternates: { canonical: `${SITE_URL}/nearby-map` },
};

export default function NearbyMapPage() {
    return <NearbyMapClient />;
}
