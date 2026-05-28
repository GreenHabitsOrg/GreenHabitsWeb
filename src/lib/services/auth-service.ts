import { auth } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  updateProfile,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { userService } from "./user-client-service";
import type { UserRole } from "@/types/types";
import { FirebaseError } from "firebase/app";

const googleProvider = new GoogleAuthProvider();

/**
 * Sync the user's Firestore profile with their Firebase Auth data.
 * Creates a new profile if none exists, or updates it if fields changed.
 */
async function syncUserProfile(user: User): Promise<void> {
  const profile = await userService.getUserProfile(user.uid);

  if (!profile) {
    await userService.createUserProfile(user.uid, {
      email: user.email!,
      displayName: user.displayName || user.email!.split("@")[0],
      photoURL: user.photoURL,
      role: "user",
    });
  } else {
    const needsUpdate =
      profile.email !== user.email ||
      profile.displayName !== user.displayName ||
      profile.photoURL !== user.photoURL;

    if (needsUpdate) {
      await userService.updateUserProfile(user.uid, {
        email: user.email!,
        displayName: user.displayName || profile.displayName,
        photoURL: user.photoURL || profile.photoURL,
      });
    }
  }
}

/**
 * Register a new user with email and password
 */
export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string,
  role: UserRole = "user"
): Promise<User> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const user = credential.user;

  const userName = displayName || email.split("@")[0];
  await updateProfile(user, { displayName: userName });

  await userService.createUserProfile(user.uid, {
    email: user.email!,
    displayName: userName,
    photoURL: null,
    role,
  });

  return user;
}

/**
 * Login with email and password
 */
export async function loginWithEmail(
  email: string,
  password: string
): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  await syncUserProfile(result.user);
  return result.user;
}

/**
 * Login with Google OAuth
 */
 export async function loginWithGoogle(): Promise<User> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await syncUserProfile(result.user);
      return result.user;
    } catch (error) {
      if (error instanceof FirebaseError) {
        console.error("Google sign-in error", {
          errorCode: error.code,
          errorMessage: error.message,
          email: error.customData?.email,
          credential: GoogleAuthProvider.credentialFromError(error),
        });
      } else {
        console.error("Google sign-in error", error);
      }
      throw error;
    }
  }

/**
 * Sign out
 */
export async function logout(): Promise<void> {
  await signOut(auth);
}

/**
 * Listen to auth state changes
 */
export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
