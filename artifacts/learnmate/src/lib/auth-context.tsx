import { createContext, useContext, type ReactNode } from "react";
import { useLearnovaStore } from "./learnova-store";

export interface AppAuthUser {
  id: string;
  fullName: string;
  firstName: string;
  email: string;
  imageUrl?: string | null;
}

interface AppAuthContextValue {
  isClerkActive: boolean;
  isSignedIn: boolean;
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
  const firstName = profile.name.split(" ")[0] || "Student";

  return (
    <AppAuthContext.Provider
      value={{
        isClerkActive: false,
        isSignedIn: true,
        user: {
          id: "local-student",
          fullName: profile.name,
          firstName,
          email: profile.email,
          imageUrl: null,
        },
        signOut: (redirectUrl) => {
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
  onSignOut,
}: {
  children: ReactNode;
  user: AppAuthUser;
  isSignedIn: boolean;
  onSignOut: (redirectUrl?: string) => void;
}) {
  return (
    <AppAuthContext.Provider
      value={{
        isClerkActive: true,
        isSignedIn,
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
    isSignedIn: true,
    user: {
      id: "local-student",
      fullName: "Ahmed Rahman",
      firstName: "Ahmed",
      email: "student@thestandardstudy.com",
      imageUrl: null,
    },
    signOut: () => {
      window.location.href = "/";
    },
  };
}
