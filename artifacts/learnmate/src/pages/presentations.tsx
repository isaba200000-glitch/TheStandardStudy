import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Loader2,
  Maximize2,
  Minimize2,
  Plus,
  Presentation,
  Printer,
  RefreshCw,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiUrl } from "@/lib/api-url";
import { awardXp } from "@/lib/rewards";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type SlideLayout = "title" | "bullets" | "split" | "stat" | "quote" | "summary";

interface SlideItem {
  id: string;
  layout: SlideLayout;
  kicker: string;
  title: string;
  bullets: string[];
  statValue?: string;
  statLabel?: string;
  speakerNotes: string;
  callout?: string;
}

interface DeckData {
  id: string;
  title: string;
  subtitle: string;
  theme: DeckThemeId;
  slides: SlideItem[];
  updatedAt: string;
}

type DeckThemeId = "ivory" | "slate" | "sage" | "midnight";

const DECK_THEMES: Record<
  DeckThemeId,
  {
    name: string;
    canvas: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    accentBg: string;
    border: string;
  }
> = {
  ivory: {
    name: "Warm Notebook",
    canvas: "bg-[#faf8f4] text-[#1c1a17]",
    surface: "bg-white",
    text: "text-[#1c1a17]",
    muted: "text-[#5c564c]",
    accent: "text-[#1e5e4b]",
    accentBg: "bg-[#1e5e4b]/10 text-[#1e5e4b]",
    border: "border-[#e6e0d6]",
  },
  slate: {
    name: "Clean Paper",
    canvas: "bg-[#f8f9f7] text-[#1b2621]",
    surface: "bg-white",
    text: "text-[#1b2621]",
    muted: "text-[#4c5b54]",
    accent: "text-[#1f4e68]",
    accentBg: "bg-[#1f4e68]/10 text-[#1f4e68]",
    border: "border-[#dce1da]",
  },
  sage: {
    name: "Chalkboard Green",
    canvas: "bg-[#152822] text-[#f2f6f4]",
    surface: "bg-[#1d352d]",
    text: "text-[#f2f6f4]",
    muted: "text-[#b6cbc1]",
    accent: "text-[#7cd4b2]",
    accentBg: "bg-[#7cd4b2]/15 text-[#b5ecd6]",
    border: "border-[#2a4a3f]",
  },
  midnight: {
    name: "Evening Study",
    canvas: "bg-[#171d23] text-[#f4f6f8]",
    surface: "bg-[#222a32]",
    text: "text-[#f4f6f8]",
    muted: "text-[#a9b5c1]",
    accent: "text-[#d9a441]",
    accentBg: "bg-[#d9a441]/15 text-[#f0cb7e]",
    border: "border-[#313b46]",
  },
};

const STORAGE_KEY = "learnova_saved_decks_v1";

const SAMPLE_PROMPTS = [
  "Newton's Laws of Motion (SSC Physics Ch. 3)",
  "Photosynthesis & Limiting Factors (IGCSE Biology)",
  "Cell Division: Mitosis & Meiosis (SSC/HSC)",
  "Simple Circuits: Ohm's Law & Power",
  "Bangladesh Liberation War 1971 Overview",
];

function loadSavedDecks(): DeckData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function PresentationsPage() {
  const { toast } = useToast();
  const [savedDecks, setSavedDecks] = useState<DeckData[]>(loadSavedDecks);
  const [activeDeck, setActiveDeck] = useState<DeckData | null>(() => loadSavedDecks()[0] ?? null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("SSC / HSC Students");
  const [tone, setTone] = useState("Clear & Simple for Class");
  const [slideCount, setSlideCount] = useState(6);
  const [theme, setTheme] = useState<DeckThemeId>("ivory");

  const [generating, setGenerating] = useState(false);
  const [improvingSlide, setImprovingSlide] = useState(false);
  const [aiSlidePrompt, setAiSlidePrompt] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [presenting, setPresenting] = useState(false);
  const [showNotes, setShowNotes] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedDecks.slice(0, 12)));
    } catch {
      // ignore storage limits
    }
  }, [savedDecks]);

  useEffect(() => {
    if (!presenting || !activeDeck) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        setActiveSlideIndex((i) => Math.min(activeDeck.slides.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveSlideIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Escape") {
        setPresenting(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presenting, activeDeck]);

  const generateDeck = async (topicOverride?: string) => {
    const cleanTopic = (topicOverride ?? topic).trim();
    if (!cleanTopic || generating) return;
    setGenerating(true);
    setErrorMsg(null);

    try {
      const res = await fetch(apiUrl("/gemini/presentation"), {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: cleanTopic,
          audience,
          tone,
          slideCount,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.slides)) {
        throw new Error(data.error || "Could not create presentation right now.");
      }
      const newDeck: DeckData = {
        id: `deck-${Date.now()}`,
        title: data.title || cleanTopic,
        subtitle: data.subtitle || "",
        theme,
        slides: data.slides,
        updatedAt: new Date().toISOString(),
      };
      setActiveDeck(newDeck);
      setActiveSlideIndex(0);
      setSavedDecks((prev) => [newDeck, ...prev.filter((d) => d.id !== newDeck.id)].slice(0, 12));
      awardXp(25, `Built presentation: ${newDeck.title}`, true);
      toast({
        title: "Presentation ready (+25 XP)",
        description: `Created ${newDeck.slides.length} editable slides.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error && err.message && !/failed to fetch/i.test(err.message)
          ? err.message
          : "Could not reach the presentation builder. Please try again.";
      setErrorMsg(msg);
      toast({ title: msg, variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const updateDeck = (mutator: (deck: DeckData) => DeckData) => {
    if (!activeDeck) return;
    const next = mutator({ ...activeDeck, updatedAt: new Date().toISOString() });
    setActiveDeck(next);
    setSavedDecks((prev) => [next, ...prev.filter((d) => d.id !== next.id)].slice(0, 12));
  };

  const updateSlide = (idx: number, patch: Partial<SlideItem>) => {
    updateDeck((d) => ({
      ...d,
      slides: d.slides.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  const addBlankSlide = () => {
    if (!activeDeck) return;
    const newSlide: SlideItem = {
      id: `slide-${Date.now()}`,
      layout: "bullets",
      kicker: `Section ${activeDeck.slides.length + 1}`,
      title: "New Slide Heading",
      bullets: ["Add your first key point here", "Add a supporting example or fact"],
      speakerNotes: "Explain this slide in your own words.",
      callout: "",
    };
    updateDeck((d) => ({ ...d, slides: [...d.slides, newSlide] }));
    setActiveSlideIndex(activeDeck.slides.length);
  };

  const deleteSlide = (idx: number) => {
    if (!activeDeck || activeDeck.slides.length <= 1) return;
    updateDeck((d) => ({ ...d, slides: d.slides.filter((_, i) => i !== idx) }));
    setActiveSlideIndex((i) => Math.max(0, Math.min(i, activeDeck.slides.length - 2)));
  };

  const duplicateSlide = (idx: number) => {
    if (!activeDeck) return;
    const orig = activeDeck.slides[idx];
    if (!orig) return;
    const copy: SlideItem = {
      ...orig,
      id: `slide-${Date.now()}`,
      bullets: [...orig.bullets],
      title: `${orig.title} (Copy)`,
    };
    const nextSlides = [...activeDeck.slides];
    nextSlides.splice(idx + 1, 0, copy);
    updateDeck((d) => ({ ...d, slides: nextSlides }));
    setActiveSlideIndex(idx + 1);
    toast({ title: "Slide duplicated" });
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    if (!activeDeck) return;
    const target = idx + dir;
    if (target < 0 || target >= activeDeck.slides.length) return;
    const nextSlides = [...activeDeck.slides];
    const [moved] = nextSlides.splice(idx, 1);
    nextSlides.splice(target, 0, moved);
    updateDeck((d) => ({ ...d, slides: nextSlides }));
    setActiveSlideIndex(target);
  };

  const improveCurrentSlide = async (action: "simplify" | "expand" | "exam_tip" | "example" | "custom") => {
    if (!activeDeck || !activeDeck.slides[activeSlideIndex] || improvingSlide) return;
    const slide = activeDeck.slides[activeSlideIndex];
    setImprovingSlide(true);
    try {
      const res = await fetch(apiUrl("/gemini/presentation-improve"), {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          deckTitle: activeDeck.title,
          title: slide.title,
          bullets: slide.bullets,
          instruction: action === "custom" ? aiSlidePrompt.trim() : "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not update slide.");
      updateSlide(activeSlideIndex, {
        title: data.title || slide.title,
        bullets: Array.isArray(data.bullets) && data.bullets.length ? data.bullets : slide.bullets,
        callout: typeof data.callout === "string" ? data.callout : slide.callout,
        speakerNotes: typeof data.speakerNotes === "string" && data.speakerNotes ? data.speakerNotes : slide.speakerNotes,
      });
      setAiSlidePrompt("");
      toast({ title: "Slide improved with AI teacher help!" });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Could not improve slide right now.",
        variant: "destructive",
      });
    } finally {
      setImprovingSlide(false);
    }
  };

  const copyMarkdown = async () => {
    if (!activeDeck) return;
    const md = [
      `# ${activeDeck.title}`,
      activeDeck.subtitle ? `> ${activeDeck.subtitle}` : "",
      "",
      ...activeDeck.slides.flatMap((s, i) => [
        `## Slide ${i + 1}: ${s.title}`,
        ...s.bullets.map((b) => `- ${b}`),
        s.callout ? `**Takeaway:** ${s.callout}` : "",
        s.speakerNotes ? `*Speaker Notes:* ${s.speakerNotes}` : "",
        "",
      ]),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(md);
      toast({ title: "Copied deck outline as Markdown" });
    } catch {
      toast({ title: "Could not copy", variant: "destructive" });
    }
  };

  const downloadHtmlDeck = () => {
    if (!activeDeck) return;
    const escapeHtml = (str: string) =>
      str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const dark = activeDeck.theme === "midnight";
    const bg = dark ? "#111528" : activeDeck.theme === "ivory" ? "#faf8f4" : activeDeck.theme === "sage" ? "#f3f6f4" : "#f4f7fb";
    const fg = dark ? "#f5f7ff" : "#18181b";
    const accent = dark ? "#818cf8" : activeDeck.theme === "ivory" ? "#9a3412" : activeDeck.theme === "sage" ? "#047857" : "#0369a1";

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(activeDeck.title)}</title>
<style>
  body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:${bg}; color:${fg}; }
  .slide { min-height: 100vh; padding: 64px 8vw; display:flex; flex-direction:column; justify-content:center; border-bottom:1px solid rgba(128,128,128,.2); box-sizing:border-box; page-break-after:always; }
  .kicker { font-size:13px; letter-spacing:.08em; text-transform:uppercase; color:${accent}; font-weight:700; margin-bottom:12px; }
  h1 { font-size:48px; line-height:1.1; margin:0 0 18px; max-width:900px; }
  h2 { font-size:36px; line-height:1.15; margin:0 0 22px; max-width:900px; }
  ul { font-size:21px; line-height:1.6; max-width:820px; padding-left:24px; }
  .callout { margin-top:28px; padding:16px 20px; border-radius:12px; background:rgba(128,128,128,.1); font-size:17px; max-width:780px; }
  .notes { margin-top:20px; font-size:14px; opacity:.65; max-width:780px; }
  .stat { font-size:64px; font-weight:800; color:${accent}; margin:8px 0; }
</style>
</head>
<body>
${activeDeck.slides
  .map(
    (s, i) => `<section class="slide">
  <div class="kicker">${escapeHtml(s.kicker || `Slide ${i + 1}`)}</div>
  ${i === 0 ? `<h1>${escapeHtml(s.title)}</h1>` : `<h2>${escapeHtml(s.title)}</h2>`}
  ${s.statValue ? `<div class="stat">${escapeHtml(s.statValue)}</div><p>${escapeHtml(s.statLabel || "")}</p>` : ""}
  ${s.bullets.length ? `<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>` : ""}
  ${s.callout ? `<div class="callout">${escapeHtml(s.callout)}</div>` : ""}
  ${s.speakerNotes ? `<div class="notes">Speaker notes: ${escapeHtml(s.speakerNotes)}</div>` : ""}
</section>`,
  )
  .join("\n")}
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeDeck.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "thestandardstudy-deck"}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Presentation exported as standalone HTML" });
  };

  const themeStyle = DECK_THEMES[activeDeck?.theme ?? theme];
  const currentSlide = activeDeck?.slides[activeSlideIndex];

  return (
    <div className="space-y-6 pb-10">
      {/* Editorial Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs font-medium text-muted-foreground">
            TheStandardStudy Studio · Customizable Slide Builder
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight font-display text-foreground">
            Study Slide Maker
          </h1>
          <p className="mt-1 text-sm text-muted-foreground max-w-2xl">
            Step 1: Type your chapter or project topic · Step 2: Build clean, easy-to-read study slides · Step 3: Edit, present in class, print to PDF, or export.
          </p>
        </div>

        {activeDeck && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={copyMarkdown} className="rounded-lg gap-1.5">
              <Copy className="h-3.5 w-3.5" /> Copy Outline
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()} className="rounded-lg gap-1.5">
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </Button>
            <Button variant="outline" size="sm" onClick={downloadHtmlDeck} className="rounded-lg gap-1.5">
              <Download className="h-3.5 w-3.5" /> Export Deck
            </Button>
            <Button size="sm" onClick={() => setPresenting(true)} className="rounded-lg gap-1.5 bg-primary text-primary-foreground">
              <Maximize2 className="h-3.5 w-3.5" /> Present
            </Button>
          </div>
        )}
      </div>

      {/* Generator Bar */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-6">
            <label className="text-xs font-semibold text-foreground">1. What chapter or topic do you want slides for?</label>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void generateDeck();
              }}
              placeholder="e.g., Newton's Laws (SSC Physics Ch. 3)"
              className="mt-1.5 rounded-xl"
            />
          </div>
          <div className="md:col-span-3">
            <label className="text-xs font-semibold text-foreground">2. Class / Exam Level</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option>SSC / HSC Students</option>
              <option>IGCSE / GCSE Students</option>
              <option>A-Level / IAL Students</option>
              <option>IB / ICSE Students</option>
              <option>Beginner Friendly</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="text-xs font-semibold text-foreground">3. Teaching Style</label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              <option>Clear &amp; Simple for Class</option>
              <option>Exam Revision Summary</option>
              <option>Step-by-Step Examples</option>
              <option>Friendly Storytelling</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Slides:</span>
              <input
                type="range"
                min={4}
                max={10}
                value={slideCount}
                onChange={(e) => setSlideCount(Number(e.target.value))}
                className="w-24 accent-primary"
              />
              <span className="font-mono font-bold text-foreground tabular-nums w-5">{slideCount}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {(Object.keys(DECK_THEMES) as DeckThemeId[]).map((tid) => (
                <button
                  key={tid}
                  type="button"
                  onClick={() => {
                    setTheme(tid);
                    if (activeDeck) updateDeck((d) => ({ ...d, theme: tid }));
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-medium border transition whitespace-nowrap",
                    (activeDeck?.theme ?? theme) === tid
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:text-foreground",
                  )}
                >
                  {DECK_THEMES[tid].name}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={() => void generateDeck()}
            disabled={!topic.trim() || generating}
            className="rounded-xl px-6 gap-2 bg-primary text-primary-foreground"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Designing slides…
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" /> Generate Deck
              </>
            )}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-muted-foreground">Try:</span>
          {SAMPLE_PROMPTS.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => {
                setTopic(sp);
              }}
              className="text-foreground/80 hover:text-primary underline decoration-border underline-offset-4 transition"
            >
              {sp}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 text-xs text-destructive">
            <span>{errorMsg}</span>
            <Button size="sm" variant="outline" onClick={() => void generateDeck()} className="h-7 rounded-lg gap-1 text-xs">
              <RefreshCw className="h-3 w-3" /> Retry
            </Button>
          </div>
        )}
      </div>

      {/* Main Editor Workspace */}
      {generating && !activeDeck ? (
        <div className="rounded-2xl border border-border bg-card p-16 text-center space-y-3">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-semibold text-foreground">Crafting your slide structure and talking points…</p>
          <p className="text-xs text-muted-foreground">This usually takes 5 to 12 seconds.</p>
        </div>
      ) : activeDeck && currentSlide ? (
        <div className="grid gap-5 lg:grid-cols-12 items-start">
          {/* Left Slide Filmstrip */}
          <div className="lg:col-span-3 space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-muted-foreground">
                Slides ({activeDeck.slides.length})
              </span>
              <button
                type="button"
                onClick={addBlankSlide}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {activeDeck.slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlideIndex(idx)}
                  className={cn(
                    "w-full rounded-xl border p-3 text-left transition",
                    idx === activeSlideIndex
                      ? "border-primary bg-primary/[0.06]"
                      : "border-border bg-card hover:border-primary/40",
                  )}
                >
                  <div className="text-[11px] font-medium text-muted-foreground">
                    {String(idx + 1).padStart(2, "0")} · {s.layout}
                  </div>
                  <div className="mt-1 text-xs font-semibold text-foreground line-clamp-2">
                    {s.title}
                  </div>
                </button>
              ))}
            </div>

            {savedDecks.length > 1 && (
              <div className="pt-4 border-t border-border space-y-1.5">
                <div className="text-xs font-semibold text-muted-foreground px-1">Saved Decks</div>
                {savedDecks.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setActiveDeck(d);
                      setActiveSlideIndex(0);
                    }}
                    className={cn(
                      "w-full truncate rounded-lg px-2.5 py-1.5 text-left text-xs transition",
                      d.id === activeDeck.id
                        ? "bg-muted font-semibold text-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                    )}
                  >
                    {d.title}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Live Editable Slide Canvas */}
          <div className="lg:col-span-9 space-y-4">
            <div
              className={cn(
                "rounded-2xl border p-8 sm:p-12 min-h-[420px] flex flex-col justify-between transition-colors",
                themeStyle.canvas,
                themeStyle.border,
              )}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <input
                    value={currentSlide.kicker}
                    onChange={(e) => updateSlide(activeSlideIndex, { kicker: e.target.value })}
                    className={cn("bg-transparent text-xs font-semibold tracking-wide focus:outline-none", themeStyle.accent)}
                    aria-label="Slide kicker"
                  />
                  <span className={cn("text-xs tabular-nums", themeStyle.muted)}>
                    {activeSlideIndex + 1} / {activeDeck.slides.length}
                  </span>
                </div>

                <textarea
                  value={currentSlide.title}
                  rows={2}
                  onChange={(e) => updateSlide(activeSlideIndex, { title: e.target.value })}
                  className={cn(
                    "w-full resize-none bg-transparent font-display font-bold leading-tight focus:outline-none",
                    currentSlide.layout === "title" ? "text-3xl sm:text-5xl" : "text-2xl sm:text-4xl",
                  )}
                  aria-label="Slide title"
                />

                {currentSlide.layout === "stat" && (
                  <div className={cn("rounded-xl border p-5", themeStyle.surface, themeStyle.border)}>
                    <input
                      value={currentSlide.statValue || ""}
                      onChange={(e) => updateSlide(activeSlideIndex, { statValue: e.target.value })}
                      placeholder="Key number (e.g. 9.8 m/s²)"
                      className={cn("w-full bg-transparent text-4xl font-extrabold tabular-nums focus:outline-none", themeStyle.accent)}
                    />
                    <input
                      value={currentSlide.statLabel || ""}
                      onChange={(e) => updateSlide(activeSlideIndex, { statLabel: e.target.value })}
                      placeholder="Short context label"
                      className={cn("mt-1 w-full bg-transparent text-sm focus:outline-none", themeStyle.muted)}
                    />
                  </div>
                )}

                <div className={cn("space-y-2.5 pt-2", currentSlide.layout === "split" && "grid sm:grid-cols-2 gap-3 space-y-0")}>
                  {currentSlide.bullets.map((b, bi) => (
                    <div
                      key={bi}
                      className={cn(
                        "flex items-start gap-2.5",
                        currentSlide.layout === "split" && cn("rounded-xl border p-3.5", themeStyle.surface, themeStyle.border),
                      )}
                    >
                      <span className={cn("mt-2 h-1.5 w-1.5 rounded-full shrink-0 bg-current", themeStyle.accent)} />
                      <input
                        value={b}
                        onChange={(e) => {
                          const next = [...currentSlide.bullets];
                          next[bi] = e.target.value;
                          updateSlide(activeSlideIndex, { bullets: next });
                        }}
                        className="w-full min-w-0 bg-transparent text-base leading-relaxed focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateSlide(activeSlideIndex, {
                            bullets: currentSlide.bullets.filter((_, idx) => idx !== bi),
                          })
                        }
                        aria-label="Remove bullet"
                        className="mt-1 shrink-0 opacity-45 hover:opacity-100 hover:text-destructive transition"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => updateSlide(activeSlideIndex, { bullets: [...currentSlide.bullets, "New point"] })}
                    className={cn("text-xs font-medium opacity-70 hover:opacity-100", themeStyle.muted)}
                  >
                    + Add point
                  </button>
                </div>
              </div>

              {currentSlide.callout !== undefined && (
                <div className={cn("mt-8 rounded-xl px-4 py-3 text-sm", themeStyle.accentBg)}>
                  <input
                    value={currentSlide.callout || ""}
                    onChange={(e) => updateSlide(activeSlideIndex, { callout: e.target.value })}
                    placeholder="Add a key takeaway or exam tip..."
                    className="w-full bg-transparent font-medium focus:outline-none placeholder:opacity-60"
                  />
                </div>
              )}
            </div>

            {/* Controls, AI Slide Helper & Speaker Notes */}
            <div className="rounded-2xl border border-border bg-card p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={activeSlideIndex === 0}
                    onClick={() => moveSlide(activeSlideIndex, -1)}
                    className="rounded-lg h-8 px-2"
                    title="Move slide earlier"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={activeSlideIndex === activeDeck.slides.length - 1}
                    onClick={() => moveSlide(activeSlideIndex, 1)}
                    className="rounded-lg h-8 px-2"
                    title="Move slide later"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <select
                    value={currentSlide.layout}
                    onChange={(e) => updateSlide(activeSlideIndex, { layout: e.target.value as SlideLayout })}
                    className="h-8 rounded-lg border border-input bg-background px-2.5 text-xs font-medium"
                  >
                    <option value="title">Title Slide</option>
                    <option value="bullets">Bullet Points</option>
                    <option value="split">Two-Column Cards</option>
                    <option value="stat">Key Stat Focus</option>
                    <option value="quote">Concept Highlight</option>
                    <option value="summary">Summary Slide</option>
                  </select>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => duplicateSlide(activeSlideIndex)}
                    className="h-8 rounded-lg text-xs gap-1"
                  >
                    <Copy className="h-3.5 w-3.5" /> Duplicate
                  </Button>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  disabled={activeDeck.slides.length <= 1}
                  onClick={() => deleteSlide(activeSlideIndex)}
                  className="h-8 rounded-lg text-xs text-muted-foreground hover:text-destructive gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete slide
                </Button>
              </div>

              {/* Per-slide AI Help */}
              <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-3 space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-primary mr-1">
                    <Sparkles className="h-3.5 w-3.5" /> AI Help on This Slide:
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={improvingSlide}
                    onClick={() => void improveCurrentSlide("simplify")}
                    className="h-7 rounded-lg text-xs bg-background"
                  >
                    Simplify Words
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={improvingSlide}
                    onClick={() => void improveCurrentSlide("example")}
                    className="h-7 rounded-lg text-xs bg-background"
                  >
                    Add Example
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={improvingSlide}
                    onClick={() => void improveCurrentSlide("exam_tip")}
                    className="h-7 rounded-lg text-xs bg-background"
                  >
                    Add Exam Tip
                  </Button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (aiSlidePrompt.trim()) void improveCurrentSlide("custom");
                  }}
                  className="flex gap-2"
                >
                  <Input
                    value={aiSlidePrompt}
                    onChange={(e) => setAiSlidePrompt(e.target.value)}
                    placeholder="Ask AI to customize this slide (e.g. 'add a formula for speed')"
                    className="h-9 rounded-lg bg-background text-base sm:text-xs"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!aiSlidePrompt.trim() || improvingSlide}
                    className="h-9 rounded-lg px-3.5 shrink-0 gap-1"
                  >
                    {improvingSlide ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
                    Apply
                  </Button>
                </form>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground">Speaker Notes</label>
                <Textarea
                  value={currentSlide.speakerNotes}
                  rows={2}
                  onChange={(e) => updateSlide(activeSlideIndex, { speakerNotes: e.target.value })}
                  placeholder="Write what you plan to say while showing this slide..."
                  className="mt-1 rounded-xl text-base sm:text-sm resize-none"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center space-y-3">
          <Presentation className="mx-auto h-10 w-10 text-muted-foreground/60" />
          <h2 className="text-lg font-bold font-display text-foreground">Ready to build your first deck</h2>
          <p className="mx-auto max-w-md text-sm text-muted-foreground">
            Type any exam chapter, science concept, or project pitch above and click Generate Deck to create editable slides you can present or export as PDF.
          </p>
        </div>
      )}

      {/* Fullscreen Presentation Overlay */}
      {presenting && activeDeck && currentSlide && (
        <div className={cn("fixed inset-0 z-50 flex flex-col justify-between p-8 sm:p-16", themeStyle.canvas)}>
          <div className="flex items-center justify-between">
            <span className={cn("text-xs font-semibold tracking-wide", themeStyle.accent)}>
              {activeDeck.title} · {activeSlideIndex + 1} / {activeDeck.slides.length}
            </span>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setShowNotes((v) => !v)} className="rounded-lg text-xs">
                {showNotes ? "Hide Notes" : "Show Notes"}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setPresenting(false)} className="rounded-lg gap-1 text-xs">
                <Minimize2 className="h-3.5 w-3.5" /> Exit
              </Button>
            </div>
          </div>

          <div className="mx-auto w-full max-w-4xl space-y-6 my-auto">
            <div className={cn("text-sm font-semibold", themeStyle.accent)}>{currentSlide.kicker}</div>
            <h2 className="text-3xl sm:text-5xl font-bold font-display leading-tight text-balance">
              {currentSlide.title}
            </h2>
            {currentSlide.statValue && (
              <div>
                <div className={cn("text-6xl font-extrabold tabular-nums", themeStyle.accent)}>
                  {currentSlide.statValue}
                </div>
                <p className={cn("text-lg", themeStyle.muted)}>{currentSlide.statLabel}</p>
              </div>
            )}
            <ul className="space-y-3 text-lg sm:text-2xl leading-relaxed">
              {currentSlide.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className={cn("mt-3 h-2 w-2 rounded-full bg-current shrink-0", themeStyle.accent)} />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            {currentSlide.callout && (
              <div className={cn("rounded-xl px-5 py-3.5 text-base font-medium", themeStyle.accentBg)}>
                {currentSlide.callout}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className={cn("text-xs max-w-2xl", themeStyle.muted)}>
              {showNotes ? currentSlide.speakerNotes : "Use ← and → keys to move between slides."}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={activeSlideIndex === 0}
                onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Previous
              </Button>
              <Button
                size="sm"
                disabled={activeSlideIndex === activeDeck.slides.length - 1}
                onClick={() => setActiveSlideIndex((i) => Math.min(activeDeck.slides.length - 1, i + 1))}
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
