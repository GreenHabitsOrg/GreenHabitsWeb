"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import type { User } from "firebase/auth";
import { doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { onAuthChange } from "../services/auth-service";
import { db } from "../firebase";
import { getFCMToken } from "../firebase-messaging";
import type { UserProfile, UserRole } from "@/types/types";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  role: UserRole | null;
  profileError: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  role: null,
  profileError: false,
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<UserRole | null>(null);
  const [profileError, setProfileError] = useState(false);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthChange((firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      setUser(firebaseUser);

      if (firebaseUser) {
        unsubProfile = onSnapshot(
          doc(db, "users", firebaseUser.uid),
          (snap) => {
            if (snap.exists()) {
              setUserProfile({ uid: snap.id, ...snap.data() } as UserProfile);
              setRole((snap.data().role as UserRole) ?? "user");
            } else {
              setUserProfile(null);
              setRole(null);
            }
            setProfileError(false);
            setLoading(false);
          },
          (error) => {
            console.error("Profile listener error:", error);
            setProfileError(true);
            setLoading(false);
          }
        );
      } else {
        setUserProfile(null);
        setRole(null);
        setProfileError(false);
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  // Register the web push token once per login, only when the user has
  // already granted notification permission. Calling getToken without
  // a prior permission grant triggers an implicit browser prompt (or
  // permanent denial) at a moment the user didn't expect.
  useEffect(() => {
    if (!user || typeof window === "undefined") return;
    if (Notification.permission !== "granted") return;

    getFCMToken()
      .then((token) => {
        if (token) {
          setDoc(
            doc(db, "users", user.uid, "deviceTokens", token),
            { token, platform: "web", updatedAt: serverTimestamp() },
            { merge: true }
          ).catch(() => {});
        }
      })
      .catch(() => {});
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, role, profileError }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
