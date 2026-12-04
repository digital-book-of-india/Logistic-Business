import type { Metadata } from "next";
import LogisticsRegisterClient from "./LogisticsRegisterClient";

export const metadata: Metadata = {
    title: "Logistics Partner Profile",
    description: "Complete your Logistics Partner profile on Digital Book of India.",
    robots: { index: false, follow: true },
};

export default function LogisticsRegisterPage() {
    return <LogisticsRegisterClient />;
}
