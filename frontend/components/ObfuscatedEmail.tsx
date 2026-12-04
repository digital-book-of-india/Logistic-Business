"use client";

import { useEffect, useState } from "react";

// The visible text uses an HTML entity for "@" (decoded identically by every browser
// and screen reader) so no raw "name@domain" pattern ever sits in the page source for
// spam-harvesting bots to regex-scrape. A static href="mailto:user@domain" in the
// server-rendered markup would defeat this, so the real mailto: href is only attached
// after the component mounts in the browser (useEffect never runs during server
// rendering) — the initial HTML document still has no href at all. Using a genuine
// <a href="mailto:..."> once mounted (instead of a fake href plus a click handler that
// manually sets window.location.href) is also more reliable: it works with middle-click,
// right-click "copy email address", Ctrl/Cmd+click to open in a new tab, and every other
// native anchor behavior, none of which a synthetic click handler reproduces correctly.
export default function ObfuscatedEmail({ user, domain, className }: { user: string; domain: string; className?: string }) {
    const [href, setHref] = useState<string | undefined>(undefined);

    useEffect(() => {
        setHref(`mailto:${user}@${domain}`);
    }, [user, domain]);

    const obfuscatedDisplay = `${user}&#64;${domain}`;
    return (
        <a
            href={href}
            className={className}
            dangerouslySetInnerHTML={{ __html: obfuscatedDisplay }}
        />
    );
}
