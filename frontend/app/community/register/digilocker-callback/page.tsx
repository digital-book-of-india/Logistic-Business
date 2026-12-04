import type { Metadata } from "next";
import DigilockerCallbackClient from "./DigilockerCallbackClient";

import { SITE_URL } from "@/lib/schema";

export const metadata: Metadata = {
    title: "DigiLocker Callback",
    description: "Processing DigiLocker verification for Digital Book of India registration.",
    alternates: { canonical: `${SITE_URL}/community/register/digilocker-callback` },
    robots: { index: false, follow: false },
};

export default function DigiLockerCallback() {
    return <DigilockerCallbackClient />;
}
