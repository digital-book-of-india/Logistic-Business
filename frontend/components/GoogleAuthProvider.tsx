"use client";

import { GoogleOAuthProvider } from "@react-oauth/google";
import { ReactNode, useEffect, useState } from "react";

export default function GoogleAuthProviderWrapper({ children }: { children: ReactNode }) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
  const [ready, setReady] = useState(false);

  // GoogleOAuthProvider loads the accounts.google.com/gsi/client script as soon
  // as it mounts, on every page, whether or not the visitor ever sees a Google
  // Sign-In button (98.5KB, 84% unused per Lighthouse). Children render
  // immediately either way — only the provider (and its script) is deferred
  // until the browser is idle, same pattern already used for the hero globe.
  useEffect(() => {
    if (!clientId) return;
    const start = () => {
      setReady(true);
      ['mousemove', 'scroll', 'keydown', 'click', 'touchstart'].forEach((event) => {
        window.removeEventListener(event, start);
      });
    };
    
    // Bind interaction events
    ['mousemove', 'scroll', 'keydown', 'click', 'touchstart'].forEach((event) => {
      window.addEventListener(event, start, { once: true });
    });

    // Fallback if no interaction after 5 seconds
    const id = setTimeout(start, 5000);

    return () => {
      clearTimeout(id);
      ['mousemove', 'scroll', 'keydown', 'click', 'touchstart'].forEach((event) => {
        window.removeEventListener(event, start);
      });
    };
  }, [clientId]);

  if (!clientId || !ready) {
    return <>{children}</>;
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      {children}
    </GoogleOAuthProvider>
  );
}
