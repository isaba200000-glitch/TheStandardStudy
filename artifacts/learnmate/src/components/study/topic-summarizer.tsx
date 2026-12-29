import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  Camera,
  Check,
  Copy,
  Crown,
  Download,
  FileSearch,
  FileText,
  ImagePlus,
  Loader2,
  NotebookPen,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { getAuthToken } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Markdown } from "@/components/markdown";
import { apiUrl } from "@/lib/api-url";
import { compressImageToDataUrl, isSupportedImageFile } from "@/lib/image-utils";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type SummaryStyle = "executive" | "deep_guide" | "flashcards" | "formula_sheet" | "simple";

interface QuotaInfo {
  plan: "free" | "premium" | "owner";
  used: number;
  limit: number | null;
  remaining: number | null;
  period: "day" | "month" | "unlimited";
  costs?: { text: number; photo: number };
}

interface RagCitation {
  citationId: string;
  documentId: string;
  title: string;
  pageNumber: number | null;
  excerpt: string;
  relevance: number;
}

interface FollowUpTurn {
  role: "user" | "assistant";
  text: string;
}

const STYLES: Array<{ id: SummaryStyle; label: string; desc: string }> = [
  { id: "executive", label: "Exam Brief", desc: "High-yield key points & traps" },
  { id: "deep_guide", label: "Deep Guide", desc: "Full ChatGPT-style tutorial" },
  { id: "flashcards", label: "Flashcards", desc: "Active-recall Q&A pairs" },
  { id: "formula_sheet", label: "Formula Sheet", desc: "Equations, units & rules" },
  { id: "simple", label: "Simple EL15", desc: "Clear analogy, zero jargon" },
];

export default function TopicSummarizer() {
  const { toast } = useToast();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [quotaLoading, setQuotaLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [qualification, setQualification] = useState("IGCSE");
  const [text, setText] = useState("");
  const [style, setStyle] = useState<SummaryStyle>("executive");
  const [useLibraryRag, setUseLibraryRag] = useState(true);

  const [photo, setPhoto] = useState<{ dataUrl: string; name: string; wasBrightened: boolean } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsUpgrade, setNeedsUpgrade] = useState(false);

  const [summary, setSummary] = useState<string | null>(null);
  const [extractedPhotoText, setExtractedPhotoText] = useState<string | null>(null);
  const [showPhotoOcr, setShowPhotoOcr] = useState(false);
  const [citations, setCitations] = useState<RagCitation[]>([]);
  const [ragStats, setRagStats] = useState<{ chunksSearched: number; docsSearched: number; notesSearched: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [savedNote, setSavedNote] = useState(false);

  const [followUps, setFollowUps] = useState<FollowUpTurn[]>([]);
  const [followUpInput, setFollowUpInput] = useState("");
  const [followUpLoading, setFollowUpLoading] = useState(false);

  const fetchQuota = async () => {
    try {
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/ai/summarize-topic/quota"), {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (res.ok) {
        const data = (await res.json()) as QuotaInfo;
        setQuota(data);
      }
    } catch {
      // non-fatal
    } finally {
      setQuotaLoading(false);
    }
  };

  useEffect(() => {
    void fetchQuota();
  }, []);

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      toast({ title: "Please choose a JPG, PNG, or WebP photo.", variant: "destructive" });
      return;
    }
    try {
      const processed = await compressImageToDataUrl(file);
      setPhoto({ dataUrl: processed.dataUrl, name: file.name, wasBrightened: processed.wasBrightened });
      setError(null);
      if (processed.wasBrightened) {
        toast({ title: "Photo brightened automatically for clearer reading." });
      }
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Could not read that image.",
        variant: "destructive",
      });
    }
  };

  const handleTextFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 1_000_000) {
      toast({ title: "Please choose a text file under 1 MB.", variant: "destructive" });
      return;
    }
    try {
      const content = await file.text();
      setText(content.slice(0, 60_000));
      if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, ""));
      toast({ title: `Loaded "${file.name}"` });
    } catch {
      toast({ title: "Could not read that text file.", variant: "destructive" });
    }
  };

  const handleSummarize = async () => {
    if (!photo && text.trim().length < 10) {
      setError("Please enter a topic, paste notes (at least 10 characters), or attach a photo.");
      return;
    }
    setLoading(true);
    setError(null);
    setNeedsUpgrade(false);
    setSummary(null);
    setExtractedPhotoText(null);
    setCitations([]);
    setRagStats(null);
    setFollowUps([]);
    setSavedNote(false);

    try {
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/ai/summarize-topic"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: title.trim() || "Study Topic Summary",
          subject: subject.trim() || undefined,
          qualification,
          text: text.trim(),
          style,
          useLibraryRag,
          imageDataUrl: photo?.dataUrl || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.quota) {
        setQuota((prev) => ({ ...(prev ?? data.quota), ...data.quota }));
      }
      if (!res.ok) {
        if (data.upgrade) setNeedsUpgrade(true);
        throw new Error(data.error || "Could not generate summary right now.");
      }
      setSummary(data.summary || "");
      setExtractedPhotoText(data.extractedPhotoText || null);
      setCitations(Array.isArray(data.citations) ? data.citations : []);
      setRagStats(data.ragStats || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const handleFollowUp = async () => {
    const q = followUpInput.trim();
    if (!q || !summary || followUpLoading) return;
    setFollowUpInput("");
    setFollowUps((prev) => [...prev, { role: "user", text: q }]);
    setFollowUpLoading(true);

    try {
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/ai/summarize-topic/followup"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ question: q, summaryContext: summary }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Follow-up failed.");
      setFollowUps((prev) => [...prev, { role: "assistant", text: data.answer || "" }]);
    } catch (err) {
      setFollowUps((prev) => [
        ...prev,
        { role: "assistant", text: err instanceof Error ? err.message : "Could not answer that follow-up." },
      ]);
    } finally {
      setFollowUpLoading(false);
    }
  };

  const copySummary = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
      toast({ title: "Summary copied to clipboard" });
    } catch {
      toast({ title: "Could not copy summary", variant: "destructive" });
    }
  };

  const downloadSummary = () => {
    if (!summary) return;
    const blob = new Blob([summary], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(title.trim() || "topic-summary").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveToNotes = async () => {
    if (!summary || savingNote || savedNote) return;
    setSavingNote(true);
    try {
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/notes"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: title.trim() || "AI Topic Summary",
          content: summary,
          subject: subject.trim() || qualification,
          tags: ["AI Summary", qualification],
        }),
      });
      if (!res.ok) throw new Error("Could not save note.");
      setSavedNote(true);
      toast({ title: "Saved to Smart Notes!" });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Could not save to Smart Notes.",
        variant: "destructive",
      });
    } finally {
      setSavingNote(false);
    }
  };

  const resetAll = () => {
    setSummary(null);
    setExtractedPhotoText(null);
    setCitations([]);
    setRagStats(null);
    setFollowUps([]);
    setError(null);
    setNeedsUpgrade(false);
    setSavedNote(false);
  };

  const creditCostPreview = photo ? (quota?.costs?.photo ?? 2) : (quota?.costs?.text ?? 1);

  return (
    <div className="space-y-5">
      {/* Plan & Credit Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-500/[0.08] via-violet-500/[0.06] to-emerald-500/[0.06] px-4 py-3.5 sm:px-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-extrabold font-display text-foreground sm:text-base">
                AI Topic Summarizer (Text + Photo + RAG)
              </h2>
              {!quotaLoading && quota?.plan === "premium" && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  <Crown className="h-3 w-3" /> Premium
                </span>
              )}
              {!quotaLoading && quota?.plan === "owner" && (
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Crown className="h-3 w-3" /> Unlimited
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {quotaLoading
                ? "Checking your summary credits…"
                : quota?.plan === "owner"
                  ? "Unlimited text & photo summaries enabled."
                  : quota?.plan === "premium"
                    ? `Unlimited daily summaries · ${quota.remaining ?? 0}/${quota.limit ?? 300} credits left this month (Text = 1 credit · Photo = 2 credits)`
                    : `${quota?.remaining ?? 2}/${quota?.limit ?? 2} free summaries left today (resets daily). Upgrade for unlimited daily access.`}
            </p>
          </div>
        </div>

        {!quotaLoading && quota?.plan === "free" && (
          <Button asChild size="sm" className="rounded-xl bg-amber-500 font-bold text-slate-950 hover:bg-amber-400 gap-1.5">
            <Link href="/premium">
              <Crown className="h-3.5 w-3.5" /> Go Unlimited
            </Link>
          </Button>
        )}
      </div>

      {/* Composer Card */}
      <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-6 space-y-4">
        {/* Context row */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Topic title (e.g., Photosynthesis)"
            className="rounded-xl"
          />
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject (e.g., Biology 0610)"
            className="rounded-xl"
          />
          <select
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className="h-10 rounded-xl border border-input bg-background px-3 text-xs font-semibold"
            aria-label="Qualification level"
          >
            {["IGCSE", "GCSE", "A-Level", "SSC", "HSC", "IELTS", "SAT", "University"].map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </div>

        {/* Summary style selector */}
        <div className="flex flex-wrap gap-2">
          {STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStyle(s.id)}
              className={cn(
                "rounded-xl border px-3 py-1.5 text-left transition",
                style === s.id
                  ? "border-indigo-600 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-100"
                  : "border-border bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              <div className="text-xs font-bold">{s.label}</div>
              <div className="hidden text-[10px] opacity-80 sm:block">{s.desc}</div>
            </button>
          ))}
        </div>

        {/* Main ChatGPT-like composer box */}
        <div className="rounded-2xl border-2 border-border bg-background p-3 focus-within:border-indigo-500/70 transition space-y-3">
          {photo && (
            <div className="flex items-center gap-3 rounded-xl border bg-muted/40 p-2">
              <img
                src={photo.dataUrl}
                alt="Attached study page"
                className="h-16 w-16 rounded-lg object-cover border"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold">{photo.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  Ready for AI vision reading & summary
                  {photo.wasBrightened ? " · Auto-brightened" : ""}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0"
                onClick={() => setPhoto(null)}
                aria-label="Remove photo"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            placeholder="Paste textbook notes, a chapter excerpt, lecture text, or type any topic — or attach a photo of your page below…"
            className="resize-y border-0 bg-transparent p-1 text-sm shadow-none focus-visible:ring-0"
          />

          {/* Bottom toolbar inside composer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => void handleImagePick(e)}
              />
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => void handleImagePick(e)}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.csv,.html,.htm"
                className="hidden"
                onChange={(e) => void handleTextFilePick(e)}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 gap-1.5 rounded-lg text-xs"
                onClick={() => cameraInputRef.current?.click()}
              >
                <Camera className="h-3.5 w-3.5" /> Take Photo
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 gap-1.5 rounded-lg text-xs"
                onClick={() => imageInputRef.current?.click()}
              >
                <ImagePlus className="h-3.5 w-3.5" /> Upload Picture
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 gap-1.5 rounded-lg text-xs"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" /> Text File
              </Button>
            </div>

            <Button
              type="button"
              disabled={loading || (!photo && text.trim().length < 10)}
              onClick={() => void handleSummarize()}
              className="h-9 gap-2 rounded-xl bg-indigo-600 px-5 font-bold text-white hover:bg-indigo-700"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Summarizing…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Summarize
                  {quota?.plan !== "owner" && (
                    <span className="text-[11px] opacity-85">
                      ({creditCostPreview} {creditCostPreview === 1 ? "credit" : "credits"})
                    </span>
                  )}
                </>
              )}
            </Button>
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={useLibraryRag}
            onChange={(e) => setUseLibraryRag(e.target.checked)}
            className="h-4 w-4 rounded accent-indigo-600"
          />
          Cross-check with my saved Documents & Smart Notes (RAG grounding)
        </label>
      </div>

      {/* Upgrade Wall / Error Banner */}
      {error && (
        <div
          className={cn(
            "rounded-2xl border p-4 text-sm flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
            needsUpgrade
              ? "border-amber-400/70 bg-amber-50/90 text-amber-950 dark:border-amber-700 dark:bg-amber-950/35 dark:text-amber-100"
              : "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200",
          )}
        >
          <span>{error}</span>
          {needsUpgrade && (
            <Button asChild size="sm" className="shrink-0 rounded-xl bg-amber-500 font-bold text-slate-950 hover:bg-amber-400 gap-1.5">
              <Link href="/premium">
                <Crown className="h-3.5 w-3.5" /> Upgrade to Premium
              </Link>
            </Button>
          )}
        </div>
      )}

      {/* Generated Summary Card */}
      {summary && (
        <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              RAG-Grounded Summary
              {ragStats && ragStats.chunksSearched > 0 && (
                <span className="font-medium text-muted-foreground">
                  · {ragStats.chunksSearched} passage{ragStats.chunksSearched !== 1 ? "s" : ""} verified
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button size="sm" variant="outline" className="h-8 gap-1.5 rounded-lg text-xs" onClick={() => void copySummary()}>
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button size="sm" variant="outline" className="h-8 gap-1.5 rounded-lg text-xs" onClick={downloadSummary}>
                <Download className="h-3.5 w-3.5" /> .md
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-8 gap-1.5 rounded-lg text-xs"
                disabled={savingNote || savedNote}
                onClick={() => void saveToNotes()}
              >
                {savingNote ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : savedNote ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <NotebookPen className="h-3.5 w-3.5" />
                )}
                {savedNote ? "Saved" : "Save to Notes"}
              </Button>
              <Button size="sm" variant="ghost" className="h-8 gap-1.5 rounded-lg text-xs" onClick={resetAll}>
                <RotateCcw className="h-3.5 w-3.5" /> New
              </Button>
            </div>
          </div>

          <div className="prose-sm sm:prose max-w-none">
            <Markdown content={summary} />
          </div>

          {/* Photo OCR transparency toggle */}
          {extractedPhotoText && (
            <div className="rounded-xl border bg-muted/30 p-3">
              <button
                type="button"
                onClick={() => setShowPhotoOcr((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-bold text-foreground"
              >
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-indigo-600" />
                  View text extracted from your photo
                </span>
                <span className="text-muted-foreground">{showPhotoOcr ? "Hide" : "Show"}</span>
              </button>
              {showPhotoOcr && (
                <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
                  {extractedPhotoText}
                </p>
              )}
            </div>
          )}

          {/* Grounded citations */}
          {citations.length > 0 && (
            <div className="space-y-2 border-t pt-4">
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <FileSearch className="h-3.5 w-3.5 text-indigo-600" />
                Sources Used ({citations.length})
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {citations.map((c) => (
                  <div key={c.citationId} className="rounded-xl border bg-muted/20 p-2.5 text-[11px]">
                    <div className="flex items-center justify-between gap-2 font-bold text-indigo-700 dark:text-indigo-300">
                      <span className="truncate">
                        [{c.citationId}] {c.title}
                        {c.pageNumber ? ` · p.${c.pageNumber}` : ""}
                      </span>
                      <span className="shrink-0 text-muted-foreground">{c.relevance}%</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-muted-foreground">{c.excerpt}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Follow-up Chat inside the same summarizer */}
          <div className="space-y-3 border-t pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Ask a Follow-Up Question
            </h3>
            {followUps.length > 0 && (
              <div className="space-y-2.5">
                {followUps.map((turn, i) => (
                  <div
                    key={i}
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 text-xs sm:text-sm",
                      turn.role === "user"
                        ? "ml-auto max-w-[85%] bg-indigo-600 text-white"
                        : "bg-muted/60 text-foreground",
                    )}
                  >
                    {turn.role === "assistant" ? <Markdown content={turn.text} /> : turn.text}
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <Input
                value={followUpInput}
                onChange={(e) => setFollowUpInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && void handleFollowUp()}
                placeholder="e.g., Give me 2 exam questions based on this summary…"
                className="rounded-xl"
              />
              <Button
                type="button"
                disabled={followUpLoading || !followUpInput.trim()}
                onClick={() => void handleFollowUp()}
                className="shrink-0 rounded-xl bg-indigo-600 hover:bg-indigo-700"
                aria-label="Send follow-up"
              >
                {followUpLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
