import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Canonical host matches metadataBase / SITE_URL used across all metadata + sitemap.
const CANONICAL_HOST = "digitalbookofindia.com";
const WWW_HOST = "www.digitalbookofindia.com";
const PRODUCTION_HOSTS = new Set([CANONICAL_HOST, WWW_HOST]);

// Best-effort canonicalization at the app layer (www + https).
export function middleware(request: NextRequest) {
    const host = request.headers.get("host") || "";
    const hostname = host.split(":")[0];

    if (!PRODUCTION_HOSTS.has(hostname)) {
        return NextResponse.next();
    }

    const proto = request.headers.get("x-forwarded-proto");
    const isWwwHost = hostname === WWW_HOST;
    const isInsecure = proto === "http";

    if (isWwwHost || isInsecure) {
        const { pathname, search } = request.nextUrl;
        const target = `https://${CANONICAL_HOST}${pathname}${search}`;
        return NextResponse.redirect(target, 308);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/((?!_next/static|_next/image|assets|favicon.ico).*)",
    ],
};
