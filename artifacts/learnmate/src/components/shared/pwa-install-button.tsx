import { useState } from "react";
import { Download, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "@/hooks/use-pwa-install";
import { Button } from "@/components/ui/button";

interface PWAInstallButtonProps {
  variant?: "header" | "sidebar" | "outline";
  className?: string;
}

export function PWAInstallButton({ variant = "header", className = "" }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === "sidebar" ? (
        <button
          type="button"
          onClick={handleClick}
          className={`flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15 whitespace-nowrap shrink-0 ${className}`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          Install App
        </button>
      ) : (
        <Button
          type="button"
          onClick={handleClick}
          variant={variant === "outline" ? "outline" : "default"}
          size="sm"
          className={`rounded-xl whitespace-nowrap shrink-0 gap-1.5 ${
            variant === "header"
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : ""
          } ${className}`}
        >
          <Download className="h-3.5 w-3.5" />
          Install App
        </Button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold font-display">Install TheStandardStudy</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Get the same synced student experience as an app on your phone or computer.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-primary/10 px-3 py-2 text-xs font-semibold text-primary">
                  Install on iPhone or iPad (Safari)
                </div>
                <ol className="space-y-2 text-sm text-foreground/90 list-decimal pl-5">
                  <li>Tap the <strong>Share</strong> button (square with arrow up) at the bottom of Safari.</li>
                  <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                  <li>Tap <strong>Add</strong> in the top corner to install TheStandardStudy like a native app.</li>
                </ol>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  Install on Android (Chrome) or Desktop
                </div>
                <ol className="space-y-2 text-sm text-foreground/90 list-decimal pl-5">
                  <li>Tap the browser menu (<strong>⋮</strong> three dots) in Chrome or Edge.</li>
                  <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                  <li>Open TheStandardStudy anytime straight from your home screen.</li>
                </ol>
                <p className="text-[11px] text-muted-foreground border-t border-border pt-2">
                  On iPhone? Open this site in <strong>Safari</strong>, tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.
                </p>
              </div>
            )}

            <Button onClick={() => setShowGuide(false)} className="mt-5 w-full rounded-xl">
              Got it
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
