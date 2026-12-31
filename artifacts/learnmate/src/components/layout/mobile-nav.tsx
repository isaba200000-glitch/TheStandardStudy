import { Link, useLocation } from "wouter";
import { Globe, Crown, Check, ShieldCheck, LogOut } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS } from "./nav-items";
import { isOwnerAccount, useLearnovaStore } from "@/lib/learnova-store";
import { useAppAuth } from "@/lib/auth-context";
import { useLang } from "@/lib/i18n";

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function MobileNav({ open, onOpenChange }: MobileNavProps) {
  const [location] = useLocation();
  const { profile } = useLearnovaStore();
  const { user, signOut, isSignedIn, isSigningOut } = useAppAuth();
  const { t, lang } = useLang();
  const isOwner = isOwnerAccount(user?.email) || isOwnerAccount(profile?.email);
  const hasPremium = isOwner || profile.plan === "Premium";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="flex w-[276px] max-w-[85vw] flex-col gap-0 border-r border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
        <SheetHeader className="border-b border-white/10 px-4 py-4 text-left">
          <SheetTitle className="flex items-center gap-3 text-white">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 overflow-hidden">
              <img
                src="/brand-logo.jpeg"
                alt="TheStandardStudy"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-[16px] font-bold tracking-tight font-display truncate">
                TheStandardStudy
              </div>
              <div className="text-[10.5px] font-medium text-[#e3c485] truncate">
                Learn Smarter, Achieve Further
              </div>
            </div>
          </SheetTitle>
        </SheetHeader>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {NAV_SECTIONS.map((section, si) => (
            <div key={si}>
              {section.label && (
                <div className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-slate-300/60">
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
                        onClick={() => onOpenChange(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-[#c2923e] text-[#0f1d33] font-semibold"
                            : "text-slate-100/85 hover:bg-white/[0.08] hover:text-white",
                        )}
                      >
                        <item.icon className="h-[17px] w-[17px] shrink-0" />
                        <span className="truncate">{t(`nav.${item.label}`, item.label)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {isOwner && (
            <div className="pt-2 border-t border-white/10">
              <div className="px-3 pb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-amber-300/85">
                Owner Only
              </div>
              <Link
                href="/admin"
                onClick={() => onOpenChange(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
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

        <div className="border-t border-white/10 p-3.5 space-y-2.5">
          <Link
            href="/"
            onClick={() => onOpenChange(false)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.07] px-2.5 py-2 text-xs font-semibold text-slate-100 hover:bg-white/[0.14]"
          >
            <Globe className="h-3.5 w-3.5" />
            Website
          </Link>
          <Link
            href="/premium"
            onClick={() => onOpenChange(false)}
            className="flex items-center gap-3 rounded-2xl border border-[#c2923e]/40 bg-[#1c3558] p-3 text-white"
          >
            <Crown className="h-5 w-5 text-[#f0cf86] shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold truncate">
                {isOwner ? "Owner Premium" : hasPremium ? "Premium Plan" : "Free Plan · Upgrade"}
              </div>
              <div className="flex items-center gap-1 text-[10.5px] text-slate-200/80">
                <span>{hasPremium ? "Active" : "Upgrade to unlock"}</span>
                {hasPremium && <Check className="h-3 w-3 text-emerald-300" />}
              </div>
            </div>
          </Link>
          {isSignedIn && (
            <button
              type="button"
              disabled={isSigningOut}
              onClick={() => {
                onOpenChange(false);
                void signOut("/login");
              }}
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
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
