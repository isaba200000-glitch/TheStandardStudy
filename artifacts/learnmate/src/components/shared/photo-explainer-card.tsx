import { useRef, useState } from "react";
import {
  Camera,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
  Upload,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Markdown } from "@/components/markdown";
import { apiUrl } from "@/lib/api-url";
import { useLearnovaStore } from "@/lib/learnova-store";
import { awardXp } from "@/lib/rewards";
import { useToast } from "@/hooks/use-toast";
import {
  compressImageToDataUrl,
  isSupportedImageFile,
} from "@/lib/image-utils";

interface PhotoExplainerCardProps {
  compact?: boolean;
  onClose?: () => void;
  onExplainComplete?: (result: { question: string; explanation: string }) => void;
}

export function PhotoExplainerCard({
  compact = false,
  onClose,
  onExplainComplete,
}: PhotoExplainerCardProps) {
  const { profile } = useLearnovaStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [subject, setSubject] = useState(profile.subjects[0] || "Physics");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      toast({ title: "Please choose an image file (JPG, PNG, or WebP).", variant: "destructive" });
      return;
    }
    setErrorMsg(null);
    setAnswer(null);
    try {
      const processed = await compressImageToDataUrl(file);
      setImageDataUrl(processed.dataUrl);
      if (processed.wasBrightened) {
        toast({ title: "Photo brightened automatically for clearer reading." });
      }
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Could not load photo.",
        variant: "destructive",
      });
    }
  };

  const handleExplain = async () => {
    if (!imageDataUrl || loading) return;
    setLoading(true);
    setErrorMsg(null);

    try {
      const payload = JSON.stringify({
        imageDataUrl,
        question: question.trim(),
        subject,
        board: profile.examBoard,
        qualification: profile.qualification,
      });
      const urls = Array.from(
        new Set([apiUrl("/gemini/explain-photo"), "/api/gemini/explain-photo"]),
      );
      let replyText = "";
      let lastErr: Error | null = null;
      for (const u of urls) {
        try {
          const res = await fetch(u, {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: payload,
          });
          const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
          if (!res.ok || !data.reply?.trim()) {
            lastErr = new Error(
              data.error || "Could not read this photo right now. Please try again.",
            );
            continue;
          }
          replyText = data.reply.trim();
          break;
        } catch (e) {
          lastErr = e instanceof Error ? e : new Error("Could not reach the tutor.");
        }
      }
      if (!replyText) {
        throw lastErr ?? new Error("Could not read this photo right now. Please try again.");
      }
      setAnswer(replyText);
      awardXp(15, `Explained a ${subject} study photo`);
      toast({ title: "Photo explained (+15 XP)" });
      onExplainComplete?.({
        question: question.trim() || `Photo of my ${subject} notes/textbook`,
        explanation: replyText,
      });
    } catch (err) {
      const msg =
        err instanceof Error && err.message && !/failed to fetch/i.test(err.message)
          ? err.message
          : "Could not reach the photo explainer right now. Please tap Retry.";
      setErrorMsg(msg);
      toast({ title: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={compact ? "rounded-2xl border border-border bg-card p-3.5 sm:p-4 shadow-sm space-y-3" : "rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm space-y-4"}>
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="space-y-0.5 min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-primary shrink-0" />
            <h2 className={compact ? "text-sm font-bold font-display text-foreground" : "text-base font-bold font-display text-foreground"}>
              {compact ? "Photo Notes Explainer" : "Snap a Photo of Your Notes or Textbook"}
            </h2>
          </div>
          {!compact && (
            <p className="text-xs text-muted-foreground leading-relaxed">
              Take a picture of a textbook page, handwritten notes, or exam question — your AI teacher will read it and explain it step by step in simple, clear English.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs font-semibold"
            aria-label="Subject for photo"
          >
            {Array.from(
              new Set([
                ...profile.subjects,
                "Physics",
                "Mathematics",
                "Chemistry",
                "Biology",
                "ICT",
                "English",
                "Economics",
                "Accounting",
              ]),
            ).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close photo panel"
              className="rounded-lg border border-border px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              Close
            </button>
          )}
        </div>
      </div>

      {/* Hidden inputs for Camera & File Upload */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFilePicked}
        className="hidden"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/*"
        onChange={handleFilePicked}
        className="hidden"
      />

      {!imageDataUrl ? (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 text-center">
          <Button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="rounded-xl bg-primary text-primary-foreground gap-2 w-full sm:w-auto"
          >
            <Camera className="h-4 w-4" /> Take Photo with Camera
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl gap-2 w-full sm:w-auto"
          >
            <Upload className="h-4 w-4" /> Upload Image from Device
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-border bg-muted/30">
            <img
              src={imageDataUrl}
              alt="Uploaded study page preview"
              className={compact ? "max-h-56 w-full object-contain mx-auto" : "max-h-80 w-full object-contain mx-auto"}
            />
            <button
              type="button"
              onClick={() => {
                setImageDataUrl(null);
                setAnswer(null);
                setErrorMsg(null);
              }}
              className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-900"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>

          <Textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={2}
            placeholder="Optional: Ask something specific about this photo (e.g., 'Explain question 3 in easy words' or leave blank to explain the whole page)..."
            className="rounded-xl resize-none text-base sm:text-sm"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => cameraInputRef.current?.click()}
                className="rounded-lg gap-1.5 text-xs"
              >
                <Camera className="h-3.5 w-3.5" /> Retake
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg gap-1.5 text-xs"
              >
                <Upload className="h-3.5 w-3.5" /> Change Photo
              </Button>
            </div>
            <Button
              type="button"
              onClick={() => void handleExplain()}
              disabled={loading}
              className="rounded-xl bg-primary text-primary-foreground gap-2 px-5"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Reading Your Photo…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" /> Explain Simply
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-xs text-destructive">
          <span>{errorMsg}</span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => void handleExplain()}
            className="h-7 rounded-lg gap-1 text-xs"
          >
            <RefreshCw className="h-3 w-3" /> Retry
          </Button>
        </div>
      )}

      {answer && (
        <div className="rounded-xl border border-primary/25 bg-accent/35 p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
            <CheckCircle2 className="h-4 w-4" /> Clear Teacher Explanation
          </div>
          <div className="text-sm leading-relaxed text-foreground">
            <Markdown content={answer} />
          </div>
        </div>
      )}
    </div>
  );
}
