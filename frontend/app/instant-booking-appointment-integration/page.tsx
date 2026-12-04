import type { Metadata } from "next";
import InstantBookingAppointmentIntegrationClient from "./InstantBookingAppointmentIntegrationClient";

import { SITE_URL } from "@/lib/schema";
import { fetchPublicData } from "@/lib/server-data";

export const metadata: Metadata = {
    title: "Instant Booking/Appointment Integration",
    description:
        "In the fast-moving economy of 2026, the gap between \"I want this\" and \"I have this\" must be zero. Instant Booking & Appointment Integration turns your digita...",
    alternates: { canonical: `${SITE_URL}/instant-booking-appointment-integration` },
};

export default async function InstantBookingAppointmentIntegrationPage() {
    const detail = await fetchPublicData("/page-details/69c3983a6fba14f12d57a670");
    return <InstantBookingAppointmentIntegrationClient initialDetail={detail} />;
}
