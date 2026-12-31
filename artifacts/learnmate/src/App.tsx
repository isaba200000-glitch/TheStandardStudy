import { useEffect, useRef, lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useAuth, useUser } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { setAuthTokenGetter, setBaseUrl } from "@workspace/api-client-react";

import { ThemeProvider } from "./components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LocalAuthProvider, ClerkAuthBridge, useAppAuth } from "./lib/auth-context";
import { performGlobalSignOut } from "./lib/logout";
import { logOutFirebase } from "./lib/firebase";
import { resetLearnovaStore } from "./lib/learnova-store";
import { resolveApiBaseUrl } from "./lib/api-url";
import { FocusModeProvider } from "./components/focus/focus-mode";
import { OfflineIndicator } from "./components/shared/offline-indicator";
import { I18nProvider } from "./lib/i18n";
import { AccountCloudSyncProvider } from "./components/shared/account-cloud-sync";
import AppLayout from "./components/layout/app-layout";

// Eager landing & fallback
import LandingPage from "./pages/landing";
import NotFound from "./pages/not-found";

// Lazy-loaded routes
const DashboardPage = lazy(() => import("./pages/dashboard"));
const PastPapersPage = lazy(() => import("./pages/past-papers"));
const QualificationHubPage = lazy(() => import("./pages/qualification-hub"));
const ChapterMasteryPage = lazy(() => import("./pages/chapter-mastery"));
const IeltsHubPage = lazy(() => import("./pages/ielts-hub"));
const SatHubPage = lazy(() => import("./pages/sat-hub"));
const StudyMaterialsPage = lazy(() => import("./pages/study-materials"));
const MockExamsPage = lazy(() => import("./pages/mock-exams"));
const QuestionSolverPage = lazy(() => import("./pages/question-solver"));
const FocusStudioPage = lazy(() => import("./pages/focus-studio"));
const NotesPage = lazy(() => import("./pages/notes"));
const QuizzesPage = lazy(() => import("./pages/quizzes"));
const ClassroomsPage = lazy(() => import("./pages/classrooms"));
const PlannerPage = lazy(() => import("./pages/planner"));
const DocumentsPage = lazy(() => import("./pages/documents"));
const ProgressPage = lazy(() => import("./pages/progress"));
const ExamPrepPage = lazy(() => import("./pages/exam-prep"));
const LanguagePage = lazy(() => import("./pages/language"));
const ExamPlannerPage = lazy(() => import("./pages/exam-planner"));
const AssistantPage = lazy(() => import("./pages/assistant"));
const ProfilePage = lazy(() => import("./pages/profile"));
const PremiumPage = lazy(() => import("./pages/premium"));
const AdminPage = lazy(() => import("./pages/admin"));
const CoursesPage = lazy(() => import("./pages/courses"));
const AboutPage = lazy(() => import("./pages/about"));
const PrivacyPolicyPage = lazy(() => import("./pages/privacy-policy"));
const SupportPage = lazy(() => import("./pages/support"));
const ExamCalendarPage = lazy(() => import("./pages/exam-calendar"));
const PresentationsPage = lazy(() => import("./pages/presentations"));
const AuthPage = lazy(() => import("./pages/auth"));

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

let clerkPubKey = "";
try {
  clerkPubKey =
    publishableKeyFromHost(
      window.location.hostname,
      import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "",
    ) || "";
} catch {
  clerkPubKey = "";
}
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const apiBaseUrl = resolveApiBaseUrl();

// Generated client already includes `/api` prefix in every endpoint.
setBaseUrl(apiBaseUrl);

const isClerkConfigured =
  !!clerkPubKey &&
  clerkPubKey.startsWith("pk_") &&
  !clerkPubKey.includes("xxxxxxxx");

const isMedianApp =
  typeof (window as any).median !== "undefined" ||
  /median|gonative/i.test(navigator.userAgent);

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/brand-logo.jpeg`,
  },
  variables: {
    colorPrimary: "#c2923e",
    colorForeground: "hsl(40, 28%, 95%)",
    colorMutedForeground: "hsl(215, 18%, 70%)",
    colorDanger: "hsl(0, 72%, 55%)",
    colorSuccess: "hsl(160, 64%, 45%)",
    colorBackground: "#142642",
    colorInput: "#1d3559",
    colorInputForeground: "hsl(40, 28%, 96%)",
    colorNeutral: "#2d4872",
    fontFamily: "'DM Sans', 'Plus Jakarta Sans', system-ui, sans-serif",
    borderRadius: "0.875rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#142642] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-2xl border border-white/10",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    socialButtonsBlockButton: isMedianApp ? "!hidden" : "rounded-lg border border-white/10 bg-slate-800 text-slate-100 hover:bg-slate-700",
    socialButtonsBlockButtonArrow: isMedianApp ? "!hidden" : "",
    dividerRow: isMedianApp ? "!hidden" : "",
    formButtonPrimary: "rounded-lg bg-[#c2923e] text-[#0f1d33] font-bold hover:bg-[#d1a14d]",
  },
};

function SignInPage() {
  if (!isClerkConfigured) return <AuthPage defaultMode="login" />;
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center bg-[#142642] px-4">
      <div className="w-full max-w-md">
        <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
      </div>
    </div>
  );
}

function SignUpPage() {
  if (!isClerkConfigured) return <AuthPage defaultMode="signup" />;
  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center bg-[#142642] px-4">
      <div className="w-full max-w-md">
        <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
      </div>
    </div>
  );
}

function HomeRoute() {
  const { isSignedIn, authReady } = useAppAuth();
  if (!authReady) return <PageLoader />;
  if (isSignedIn) {
    return <Redirect to="/dashboard" />;
  }
  return <LandingPage />;
}

function ProtectedRoute({ component: Component }: { component: ComponentType<any> }) {
  const { isSignedIn, authReady } = useAppAuth();
  if (!authReady) return <PageLoader />;
  if (!isSignedIn) {
    const nextPath =
      typeof window !== "undefined"
        ? window.location.pathname + window.location.search
        : "/dashboard";
    const safeNext =
      nextPath.startsWith("/") && !nextPath.startsWith("//") && nextPath !== "/login"
        ? `?next=${encodeURIComponent(nextPath)}`
        : "";
    return <Redirect to={`/login${safeNext}`} />;
  }
  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function AboutRoute() {
  const { isSignedIn, authReady } = useAppAuth();
  if (!authReady) return <PageLoader />;
  if (isSignedIn) {
    return (
      <AppLayout>
        <AboutPage />
      </AppLayout>
    );
  }
  return <AboutPage isPublic />;
}

function FocusStudioRoute() {
  const { isSignedIn, authReady } = useAppAuth();
  if (!authReady) return <PageLoader />;
  if (isSignedIn) {
    return (
      <AppLayout>
        <FocusStudioPage />
      </AppLayout>
    );
  }
  return (
    <div className="min-h-[100dvh] bg-background">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
        <FocusStudioPage />
      </div>
    </div>
  );
}

function ClerkAuthConfigurator() {
  const { getToken } = useAuth();
  useEffect(() => {
    setAuthTokenGetter(async () => {
      try {
        return await getToken();
      } catch {
        return null;
      }
    });
    return () => setAuthTokenGetter(null);
  }, [getToken]);
  return null;
}

function ClerkBridgeWrapper({ children }: { children: ReactNode }) {
  const { user, isSignedIn, isLoaded } = useUser();
  const { signOut } = useClerk();
  const queryClient = useQueryClient();
  const firstName = user?.firstName || user?.fullName?.split(" ")[0] || "Student";
  return (
    <ClerkAuthBridge
      isSignedIn={Boolean(isSignedIn)}
      authReady={isLoaded}
      user={{
        id: user?.id || "guest",
        fullName: user?.fullName || firstName,
        firstName,
        email: user?.primaryEmailAddress?.emailAddress || "",
        imageUrl: user?.imageUrl || null,
      }}
      onSignOut={async (redirectUrl) => {
        await performGlobalSignOut({
          clearTokenGetter: () => setAuthTokenGetter(null),
          firebaseSignOut: () => logOutFirebase(),
          clerkSignOut: (target) => signOut({ redirectUrl: target || "/" }),
          resetStore: resetLearnovaStore,
          clearQueryCache: () => queryClient.clear(),
          redirectUrl: redirectUrl || "/",
        });
      }}
    >
      {children}
    </ClerkAuthBridge>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/" component={HomeRoute} />
        <Route path="/login" component={SignInPage} />
        <Route path="/register" component={SignUpPage} />
        <Route path="/signup" component={() => <Redirect to="/register" />} />
        <Route path="/sign-in/*?" component={SignInPage} />
        <Route path="/sign-up/*?" component={SignUpPage} />
        <Route path="/admin" component={AdminPage} />

        <Route path="/dashboard" component={() => <ProtectedRoute component={DashboardPage} />} />
        <Route path="/igcse" component={() => <ProtectedRoute component={() => <QualificationHubPage level="IGCSE" />} />} />
        <Route path="/gcse" component={() => <ProtectedRoute component={() => <QualificationHubPage level="GCSE" />} />} />
        <Route path="/alevel" component={() => <ProtectedRoute component={() => <QualificationHubPage level="A-Level" />} />} />
        <Route path="/ssc" component={() => <ProtectedRoute component={() => <QualificationHubPage level="SSC" />} />} />
        <Route path="/hsc" component={() => <ProtectedRoute component={() => <QualificationHubPage level="HSC" />} />} />
        <Route path="/chapter-mastery" component={() => <ProtectedRoute component={ChapterMasteryPage} />} />
        <Route path="/ielts" component={() => <ProtectedRoute component={IeltsHubPage} />} />
        <Route path="/ielts-hub" component={() => <Redirect to="/ielts" />} />
        <Route path="/ielts-courses" component={() => <Redirect to="/ielts" />} />
        <Route path="/sat" component={() => <ProtectedRoute component={SatHubPage} />} />
        <Route path="/sat-hub" component={() => <Redirect to="/sat" />} />
        <Route path="/sat-courses" component={() => <Redirect to="/sat" />} />
        <Route path="/past-papers" component={() => <ProtectedRoute component={PastPapersPage} />} />
        <Route path="/mock-exams" component={() => <ProtectedRoute component={MockExamsPage} />} />
        <Route path="/study-materials" component={() => <ProtectedRoute component={StudyMaterialsPage} />} />
        <Route path="/question-solver" component={() => <ProtectedRoute component={QuestionSolverPage} />} />
        <Route path="/ielts-speaking" component={() => <Redirect to="/ielts?tab=speaking" />} />
        <Route path="/tutor" component={FocusStudioRoute} />
        <Route path="/focus-studio" component={() => <Redirect to="/tutor" />} />
        <Route path="/notes" component={() => <ProtectedRoute component={NotesPage} />} />
        <Route path="/flashcards" component={() => <Redirect to="/study-materials?tab=flashcards" />} />
        <Route path="/quizzes" component={() => <ProtectedRoute component={QuizzesPage} />} />
        <Route path="/classrooms" component={() => <ProtectedRoute component={ClassroomsPage} />} />
        <Route path="/planner" component={() => <ProtectedRoute component={PlannerPage} />} />
        <Route path="/documents" component={() => <ProtectedRoute component={DocumentsPage} />} />
        <Route path="/progress" component={() => <ProtectedRoute component={ProgressPage} />} />
        <Route path="/exam-prep" component={() => <ProtectedRoute component={ExamPrepPage} />} />
        <Route path="/language" component={() => <ProtectedRoute component={LanguagePage} />} />
        <Route path="/languages" component={() => <ProtectedRoute component={LanguagePage} />} />
        <Route path="/presentations" component={() => <ProtectedRoute component={PresentationsPage} />} />
        <Route path="/exam-planner" component={() => <ProtectedRoute component={ExamPlannerPage} />} />
        <Route path="/assistant" component={() => <ProtectedRoute component={AssistantPage} />} />
        <Route path="/premium" component={() => <ProtectedRoute component={PremiumPage} />} />
        <Route path="/profile" component={() => <ProtectedRoute component={ProfilePage} />} />
        <Route path="/courses" component={() => <ProtectedRoute component={CoursesPage} />} />
        <Route path="/exam-calendar" component={() => <ProtectedRoute component={ExamCalendarPage} />} />
        <Route path="/about" component={AboutRoute} />
        <Route path="/privacy-policy" component={() => <Suspense fallback={null}><PrivacyPolicyPage /></Suspense>} />
        <Route path="/support" component={() => <Suspense fallback={null}><SupportPage /></Suspense>} />

        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
      gcTime: 5 * 60_000,
    },
  },
});

function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <WouterRouter base={basePath}>
          {isClerkConfigured ? (
            <ClerkProvider
              publishableKey={clerkPubKey}
              proxyUrl={clerkProxyUrl}
              appearance={clerkAppearance}
              signInUrl={`${basePath}/sign-in`}
              signUpUrl={`${basePath}/sign-up`}
            >
              <QueryClientProvider client={queryClient}>
                <ClerkAuthConfigurator />
                <ClerkQueryClientCacheInvalidator />
                <ClerkBridgeWrapper>
                  <AccountCloudSyncProvider>
                    <TooltipProvider>
                      <FocusModeProvider>
                        <AppRoutes />
                      </FocusModeProvider>
                      <Toaster />
                    </TooltipProvider>
                  </AccountCloudSyncProvider>
                </ClerkBridgeWrapper>
              </QueryClientProvider>
            </ClerkProvider>
          ) : (
            <QueryClientProvider client={queryClient}>
              <LocalAuthProvider>
                <AccountCloudSyncProvider>
                  <TooltipProvider>
                    <FocusModeProvider>
                      <AppRoutes />
                    </FocusModeProvider>
                    <Toaster />
                  </TooltipProvider>
                </AccountCloudSyncProvider>
              </LocalAuthProvider>
            </QueryClientProvider>
          )}
        </WouterRouter>
        <OfflineIndicator />
      </I18nProvider>
    </ThemeProvider>
  );
}

export default App;
