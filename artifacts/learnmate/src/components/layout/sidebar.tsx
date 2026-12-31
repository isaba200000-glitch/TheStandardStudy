import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Crown, Check, Globe, ShieldCheck, LogIn, LogOut } from "lucide-react";
import { NAV_SECTIONS } from "./nav-items";
import { isOwnerAccount, useLearnovaStore } from "@/lib/learnova-store";
import { useAppAuth } from "@/lib/auth-context";
import { useLang } from "@/lib/i18n";

export default function Sidebar() {
  const [location] = useLocation();
  const { profile } = useLearnovaStore();
  const { user, isSignedIn, isSigningOut, signOut } = useAppAuth();
  const { t, lang } = useLang();
  const isOwner = isOwnerAccount(user?.email) || isOwnerAccount(profile?.email);
  const hasPremium = isOwner || profile.plan === "Premium";

  return (
    <aside className="hidden w-[256px] shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex z-20 relative border-r border-sidebar-border">
      {/* Brand mark with official The Standard Study crest */}
      <div className="flex h-[78px] items-center px-4 shrink-0 border-b border-white/10">
        <Link href="/dashboard" className="flex items-center gap-3 group min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm overflow-hidden transition-transform group-hover:scale-105">
            <img
              src="/brand-logo.jpeg"
              alt="TheStandardStudy"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="leading-tight min-w-0">
            <div className="text-[16px] font-bold tracking-tight text-white font-display truncate">
              TheStandardStudy
            </div>
            <div className="text-[10.5px] font-medium text-[#e3c485] truncate">
              Learn Smarter, Achieve Further
            </div>
          </div>
        </Link>
      </div>

      {/* Primary nav */}
      <div className="flex-1 overflow-y-auto px-3.5 pb-3 pt-2">
        <nav className="space-y-4">
          {NAV_SECTIONS.map((section, si) => (
            <div key={si}>
              {section.label && (
                <div className="px-3 pb-1.5 pt-2 text-[10.5px] font-semibold uppercase tracking-wider text-slate-300/60">
                  {t(`section.${section.label}`, section.label)}
                </div>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const [itemPath, itemQuery] = item.href.split("?");
                  const currentSearch = typeof window !== "undefined" ? window.location.search : "";
                  const isActive = itemQuery
                    ? location === itemPath && currentSearch === `?${itemQuery}`
                    : location === item.href ||
                      (item.href !== "/dashboard" && !itemQuery && location.startsWith(itemPath + "/"));
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-all duration-150 whitespace-nowrap",
                          isActive
                            ? "bg-[#c2923e] text-[#0f1d33] font-semibold shadow-sm"
                            : "text-slate-100/85 hover:bg-white/[0.08] hover:text-white",
                        )}
                      >
                        <item.icon
                          className={cn(
                            "h-[17px] w-[17px] shrink-0",
                            isActive ? "text-[#0f1d33]" : "text-slate-300/80",
                          )}
                        />
                        <span className="truncate">{t(`nav.${item.label}`, item.label)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Owner-only Super Admin link — invisible to students */}
          {isOwner && (
            <div className="pt-2 border-t border-white/10">
              <div className="px-3 pb-1.5 pt-1 text-[10.5px] font-semibold uppercase tracking-wider text-amber-300/85">
                Owner Only
              </div>
              <Link
                href="/admin"
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition-all duration-150 whitespace-nowrap",
                  location === "/admin"
                    ? "bg-amber-400 text-[#0f1d33]"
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

      {/* Bottom Public Site + Premium Card */}
      <div className="shrink-0 space-y-2.5 p-3.5 border-t border-white/10">
        <Link
          href="/"
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.07] px-2.5 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/[0.14] whitespace-nowrap"
        >
          <Globe className="h-3.5 w-3.5" />
          Website
        </Link>

        {isSignedIn ? (
          <button
            type="button"
            disabled={isSigningOut}
            onClick={() => void signOut("/login")}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/45 bg-rose-500/20 px-3 py-2.5 text-xs font-bold text-rose-100 shadow-sm transition hover:bg-rose-500/35 hover:text-white disabled:opacity-60 cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>
              {isSigningOut
                ? lang === "bn"
                  ? "লগ আউট হচ্ছে..."
                  : "Logging out..."
                : lang === "bn"
                  ? "লগ আউট"
                  : "Log Out"}
            </span>
          </button>
        ) : (
          <Link
            href="/login"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#c2923e]/40 bg-[#c2923e]/15 px-2.5 py-2 text-xs font-semibold text-[#f3d89c] transition hover:bg-[#c2923e]/25"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign In / Join Free
          </Link>
        )}

        <Link
          href="/premium"
          className="block rounded-2xl border border-[#c2923e]/40 bg-[#1c3558] p-3.5 text-white shadow-sm transition hover:bg-[#23416b]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c2923e]/25 text-[#f0cf86]">
              <Crown className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-bold leading-tight truncate">
                {isOwner ? "Owner Premium" : hasPremium ? "Premium Plan" : "Free Plan · Upgrade"}
              </div>
              <div className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-200/80">
                <span className="truncate">
                  {isOwner ? "Lifetime owner access" : hasPremium ? "Full access active" : "Unlock mocks & roadmaps"}
                </span>
                {hasPremium && <Check className="h-3 w-3 text-emerald-300 shrink-0" />}
              </div>
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );
}
