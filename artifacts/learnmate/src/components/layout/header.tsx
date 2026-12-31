import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Bell,
  ChevronDown,
  Crown,
  Globe,
  Menu,
  Moon,
  Search,
  Sun,
  FileText,
  BookOpen,
  FolderOpen,
  LogOut,
  User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTheme } from "@/components/theme-provider";
import { CreditWalletBadge } from "@/components/shared/credit-wallet-badge";
import { updateLearnovaStore, useLearnovaStore } from "@/lib/learnova-store";
import { useAppAuth } from "@/lib/auth-context";
import { usePremium } from "@/hooks/use-premium";
import {
  getBrowserPushState,
  requestBrowserPushPermission,
  sendBrowserNotification,
} from "@/lib/rewards";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/lib/i18n";
import MobileNav from "./mobile-nav";

export default function Header() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [, navigate] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLang();
  const { toast } = useToast();
  const { user, signOut, isSignedIn, isSigningOut } = useAppAuth();
  const { profile, papers, revisionTopics, teacherListings, notifications } = useLearnovaStore();
  const { isPremium, isOwner } = usePremium();
  const [pushState, setPushState] = useState(() => getBrowserPushState());

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const items: { id: string; title: string; subtitle: string; href: string; kind: "paper" | "note" | "course" }[] = [];

    papers
      .filter(
        (p) =>
          p.licenseStatus !== "Takedown" &&
          (p.title.toLowerCase().includes(q) ||
            p.syllabusCode.toLowerCase().includes(q) ||
            p.subject.toLowerCase().includes(q) ||
            p.qualification.toLowerCase().includes(q)),
      )
      .slice(0, 4)
      .forEach((p) => {
        items.push({
          id: p.id,
          title: p.title,
          subtitle: `${p.qualification} · ${p.board} · ${p.resourceType}`,
          href: `/past-papers?q=${encodeURIComponent(p.syllabusCode)}`,
          kind: "paper",
        });
      });

    revisionTopics
      .filter(
        (t) =>
          t.topicTitle.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q) ||
          t.chapter.toLowerCase().includes(q),
      )
      .slice(0, 3)
      .forEach((t) => {
        items.push({
          id: t.id,
          title: t.topicTitle,
          subtitle: `${t.qualification} ${t.syllabusCode} · ${t.chapter}`,
          href: `/study-materials?q=${encodeURIComponent(t.subject)}`,
          kind: "note",
        });
      });

    teacherListings
      .filter(
        (l) =>
          l.status === "Published" &&
          (l.title.toLowerCase().includes(q) ||
            l.courseType.toLowerCase().includes(q) ||
            l.teacherName.toLowerCase().includes(q)),
      )
      .slice(0, 3)
      .forEach((l) => {
        items.push({
          id: l.id,
          title: l.title,
          subtitle: `${l.courseType} · ${l.teacherName}`,
          href: `/courses`,
          kind: "course",
        });
      });

    return items;
  }, [query, papers, revisionTopics, teacherListings]);

  const markAllRead = () => {
    updateLearnovaStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 w-full shrink-0 border-b border-border/70 bg-card/95 backdrop-blur-md">
      <div className="flex h-[58px] w-full items-center justify-between gap-2 px-2.5 sm:h-[68px] sm:gap-3 sm:px-6">
        {/* Left: mobile menu + brand on phones + unified search on sm+ */}
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 lg:hidden h-9 w-9 sm:h-10 sm:w-10"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Link href="/dashboard" className="flex items-center gap-2 sm:hidden min-w-0">
            <div className="h-7 w-7 shrink-0 rounded-lg bg-white p-0.5 shadow-sm overflow-hidden border border-border/60">
              <img src="/brand-logo.jpeg" alt="TheStandardStudy" className="h-full w-full object-contain" />
            </div>
            <span className="truncate text-sm font-bold font-display text-foreground">
              TheStandardStudy
            </span>
          </Link>

          <div className="relative hidden sm:block w-full max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && query.trim()) {
                  navigate(`/past-papers?q=${encodeURIComponent(query.trim())}`);
                  setSearchOpen(false);
                }
              }}
              placeholder={t("header.search")}
              className="h-10 w-full rounded-full border border-border/70 bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition"
            />

            {searchOpen && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
                {searchResults.length === 0 ? (
                  <div className="px-4 py-5 text-center text-sm text-muted-foreground">
                    No direct matches for "{query}". Press Enter to search Past Papers.
                  </div>
                ) : (
                  <ul className="divide-y divide-border/60">
                    {searchResults.map((item) => {
                      const Icon =
                        item.kind === "paper"
                          ? FileText
                          : item.kind === "note"
                            ? FolderOpen
                            : BookOpen;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              navigate(item.href);
                              setSearchOpen(false);
                              setQuery("");
                            }}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-muted/70"
                          >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-foreground">
                                {item.title}
                              </div>
                              <div className="truncate text-xs text-muted-foreground">
                                {item.subtitle}
                              </div>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileSearchOpen((v) => !v)}
            className="sm:hidden h-9 w-9 rounded-full text-muted-foreground hover:text-foreground"
            aria-label="Search papers and topics"
          >
            <Search className="h-[18px] w-[18px]" />
          </Button>

          {!isPremium && !isOwner && (
            <Link
              href="/premium"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#b8862e] to-[#d4a34b] px-3.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105 whitespace-nowrap"
            >
              <Crown className="h-3.5 w-3.5 shrink-0" />
              <span>{t("header.upgrade")}</span>
            </Link>
          )}
          <div className="hidden md:flex items-center gap-2">
            {user && <CreditWalletBadge className="hidden md:inline-flex" />}
          </div>

          <button
            type="button"
            onClick={() => {
              const next = lang === "en" ? "bn" : "en";
              toggleLang();
              toast({
                title: next === "bn" ? "বাংলা ভাষা চালু হয়েছে" : "English language active",
                description: next === "bn"
                  ? "নেভিগেশন এবং SSC/HSC নির্দেশিকা বাংলায় দেখানো হচ্ছে।"
                  : "Navigation and interface switched back to English.",
              });
            }}
            className="inline-flex h-8 sm:h-9 items-center gap-1 rounded-full border border-border/70 bg-background px-2.5 text-[11px] font-bold text-foreground transition hover:border-primary/50 hover:bg-muted whitespace-nowrap cursor-pointer"
            title="Switch between English and Bangla (বাংলা)"
            aria-label="Switch language between English and Bangla"
          >
            <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>{lang === "en" ? "বাংলা" : "EN"}</span>
          </button>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </Button>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 w-9 rounded-full text-muted-foreground hover:text-foreground"
                aria-label="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl p-0 overflow-hidden">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <span className="text-sm font-bold font-display">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
            {pushState !== "granted" && pushState !== "unsupported" && (
              <div className="flex items-center justify-between gap-2 border-b border-border bg-primary/[0.04] px-4 py-2.5">
                <span className="text-xs text-muted-foreground">Get streak &amp; exam push alerts</span>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await requestBrowserPushPermission();
                    setPushState(res);
                    if (res === "granted") {
                      sendBrowserNotification("TheStandardStudy", "Study reminders are now active!");
                      toast({ title: "Push notifications enabled!" });
                    }
                  }}
                  className="text-xs font-semibold text-primary hover:underline whitespace-nowrap"
                >
                  Enable
                </button>
              </div>
            )}
            <div className="max-h-72 overflow-y-auto divide-y divide-border/60">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    updateLearnovaStore((prev) => ({
                      ...prev,
                      notifications: prev.notifications.map((x) =>
                        x.id === n.id ? { ...x, read: true } : x,
                      ),
                    }));
                    if (n.href) navigate(n.href);
                  }}
                  className={`flex w-full flex-col gap-0.5 px-4 py-3 text-left transition hover:bg-muted/60 ${
                    n.read ? "opacity-70" : "bg-primary/[0.04]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">{n.title}</span>
                    <span className="text-[11px] text-muted-foreground shrink-0">{n.time}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">{n.body}</p>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Link
          href="/exam-prep"
          className="hidden md:flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
          title="Curriculum & Exam Hub"
        >
          <Globe className="h-[18px] w-[18px]" />
        </Link>

        <Popover>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-full border border-border/70 bg-background py-1 pl-1 pr-1 sm:pr-3 transition hover:border-primary/40 cursor-pointer"
              aria-label="Open account menu"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {(profile.name || user.firstName || "S").charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:flex flex-col items-start leading-tight min-w-0">
                <span className="max-w-[120px] truncate text-xs font-bold text-foreground">
                  {profile.name}
                </span>
                <span className="flex items-center gap-1 text-[10.5px] font-semibold text-primary">
                  <Crown className="h-2.5 w-2.5" />
                  {profile.plan}
                </span>
              </div>
              <ChevronDown className="hidden sm:block h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-60 rounded-2xl p-2 space-y-1">
            <div className="px-3 py-2 border-b border-border/70 mb-1">
              <div className="truncate text-sm font-bold text-foreground">{profile.name}</div>
              <div className="truncate text-[11px] text-muted-foreground">{profile.email || user.email}</div>
            </div>
            <Link
              href="/profile"
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-muted"
            >
              <UserIcon className="h-4 w-4 text-primary" />
              <span>{lang === "bn" ? "প্রোফাইল ও সেটিংস" : "Profile & Settings"}</span>
            </Link>
            {!isPremium && !isOwner && (
              <Link
                href="/premium"
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300 transition hover:bg-amber-500/10"
              >
                <Crown className="h-4 w-4" />
                <span>{lang === "bn" ? "প্রিমিয়ামে আপগ্রেড" : "Upgrade to Premium"}</span>
              </Link>
            )}
            {isSignedIn && (
              <div className="mt-1 border-t border-border/70 pt-1">
                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={() => void signOut("/login")}
                  className="flex w-full items-center gap-2.5 rounded-xl bg-rose-500/10 px-3 py-2.5 text-xs font-bold text-rose-600 dark:text-rose-400 transition hover:bg-rose-500/20 disabled:opacity-60 cursor-pointer"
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
              </div>
            )}
          </PopoverContent>
        </Popover>
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="border-t border-border/60 bg-card px-3 py-2.5 sm:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && query.trim()) {
                  navigate(`/past-papers?q=${encodeURIComponent(query.trim())}`);
                  setMobileSearchOpen(false);
                  setSearchOpen(false);
                }
              }}
              placeholder="Search past papers, topics, courses…"
              className="h-10 w-full rounded-full border border-border bg-background pl-9 pr-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          {query.trim().length > 0 && searchResults.length > 0 && (
            <ul className="mt-2 divide-y divide-border/60 rounded-xl border border-border bg-background overflow-hidden">
              {searchResults.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(item.href);
                      setMobileSearchOpen(false);
                      setSearchOpen(false);
                      setQuery("");
                    }}
                    className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-xs hover:bg-muted"
                  >
                    <span className="truncate font-semibold text-foreground">{item.title}</span>
                    <span className="shrink-0 text-[10px] text-muted-foreground">{item.kind}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <MobileNav open={mobileNavOpen} onOpenChange={setMobileNavOpen} />
    </header>
  );
}
