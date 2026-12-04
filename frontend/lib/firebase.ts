import type { FirebaseApp } from "firebase/app";
import type { Messaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Everything below is resolved lazily. getMessaging() throws on browsers without
// the Push API (all of iOS WebKit outside an installed PWA), so a module-scope
// call would break the whole page bundle there. isSupported() gates it, and the
// dynamic imports keep firebase out of the initial chunk entirely.
let messagingPromise: Promise<Messaging | null> | null = null;

const getApp = async (): Promise<FirebaseApp> => {
  const { initializeApp, getApps, getApp: getExistingApp } = await import("firebase/app");
  return getApps().length > 0 ? getExistingApp() : initializeApp(firebaseConfig);
};

const getMessagingIfSupported = (): Promise<Messaging | null> => {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!messagingPromise) {
    messagingPromise = (async () => {
      const { getMessaging, isSupported } = await import("firebase/messaging");
      if (!(await isSupported())) return null;
      return getMessaging(await getApp());
    })().catch(() => null);
  }
  return messagingPromise;
};

export const requestForToken = async () => {
  const messaging = await getMessagingIfSupported();
  if (!messaging) return;
  if (!("serviceWorker" in navigator)) return;

  try {
    const swUrl = `/firebase-messaging-sw.js?apiKey=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}&projectId=${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}&messagingSenderId=${process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID}&appId=${process.env.NEXT_PUBLIC_FIREBASE_APP_ID}`;
    await navigator.serviceWorker.register(swUrl);

    const { getToken } = await import("firebase/messaging");
    const currentToken = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    });

    if (!currentToken) return;

    const apiBase = process.env.NEXT_PUBLIC_API_URL;
    const token = localStorage.getItem('userToken') || localStorage.getItem('businessToken');

    if (token) {
      try {
        await fetch(`${apiBase}/notifications/register-token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ token: currentToken, deviceType: 'web' })
        });
      } catch (regErr) {

      }
    }

    return currentToken;
  } catch (err) {

  }
};

export const onMessageListener = () =>
  new Promise(async (resolve) => {
    const messaging = await getMessagingIfSupported();
    if (!messaging) return;
    const { onMessage } = await import("firebase/messaging");
    onMessage(messaging, (payload) => {
      resolve(payload);
    });
  });
