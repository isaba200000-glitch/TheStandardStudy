import { ShieldAlert, Copy, Check, BellRing } from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_BLOCKED_SITES,
  updateLearnovaStore,
  useLearnovaStore,
} from "@/lib/learnova-store";
import { cn } from "@/lib/utils";

const SITE_LABELS: Record<string, string> = {
  "instagram.com": "Instagram",
  "youtube.com": "YouTube",
  "facebook.com": "Facebook",
  "tiktok.com": "TikTok",
  "snapchat.com": "Snapchat",
  "x.com": "X (Twitter)",
};

export function FocusShieldCard() {
  const { focusShield } = useLearnovaStore();
  const [copied, setCopied] = useState(false);

  const toggleSite = (site: string) => {
    updateLearnovaStore((prev) => {
      const exists = prev.focusShield.blockedSites.includes(site);
      return {
        ...prev,
        focusShield: {
          ...prev.focusShield,
          blockedSites: exists
            ? prev.focusShield.blockedSites.filter((s) => s !== site)
            : [...prev.focusShield.blockedSites, site],
        },
      };
    });
  };

  const copyBlocklist = async () => {
    const text = focusShield.blockedSites.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="glass-card rounded-2xl p-4 space-y-3 border border-rose-500/25">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground">Social Media Shield</h3>
            <p className="text-[11px] text-muted-foreground">
              Distraction detection & study blocklist
            </p>
          </div>
        </div>
        <span className="rounded-lg bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
          {focusShield.blockedSites.length} blocked
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {DEFAULT_BLOCKED_SITES.map((site) => {
          const active = focusShield.blockedSites.includes(site);
          return (
            <button
              key={site}
              type="button"
              onClick={() => toggleSite(site)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-semibold transition border",
                active
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                  : "border-border bg-secondary/50 text-muted-foreground hover:text-foreground",
              )}
            >
              {SITE_LABELS[site] || site}
            </button>
          );
        })}
      </div>

      <div className="space-y-2 pt-1 border-t border-border/60">
        <label className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-foreground">Distraction Mode (3-strike alert)</span>
          <Switch
            checked={focusShield.distractionMode}
            onCheckedChange={(v) =>
              updateLearnovaStore((prev) => ({
                ...prev,
                focusShield: { ...prev.focusShield, distractionMode: v },
              }))
            }
          />
        </label>
        <label className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <BellRing className="h-3.5 w-3.5 text-amber-500" />
            Warning chime on tab switch
          </span>
          <Switch
            checked={focusShield.alarmSoundEnabled}
            onCheckedChange={(v) =>
              updateLearnovaStore((prev) => ({
                ...prev,
                focusShield: { ...prev.focusShield, alarmSoundEnabled: v },
              }))
            }
          />
        </label>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-full rounded-xl text-xs gap-1.5"
        onClick={copyBlocklist}
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? "Copied blocklist!" : "Copy Blocklist (for Screen Time / Blockers)"}
      </Button>

      <p className="text-[10.5px] leading-relaxed text-muted-foreground">
        Browsers cannot force-close other apps like Instagram or YouTube on their own. When you start Strict Focus Mode, TheStandardStudy immediately detects app/tab switching (3 strikes fails the session) and alerts you to return.
      </p>
    </div>
  );
}
