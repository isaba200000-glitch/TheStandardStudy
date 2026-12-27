import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { firebaseAuth, firebaseAuthFetch, signInWithGoogle } from "@/lib/firebase";
import { isOwnerAccount, updateLearnovaStore } from "@/lib/learnova-store";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "signup";

function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  switch (code) {
    case "auth/popup-closed-by-user":
      return "Sign-in popup was closed before finishing. Please try again.";
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in popup. Please allow popups for this site and try again.";
    case "auth/operation-not-allowed":
      return "Email/Password sign-in isn't enabled yet in Firebase Console. Please click Continue with Google for instant sign-in.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email or password did not match an account. Please double-check and try again.";
    case "auth/email-already-in-use":
      return "An account already exists with this email. Switch to Sign In to continue.";
    case "auth/weak-password":
      return "Please choose a stronger password (at least 6 characters).";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/network-request-failed":
      return "Network error while signing in. Please check your internet connection.";
    default:
      return err instanceof Error ? err.message : "Could not complete sign-in. Please try again.";
  }
}

export default function AuthPage({ defaultMode = "login" }: { defaultMode?: AuthMode }) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [mode, setMode] = useState<AuthMode>(defaultMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  const syncSignedInUser = async (name: string, userEmail: string) => {
    const owner = isOwnerAccount(userEmail);
    updateLearnovaStore((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        name: name || prev.profile.name || "Student",
        email: userEmail || prev.profile.email,
        plan: owner ? "Premium" : prev.profile.plan,
      },
      ...(owner ? { isAdminUnlocked: true } : {}),
    }));

    try {
      await firebaseAuthFetch("/api/cloud/sync-user", { method: "POST" });
    } catch {
      // Non-blocking sync; student still enters app immediately.
    }
  };

  const getRedirectTarget = () => {
    try {
      const raw = new URLSearchParams(window.location.search).get("next") || "";
      if (raw.startsWith("/") && !raw.startsWith("//") && !raw.startsWith("/login") && !raw.startsWith("/register")) {
        return raw;
      }
    } catch {
      // ignore invalid query string
    }
    return "/dashboard";
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(firebaseAuth, (user) => {
      if (user) {
        const displayName = user.displayName || user.email?.split("@")[0] || "Student";
        void syncSignedInUser(displayName, user.email || "");
      }
    });
    return () => unsub();
  }, []);

  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    setGoogleLoading(true);
    try {
      const cred = await signInWithGoogle();
      const name = cred.user.displayName || cred.user.email?.split("@")[0] || "Student";
      await syncSignedInUser(name, cred.user.email || "");
      toast({
        title: `Welcome, ${name}!`,
        description: "You're signed in and synced to TheStandardStudy.",
      });
      navigate(getRedirectTarget());
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMsg("Please enter both your email address and password.");
      return;
    }
    if (mode === "signup" && password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(firebaseAuth, trimmedEmail, password);
        const cleanName = fullName.trim() || trimmedEmail.split("@")[0] || "Student";
        await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
        await syncSignedInUser(cleanName, trimmedEmail);
        toast({
          title: "Account created!",
          description: `Welcome to TheStandardStudy, ${cleanName}.`,
        });
      } else {
        const cred = await signInWithEmailAndPassword(firebaseAuth, trimmedEmail, password);
        const cleanName = cred.user.displayName || trimmedEmail.split("@")[0] || "Student";
        await syncSignedInUser(cleanName, trimmedEmail);
        toast({
          title: `Welcome back, ${cleanName}!`,
          description: "Your study progress is synced.",
        });
      }
      navigate(getRedirectTarget());
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-5xl overflow-hidden rounded-[28px] border border-border bg-card shadow-xl grid grid-cols-1 lg:grid-cols-12">
        {/* Left academic showcase */}
        <div className="relative bg-gradient-to-br from-[#132540] via-[#1a345a] to-[#21456e] p-7 sm:p-10 text-white lg:col-span-5 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#f3d89c] hover:text-white transition">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to home
            </Link>

            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-md">
                <img
                  src="/brand-logo.jpeg"
                  alt="TheStandardStudy"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <div className="text-xl font-extrabold font-display tracking-tight">
                  TheStandardStudy
                </div>
                <div className="text-xs font-medium text-[#e3c485]">
                  Learn Smarter, Achieve Further
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display leading-tight">
                Your calm school workspace for exam success.
              </h1>
              <p className="text-sm text-slate-200/90 leading-relaxed">
                Sign in to save your study streak, science-backed roadmaps, full IELTS mock tests, and custom presentations across devices.
              </p>
            </div>
          </div>

          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-100/90">
            {[
              "Official Cambridge, Edexcel & NCTB links",
              "Full 4-phase roadmaps for IELTS, SAT, SSC & HSC",
              "Friendly teacher-style AI tutor & speaking coach",
              "Synced safely to your Cloud SQL account",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#f0c76e] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right auth card */}
        <div className="p-6 sm:p-10 lg:col-span-7 flex flex-col justify-center">
          <div className="mx-auto w-full max-w-md space-y-6">
            <div className="flex items-center gap-2 rounded-xl bg-muted p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setErrorMsg(null);
                }}
                className={cn(
                  "flex-1 rounded-lg py-2 text-sm font-semibold transition",
                  mode === "login"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setErrorMsg(null);
                }}
                className={cn(
                  "flex-1 rounded-lg py-2 text-sm font-semibold transition",
                  mode === "signup"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Create Account
              </button>
            </div>

            <div>
              <h2 className="text-2xl font-extrabold font-display text-foreground">
                {mode === "login" ? "Welcome back" : "Create your free account"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {mode === "login"
                  ? "Sign in with Google or your email to continue studying."
                  : "Start free with a 1-day roadmap trial and IELTS Mock #1."}
              </p>
            </div>

            {/* Google Primary Button */}
            <Button
              type="button"
              variant="outline"
              onClick={handleGoogleAuth}
              disabled={googleLoading || loading}
              className="w-full h-11 rounded-xl border-border bg-background hover:bg-muted font-semibold gap-2.5 text-sm"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4 text-primary" />
              )}
              Continue with Google
            </Button>

            <div className="relative flex items-center">
              <div className="flex-1 border-t border-border" />
              <span className="px-3 text-xs font-medium text-muted-foreground">or with email</span>
              <div className="flex-1 border-t border-border" />
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300 leading-relaxed">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {mode === "signup" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Full Name</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="h-11 rounded-xl pl-9 text-base sm:text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Email Address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 rounded-xl pl-9 text-base sm:text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "signup" ? "At least 6 characters" : "Enter your password"}
                    className="h-11 rounded-xl pl-9 pr-10 text-base sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-bold text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {mode === "login" ? "Signing in…" : "Creating account…"}
                  </>
                ) : mode === "login" ? (
                  "Sign In"
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>

            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "signup" : "login");
                  setErrorMsg(null);
                }}
                className="font-semibold text-primary hover:underline"
              >
                {mode === "login" ? "New here? Create a free account" : "Already have an account? Sign in"}
              </button>
              <Link href="/support" className="hover:text-foreground underline">
                Need help? Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
