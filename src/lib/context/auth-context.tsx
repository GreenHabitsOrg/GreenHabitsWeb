"use client";

import { createContext, useContext, ReactNode } from "react";
import type { User } from "firebase/auth";
import { mockFirebaseUser, mockUserProfile } from "../services/dashboard-mock-data";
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
  const value: AuthContextType = {
    user: mockFirebaseUser as unknown as User,
    userProfile: mockUserProfile,
    loading: false,
    role: "business",
  };
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
