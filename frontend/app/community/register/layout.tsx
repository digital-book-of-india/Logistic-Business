import type { Metadata } from "next";

// The community registration flow (and its DigiLocker callback) is a private
// form journey — never a search landing page. It's already disallowed in
// robots.txt; this adds an explicit noindex so the URL can't be indexed even
// if it gets linked externally.
export const metadata: Metadata = {
    robots: { index: false, follow: false },
};

export default function CommunityRegisterLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}
