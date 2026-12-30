import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Coins, Crown, Infinity as InfinityIcon, Sparkles } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { fetchWalletStatus, type WalletStatusPayload } from "@/lib/cloud-sync-client";
import { cn } from "@/lib/utils";

interface CreditWalletBadgeProps {
  className?: string;
  refreshKey?: number;
}

export function CreditWalletBadge({ className, refreshKey = 0 }: CreditWalletBadgeProps) {
  const [wallet, setWallet] = useState<WalletStatusPayload | null>(null);

  useEffect(() => {
    let active = true;
    fetchWalletStatus().then((data) => {
      if (active && data) setWallet(data);
    });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  if (!wallet) return null;

  const isUnlimited = wallet.plan === "owner" || wallet.limit === null;
  const pct =
    !isUnlimited && wallet.limit && wallet.limit > 0
      ? Math.max(0, Math.min(100, Math.round(((wallet.remaining ?? 0) / wallet.limit) * 100)))
      : 100;
  const low = !isUnlimited && (wallet.remaining ?? 0) <= Math.max(3, Math.round((wallet.limit ?? 20) * 0.15));

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
            wallet.plan === "owner"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : low
                ? "border-amber-500/45 bg-amber-500/10 text-amber-800 dark:text-amber-200"
                : "border-border/70 bg-card text-foreground hover:bg-muted/60",
            className,
          )}
        >
          {wallet.plan === "owner" ? (
            <InfinityIcon className="h-3.5 w-3.5" />
          ) : (
            <Coins className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          )}
          <span>
            {isUnlimited
              ? "Unlimited AI Credits"
              : `${wallet.remaining?.toLocaleString()}/${wallet.limit?.toLocaleString()} credits${wallet.period === "day" ? " today" : " mo"}`}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 rounded-2xl p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-bold">
              <Sparkles className="h-4 w-4 text-primary" />
              Unified AI Credit Wallet
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {wallet.plan === "owner"
                ? "Owner account — unlimited access across every AI tool."
                : wallet.plan === "premium"
                  ? "Premium monthly fair-use pool across Tutor, IELTS, Summarizer & Language."
                  : "Free daily credits shared across Tutor, IELTS, Summarizer & Language."}
            </p>
          </div>
        </div>

        {!isUnlimited && wallet.limit !== null && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span>{wallet.used.toLocaleString()} used</span>
              <span>{wallet.remaining?.toLocaleString()} left</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  low ? "bg-amber-500" : "bg-primary",
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        <div className="rounded-xl bg-muted/40 border border-border/60 p-2.5 space-y-1 text-[11px]">
          <div className="font-semibold text-foreground mb-1">Credit cost per tool</div>
          <div className="flex justify-between text-muted-foreground"><span>AI Tutor / Language / Voice turn</span><span className="font-medium text-foreground">1</span></div>
          <div className="flex justify-between text-muted-foreground"><span>Topic Summary (text) / Coach / R&L</span><span className="font-medium text-foreground">2</span></div>
          <div className="flex justify-between text-muted-foreground"><span>Photo Summary / Essay Marking</span><span className="font-medium text-foreground">3</span></div>
          <div className="flex justify-between text-muted-foreground"><span>Full AI IELTS Mock Test</span><span className="font-medium text-foreground">5</span></div>
        </div>

        {wallet.plan === "free" && (
          <Button asChild size="sm" className="w-full rounded-xl gap-1.5">
            <Link href="/premium">
              <Crown className="h-3.5 w-3.5" />
              Upgrade for 1,500 Monthly Credits
            </Link>
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
