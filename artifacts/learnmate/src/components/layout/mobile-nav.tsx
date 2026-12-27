import { Link, useLocation } from "wouter";
import { GraduationCap, Globe, Crown, Check, ShieldCheck } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { NAV_SECTIONS } from "./nav-items";
import { PWAInstallButton } from "@/components/shared/pwa-install-button";
import { isOwnerAccount, useLearnovaStore } from "@/lib/learnova-store";
import { useAppAuth } from "@/lib/auth-context";

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function MobileNav({ open, onOpenChange }: MobileNavProps) {
  const [location] = useLocation();
  const { profile } = useLearnovaStore();
  const { user } = useAppAuth();
  const isOwner = isOwnerAccount(user.email || profile.email);
  const hasPremium = isOwner || profile.plan === "Premium";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="flex w-[272px] flex-col gap-0 border-r border-sidebar-border bg-sidebar p-0 text-sidebar-foreground">
        <SheetHeader className="border-b border-white/10 px-5 py-4 text-left">
          <SheetTitle className="flex items-center gap-3 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6d4aff] via-[#4f7cff] to-[#22c55e] text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="text-lg font-bold tracking-tight font-display">Learnova AI</div>
              <div className="text-[10.5px] font-medium text-indigo-200/70">
                Learn Smarter, Achieve Further
              </div>
            </div>
          </SheetTitle>
        </SheetHeader>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {NAV_SECTIONS.map((section, si) => (
            <div key={si}>
              {section.label && (
                <div className="px-3 pb-1.5 text-[11px] font-semibold text-indigo-200/45">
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
                        onClick={() => onOpenChange(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-gradient-to-r from-[#6e4aff] to-[#5643f5] text-white"
                            : "text-indigo-100/80 hover:bg-white/[0.08] hover:text-white",
                        )}
                      >
                        <item.icon className="h-[17px] w-[17px] shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {isOwner && (
            <div className="pt-2 border-t border-white/10">
              <div className="px-3 pb-1.5 text-[11px] font-semibold text-amber-300/80">
                Owner Only
              </div>
              <Link
                href="/admin"
                onClick={() => onOpenChange(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                  location === "/admin"
                    ? "bg-amber-500 text-slate-950"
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
          <div className="grid grid-cols-2 gap-2">
            <PWAInstallButton variant="sidebar" />
            <Link
              href="/"
              onClick={() => onOpenChange(false)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-2 text-xs font-semibold text-indigo-100 hover:bg-white/[0.12]"
            >
              <Globe className="h-3.5 w-3.5" />
              Website
            </Link>
          </div>
          <Link
            href="/premium"
            onClick={() => onOpenChange(false)}
            className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[#5d3ff5] to-[#2e2a78] p-3 text-white"
          >
            <Crown className="h-5 w-5 text-amber-300 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold truncate">
                {isOwner ? "Owner Premium" : hasPremium ? "Premium Plan" : "Free Plan · Upgrade"}
              </div>
              <div className="flex items-center gap-1 text-[10.5px] text-indigo-100/80">
                <span>{hasPremium ? "Active" : "Upgrade to unlock"}</span>
                {hasPremium && <Check className="h-3 w-3 text-emerald-300" />}
              </div>
            </div>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
