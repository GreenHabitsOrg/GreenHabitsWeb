"use client";
// Returns the FCM Messaging instance only in browser environments.
// Returns null in SSR/Node context to prevent "messaging is not supported" errors.
import { getMessaging, getToken, isSupported } from "firebase/messaging";
import app from "./firebase";

export async function getFCMToken(): Promise<string | null> {
  try {
    const supported = await isSupported();
    if (!supported) return null;
    const messaging = getMessaging(app);
    const token = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    });
    return token || null;
  } catch {
    return null;
  }
}
