"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import type { User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { onAuthChange } from "../services/auth-service";
import type { UserProfile, UserRole } from "@/types/types";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  role: UserRole | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  role: null,
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<UserRole | null>(null);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthChange((firebaseUser) => {
      setUser(firebaseUser);

      // Tear down any previous profile listener before (re)subscribing,
      // so a logout or account switch doesn't leak a stale subscription.
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      if (firebaseUser) {
        // Live subscription: streak, points and other stats now update on
        // screen whenever the doc changes (e.g. a task completed on mobile),
        // instead of being frozen at login time.
        unsubscribeProfile = onSnapshot(
          doc(db, "users", firebaseUser.uid),
          (snap) => {
            if (snap.exists()) {
              const profile = { uid: snap.id, ...snap.data() } as UserProfile;
              setUserProfile(profile);
              setRole(profile.role || "user");
            } else {
              setUserProfile(null);
              setRole(null);
            }
            setLoading(false);
          },
          (error) => {
            console.error("Error subscribing to user profile:", error);
            setUserProfile(null);
            setRole(null);
            setLoading(false);
          }
        );
      } else {
        setUserProfile(null);
        setRole(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, role }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
