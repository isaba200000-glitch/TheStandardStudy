import { ReactNode } from "react";
import { useLocation } from "wouter";
import Sidebar from "./sidebar";
import Header from "./header";
import BottomTabBar from "./bottom-tab-bar";
import { OfflineIndicator } from "@/components/shared/offline-indicator";
import { StudentOnboardingModal } from "@/components/shared/student-onboarding-modal";

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const isFullBleedChat = location === "/assistant" || location.startsWith("/assistant?");

  return (
    <div
      className="flex h-[100dvh] w-full overflow-hidden bg-background relative touch-manipulation"
      style={{
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden relative z-10 min-w-0">
        <Header />
        {isFullBleedChat ? (
          <main className="flex-1 flex flex-col overflow-hidden min-h-0 min-w-0 pb-16 lg:pb-0">
            {children}
          </main>
        ) : (
          <main className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth overscroll-contain pb-24 lg:pb-6">
            <div className="mx-auto w-full max-w-[1440px] min-w-0 p-3 sm:p-5 lg:p-6">
              {children}
            </div>
          </main>
        )}
        <BottomTabBar />
      </div>
      <OfflineIndicator />
      <StudentOnboardingModal />
    </div>
  );
}
