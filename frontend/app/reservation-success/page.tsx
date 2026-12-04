import type { Metadata } from "next";
import ReservationSuccessClient from "./ReservationSuccessClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Reservation Confirmed",
    description: "Your reservation on Digital Book of India has been confirmed.",
    alternates: { canonical: `${SITE_URL}/reservation-success` },
    robots: { index: false, follow: false },
};

export default function ReservationSuccessPage() {
    return <ReservationSuccessClient />;
}
