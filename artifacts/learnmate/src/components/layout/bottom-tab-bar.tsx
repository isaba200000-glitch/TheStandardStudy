import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { LayoutDashboard, FileText, Bot, BookOpen, Settings } from "lucide-react";

const BOTTOM_TAB_ITEMS = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Papers", href: "/past-papers", icon: FileText },
  { label: "AI Tutor", href: "/assistant", icon: Bot },
  { label: "Courses", href: "/courses", icon: BookOpen },
  { label: "Profile", href: "/profile", icon: Settings },
];

export default function BottomTabBar() {
  const [location] = useLocation();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 lg:hidden border-t border-border bg-card/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
      <nav className="flex items-stretch justify-around px-1 py-1.5">
        {BOTTOM_TAB_ITEMS.map((item) => {
          const isActive =
            location === item.href ||
            (item.href !== "/dashboard" && location.startsWith(item.href + "/"));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-xl min-w-[58px] px-2 py-1.5 transition-colors",
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10.5px] font-semibold leading-none whitespace-nowrap">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
