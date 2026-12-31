import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import {
  isOwnerAccount,
  resetLearnovaStore,
  updateLearnovaStore,
  useLearnovaStore,
} from "./learnova-store";
import { firebaseAuth, logOutFirebase } from "./firebase";
import { performGlobalSignOut } from "./logout";

export interface AppAuthUser {
  id: string;
  fullName: string;
  firstName: string;
  email: string;
  imageUrl?: string | null;
}

interface AppAuthContextValue {
  isClerkActive: boolean;
  isFirebaseSignedIn: boolean;
  isSignedIn: boolean;
  authReady: boolean;
  isSigningOut: boolean;
  user: AppAuthUser;
  signOut: (redirectUrl?: string) => Promise<void>;
}

const AppAuthContext = createContext<AppAuthContextValue | null>(null);

export function LocalAuthProvider({
  children,
  onSignOut,
}: {
  children: ReactNode;
  onSignOut?: () => void;
}) {
  const { profile } = useLearnovaStore();
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    setAuthTokenGetter(async () => {
      try {
        await firebaseAuth.authStateReady();
        const current = firebaseAuth.currentUser;
        if (!current) return null;
        return await current.getIdToken();
      } catch {
        return null;
      }
    });

    const unsub = onAuthStateChanged(firebaseAuth, (user) => {
      setFbUser(user);
      setAuthReady(true);
      if (user) {
        const displayName = user.displayName || user.email?.split("@")[0] || "Student";
        const owner = isOwnerAccount(user.email);
        updateLearnovaStore((prev) => {
          const hasCustomName =
            prev.profile.name &&
            prev.profile.name.trim() !== "" &&
            !["Student", "Learner", "Ahmed Rahman"].includes(prev.profile.name.trim());
          return {
            ...prev,
            profile: {
              ...prev.profile,
              name: hasCustomName ? prev.profile.name : displayName,
              email: prev.profile.email || user.email || "",
              plan: owner ? "Premium" : prev.profile.plan,
            },
            ...(owner ? { isAdminUnlocked: true } : {}),
          };
        });
      }
    });
    return () => {
      unsub();
      setAuthTokenGetter(null);
    };
  }, []);

  const displayName = fbUser?.displayName || profile.name || "Student";
  const firstName = displayName.split(" ")[0] || "Student";

  const handleGlobalSignOut = async (redirectUrl?: string) => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    setFbUser(null);
    onSignOut?.();
    await performGlobalSignOut({
      clearTokenGetter: () => setAuthTokenGetter(null),
      firebaseSignOut: () => logOutFirebase(),
      resetStore: resetLearnovaStore,
      redirectUrl: redirectUrl || "/login",
    });
  };

  return (
    <AppAuthContext.Provider
      value={{
        isClerkActive: false,
        isFirebaseSignedIn: Boolean(fbUser),
        isSignedIn: Boolean(fbUser),
        authReady,
        isSigningOut,
        user: {
          id: fbUser?.uid || "local-student",
          fullName: displayName,
          firstName,
          email: fbUser?.email || profile.email,
          imageUrl: fbUser?.photoURL || null,
        },
        signOut: handleGlobalSignOut,
      }}
    >
      {children}
    </AppAuthContext.Provider>
  );
}

export function ClerkAuthBridge({
  children,
  user,
  isSignedIn,
  authReady = true,
  onSignOut,
}: {
  children: ReactNode;
  user: AppAuthUser;
  isSignedIn: boolean;
  authReady?: boolean;
  onSignOut: (redirectUrl?: string) => void | Promise<void>;
}) {
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async (redirectUrl?: string) => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await onSignOut(redirectUrl || "/login");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <AppAuthContext.Provider
      value={{
        isClerkActive: true,
        isFirebaseSignedIn: false,
        isSignedIn,
        authReady,
        isSigningOut,
        user,
        signOut: handleSignOut,
      }}
    >
      {children}
    </AppAuthContext.Provider>
  );
}

export function useAppAuth(): AppAuthContextValue {
  const ctx = useContext(AppAuthContext);
  if (ctx) return ctx;
  return {
    isClerkActive: false,
    isFirebaseSignedIn: false,
    isSignedIn: false,
    authReady: true,
    isSigningOut: false,
    user: {
      id: "local-student",
      fullName: "Student",
      firstName: "Student",
      email: "",
      imageUrl: null,
    },
    signOut: async (redirectUrl?: string) => {
      await performGlobalSignOut({
        clearTokenGetter: () => setAuthTokenGetter(null),
        firebaseSignOut: () => logOutFirebase(),
        resetStore: resetLearnovaStore,
        redirectUrl: redirectUrl || "/login",
      });
    },
  };
}
