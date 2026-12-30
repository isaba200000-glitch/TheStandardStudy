import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { isOwnerAccount, updateLearnovaStore, useLearnovaStore } from "./learnova-store";
import { firebaseAuth, logOutFirebase } from "./firebase";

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
  user: AppAuthUser;
  signOut: (redirectUrl?: string) => void;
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
        updateLearnovaStore((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            name: displayName || prev.profile.name,
            email: user.email || prev.profile.email,
            plan: owner ? "Premium" : prev.profile.plan,
          },
          ...(owner ? { isAdminUnlocked: true } : {}),
        }));
      }
    });
    return () => {
      unsub();
      setAuthTokenGetter(null);
    };
  }, []);

  const displayName = fbUser?.displayName || profile.name || "Student";
  const firstName = displayName.split(" ")[0] || "Student";

  return (
    <AppAuthContext.Provider
      value={{
        isClerkActive: false,
        isFirebaseSignedIn: Boolean(fbUser),
        isSignedIn: Boolean(fbUser),
        authReady,
        user: {
          id: fbUser?.uid || "local-student",
          fullName: displayName,
          firstName,
          email: fbUser?.email || profile.email,
          imageUrl: fbUser?.photoURL || null,
        },
        signOut: (redirectUrl) => {
          void logOutFirebase().catch(() => {});
          onSignOut?.();
          if (redirectUrl) window.location.href = redirectUrl;
        },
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
  onSignOut: (redirectUrl?: string) => void;
}) {
  return (
    <AppAuthContext.Provider
      value={{
        isClerkActive: true,
        isFirebaseSignedIn: false,
        isSignedIn,
        authReady,
        user,
        signOut: onSignOut,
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
    user: {
      id: "local-student",
      fullName: "Student",
      firstName: "Student",
      email: "",
      imageUrl: null,
    },
    signOut: () => {
      window.location.href = "/";
    },
  };
}
