import type { Metadata } from "next";
import UpcomingBoardClient from "./UpcomingBoardClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "Upcoming Features",
    description:
        "Preview upcoming Digital Book of India features, including business growth tools, pre-booking, zone-based sales, and government tender alerts.",
    alternates: { canonical: `${SITE_URL}/upcoming-board` },
};

export default function UpcomingBoardPage() {
    return <UpcomingBoardClient />;
}
