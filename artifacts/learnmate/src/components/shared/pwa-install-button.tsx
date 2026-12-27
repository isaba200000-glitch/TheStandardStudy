import { useState } from "react";
import { createPortal } from "react-dom";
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
  const [tab, setTab] = useState<"ios" | "android">(isIOS ? "ios" : "android");

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setTab(isIOS ? "ios" : "android");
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

      {showGuide && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold font-display">Download TheStandardStudy App</h3>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  Add TheStandardStudy to your home screen — it opens full-screen like a real phone app, no app store wait needed.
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

            <div className="mt-4 flex gap-1 rounded-xl bg-muted p-1">
              <button
                type="button"
                onClick={() => setTab("android")}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                  tab === "android" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Android (Chrome)
              </button>
              <button
                type="button"
                onClick={() => setTab("ios")}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                  tab === "ios" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                iPhone / iPad
              </button>
            </div>

            {tab === "ios" ? (
              <div className="mt-4 space-y-3">
                <ol className="space-y-2.5 text-sm text-foreground/90 list-decimal pl-5 leading-relaxed">
                  <li>Open this page in <strong>Safari</strong> on your iPhone or iPad.</li>
                  <li>Tap the <strong>Share</strong> icon (square with arrow up) at the bottom.</li>
                  <li>Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</li>
                </ol>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <ol className="space-y-2.5 text-sm text-foreground/90 list-decimal pl-5 leading-relaxed">
                  <li>Open this page in <strong>Chrome</strong> or <strong>Edge</strong> on Android.</li>
                  <li>Tap the menu button (<strong>⋮</strong> three dots) at the top right.</li>
                  <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>, then confirm.</li>
                </ol>
              </div>
            )}

            <p className="mt-4 border-t border-border pt-2.5 text-[11px] text-muted-foreground">
              Need help installing? Message us on WhatsApp at <strong>01711388418</strong>.
            </p>

            <Button onClick={() => setShowGuide(false)} className="mt-4 w-full rounded-xl">
              Got it
            </Button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
