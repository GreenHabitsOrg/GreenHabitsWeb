"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import type { User } from "firebase/auth";
import { doc, onSnapshot, setDoc, serverTimestamp, getDoc } from "firebase/firestore";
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

    // onAuthStateChanged supports async callbacks — the returned Promise is ignored
    // but the body awaits correctly.
    const unsubAuth = onAuthChange(async (firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      setUser(firebaseUser);

      if (firebaseUser) {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const bizDocRef = doc(db, "businesses", firebaseUser.uid);

        // One-time check to determine account type before subscribing.
        const userSnap = await getDoc(userDocRef);

        if (userSnap.exists()) {
          // B2C user or employee — subscribe to users collection.
          unsubProfile = onSnapshot(
            userDocRef,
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
          // Business owner — subscribe to businesses collection.
          // Synthesise a UserProfile shape so the rest of the UI works unchanged.
          unsubProfile = onSnapshot(
            bizDocRef,
            (snap) => {
              if (snap.exists()) {
                const d = snap.data();
                setUserProfile({
                  uid: snap.id,
                  email: d.companyEmail ?? "",
                  displayName: d.displayName ?? d.companyName ?? "",
                  photoURL: null,
                  phoneNumber: null,
                  bio: null,
                  role: "business" as UserRole,
                  // Business owners have no businessId field in UserProfile —
                  // their uid IS the businessId (businesses/{uid} in Firestore).
                  businessId: undefined,
                  stats: {
                    totalPoints: 0, availablePoints: 0, level: 1, xp: 0,
                    currentStreak: 0, longestStreak: 0, lastActivityDate: null,
                    completedHabits: 0, completedToday: 0, totalHabitsCreated: 0,
                    treesPlanted: 0, carbonSaved: 0, waterSaved: 0, plasticAvoided: 0,
                    categoryStats: {
                      water: { completed: 0, points: 0 },
                      energy: { completed: 0, points: 0 },
                      waste: { completed: 0, points: 0 },
                      transport: { completed: 0, points: 0 },
                    },
                  },
                  achievements: [],
                  rewardsRedeemed: [],
                  totalRewardsRedeemed: 0,
                  totalPointsSpent: 0,
                  settings: {
                    notificationsEnabled: true, dailyReminder: true,
                    reminderTime: "09:00", darkMode: false, language: "en",
                    shareDataForImpact: true, workplaceAnonymity: false,
                  },
                  isActive: d.isActive ?? true,
                  isPremium: false,
                  social: { friendsCount: 0, followersCount: 0, followingCount: 0, isPublicProfile: false },
                  createdAt: d.createdAt ?? null,
                  updatedAt: d.updatedAt ?? null,
                  // Business profiles don't have lastLoginAt — cast via unknown since
                  // this is a synthetic UserProfile shape for the auth context.
                  lastLoginAt: null,
                } as unknown as UserProfile);
                setRole("business");
              } else {
                setUserProfile(null);
                setRole(null);
              }
              setProfileError(false);
              setLoading(false);
            },
            (error) => {
              console.error("Business profile listener error:", error);
              setProfileError(true);
              setLoading(false);
            }
          );
        }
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
  // Business owners have no users/{uid}/deviceTokens subcollection — skip for them.
  useEffect(() => {
    if (!user || !userProfile || role === "business" || typeof window === "undefined") return;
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
  }, [user?.uid, role]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, role, profileError }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
