// Scripts for firebase messaging
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
// Extract query parameters to get the config
const urlParams = new URLSearchParams(location.search);
firebase.initializeApp({
  apiKey: urlParams.get("apiKey"),
  authDomain: urlParams.get("projectId") + ".firebaseapp.com",
  projectId: urlParams.get("projectId"),
  storageBucket: urlParams.get("projectId") + ".firebasestorage.app",
  messagingSenderId: urlParams.get("messagingSenderId"),
  appId: urlParams.get("appId")
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/favicon.ico',
    data: payload.data
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
