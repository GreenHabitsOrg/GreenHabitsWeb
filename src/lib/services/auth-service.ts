import { auth, db } from "../firebase";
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
import { userService } from "./user-service";
import type { UserRole } from "@/types/types";

const googleProvider = new GoogleAuthProvider();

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
  const user = result.user;

  // Sync profile or create if missing (legacy user)
  const profile = await userService.getUserProfile(user.uid);

  if (!profile) {
    await userService.createUserProfile(user.uid, {
      email: user.email!,
      displayName: user.displayName || email.split("@")[0],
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

  return user;
}

/**
 * Login with Google OAuth
 */
export async function loginWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;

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

  return user;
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
