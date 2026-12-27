import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Crown, GraduationCap, Check, Globe, ShieldCheck } from "lucide-react";
import { NAV_SECTIONS } from "./nav-items";
import { PWAInstallButton } from "@/components/shared/pwa-install-button";
import { isOwnerAccount, useLearnovaStore } from "@/lib/learnova-store";
import { useAppAuth } from "@/lib/auth-context";

export default function Sidebar() {
  const [location] = useLocation();
  const { profile } = useLearnovaStore();
  const { user } = useAppAuth();
  const isOwner = isOwnerAccount(user.email || profile.email);
  const hasPremium = isOwner || profile.plan === "Premium";

  return (
    <aside className="hidden w-[252px] shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex z-20 relative border-r border-sidebar-border">
      {/* Brand mark */}
      <div className="flex h-[74px] items-center px-5 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6d4aff] via-[#4f7cff] to-[#22c55e] text-white shadow-[0_8px_22px_-6px_rgba(95,71,245,0.65)] transition-transform group-hover:scale-105">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="text-[19px] font-bold tracking-tight text-white font-display">
              Learnova AI
            </div>
            <div className="text-[10.5px] font-medium text-indigo-200/70">
              Learn Smarter, Achieve Further
            </div>
          </div>
        </Link>
      </div>

      {/* Primary nav */}
      <div className="flex-1 overflow-y-auto px-3.5 pb-3 pt-1">
        <nav className="space-y-4">
          {NAV_SECTIONS.map((section, si) => (
            <div key={si}>
              {section.label && (
                <div className="px-3 pb-1.5 pt-2 text-[11px] font-semibold tracking-wide text-indigo-200/45">
                  {section.label}
                </div>
              )}
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const isActive =
                    location === item.href ||
                    (item.href !== "/dashboard" && location.startsWith(item.href + "/"));
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-all duration-150 whitespace-nowrap",
                          isActive
                            ? "bg-gradient-to-r from-[#6e4aff] to-[#5643f5] text-white shadow-[0_6px_20px_-6px_rgba(110,74,255,0.75)]"
                            : "text-indigo-100/80 hover:bg-white/[0.07] hover:text-white",
                        )}
                      >
                        <item.icon
                          className={cn(
                            "h-[17px] w-[17px] shrink-0",
                            isActive ? "text-white" : "text-indigo-200/70",
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Owner-only Super Admin link — invisible to students */}
          {isOwner && (
            <div className="pt-1 border-t border-white/10">
              <div className="px-3 pb-1.5 pt-2 text-[11px] font-semibold tracking-wide text-amber-300/80">
                Owner Only
              </div>
              <Link
                href="/admin"
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-all duration-150 whitespace-nowrap",
                  location === "/admin"
                    ? "bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950"
                    : "text-amber-200 hover:bg-white/[0.08] hover:text-white",
                )}
              >
                <ShieldCheck className="h-[17px] w-[17px] shrink-0" />
                <span className="truncate">Super Admin</span>
              </Link>
            </div>
          )}
        </nav>
      </div>

      {/* Bottom Install + Public Site + Premium Card */}
      <div className="shrink-0 space-y-2.5 p-3.5 border-t border-white/10">
        <div className="grid grid-cols-2 gap-2">
          <PWAInstallButton variant="sidebar" />
          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-2 text-xs font-semibold text-indigo-100 transition hover:bg-white/[0.12] whitespace-nowrap"
          >
            <Globe className="h-3.5 w-3.5" />
            Website
          </Link>
        </div>

        <Link
          href="/premium"
          className="block rounded-2xl bg-gradient-to-br from-[#5d3ff5] via-[#4a39c9] to-[#2e2a78] p-3.5 text-white shadow-[0_10px_28px_-10px_rgba(93,63,245,0.6)] transition hover:brightness-110"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
              <Crown className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-bold leading-tight truncate">
                {isOwner ? "Owner Premium" : hasPremium ? "Premium Plan" : "Free Plan · Upgrade"}
              </div>
              <div className="mt-0.5 flex items-center gap-1 text-[11px] text-indigo-100/80">
                <span>
                  {isOwner ? "Lifetime owner access" : hasPremium ? "Full access active" : "Unlock all AI & tools"}
                </span>
                {hasPremium && <Check className="h-3 w-3 text-emerald-300" />}
              </div>
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );
}
