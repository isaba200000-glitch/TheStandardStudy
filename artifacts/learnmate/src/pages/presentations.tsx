import { useEffect, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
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
type SlideFontSize = "sm" | "md" | "lg";
type SlideAlign = "left" | "center";
type BulletStyle = "dot" | "number" | "check";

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
  fontSize?: SlideFontSize;
  align?: SlideAlign;
  bulletStyle?: BulletStyle;
}

interface DeckData {
  id: string;
  title: string;
  subtitle: string;
  theme: DeckThemeId;
  slides: SlideItem[];
  updatedAt: string;
}

type DeckThemeId = "ivory" | "oxford" | "slate" | "sage" | "burgundy" | "midnight";

const DECK_THEMES: Record<
  DeckThemeId,
  {
    name: string;
    swatch: string;
    accentBar: string;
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
    name: "Warm Cream",
    swatch: "bg-[#faf8f4] ring-[#b8862d]",
    accentBar: "bg-[#b8862d]",
    canvas: "bg-gradient-to-br from-[#faf8f4] to-[#f1ece1] text-[#1c1a17]",
    surface: "bg-white/95 shadow-sm",
    text: "text-[#1c1a17]",
    muted: "text-[#5c564c]",
    accent: "text-[#92681f]",
    accentBg: "bg-[#b8862d]/12 text-[#6b4c14] border border-[#b8862d]/25",
    border: "border-[#e3dccd]",
  },
  oxford: {
    name: "Oxford Navy",
    swatch: "bg-[#13294b] ring-[#d4a34b]",
    accentBar: "bg-[#d4a34b]",
    canvas: "bg-gradient-to-br from-[#10233d] via-[#13294b] to-[#1d3f6e] text-[#f8f5ec]",
    surface: "bg-white/[0.08] backdrop-blur-sm",
    text: "text-[#f8f5ec]",
    muted: "text-[#c3d0e3]",
    accent: "text-[#f0cf86]",
    accentBg: "bg-[#d4a34b]/18 text-[#fae2aa] border border-[#d4a34b]/35",
    border: "border-white/15",
  },
  slate: {
    name: "Clean Paper",
    swatch: "bg-[#f4f7fb] ring-[#1f4e68]",
    accentBar: "bg-[#1f4e68]",
    canvas: "bg-gradient-to-br from-[#ffffff] to-[#f0f4f8] text-[#16222c]",
    surface: "bg-white shadow-sm",
    text: "text-[#16222c]",
    muted: "text-[#4a5c6b]",
    accent: "text-[#1f4e68]",
    accentBg: "bg-[#1f4e68]/10 text-[#15394d] border border-[#1f4e68]/20",
    border: "border-[#d8e1e8]",
  },
  sage: {
    name: "Chalkboard",
    swatch: "bg-[#152822] ring-[#7cd4b2]",
    accentBar: "bg-[#7cd4b2]",
    canvas: "bg-gradient-to-br from-[#13251f] to-[#1f3b32] text-[#f2f6f4]",
    surface: "bg-white/[0.07]",
    text: "text-[#f2f6f4]",
    muted: "text-[#b6cbc1]",
    accent: "text-[#8be0be]",
    accentBg: "bg-[#7cd4b2]/15 text-[#c6f3e0] border border-[#7cd4b2]/25",
    border: "border-[#2a4a3f]",
  },
  burgundy: {
    name: "Royal Studio",
    swatch: "bg-[#3d1725] ring-[#e4b363]",
    accentBar: "bg-[#e4b363]",
    canvas: "bg-gradient-to-br from-[#2e101c] via-[#3d1725] to-[#562034] text-[#fcf6f3]",
    surface: "bg-white/[0.08]",
    text: "text-[#fcf6f3]",
    muted: "text-[#dfc6cf]",
    accent: "text-[#f1c77f]",
    accentBg: "bg-[#e4b363]/16 text-[#f8dfb0] border border-[#e4b363]/30",
    border: "border-white/15",
  },
  midnight: {
    name: "Evening Dark",
    swatch: "bg-[#151b23] ring-[#60a5fa]",
    accentBar: "bg-[#60a5fa]",
    canvas: "bg-gradient-to-br from-[#11161d] to-[#1e2733] text-[#f4f6f8]",
    surface: "bg-white/[0.06]",
    text: "text-[#f4f6f8]",
    muted: "text-[#a9b5c1]",
    accent: "text-[#7cc4fa]",
    accentBg: "bg-[#60a5fa]/15 text-[#b9ddff] border border-[#60a5fa]/25",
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

  const addBlankSlide = (layout: SlideLayout = "bullets") => {
    if (!activeDeck) return;
    const newSlide: SlideItem = {
      id: `slide-${Date.now()}`,
      layout,
      kicker: `Section ${activeDeck.slides.length + 1}`,
      title:
        layout === "stat"
          ? "Key Metric or Formula"
          : layout === "quote"
            ? "Core Principle to Remember"
            : layout === "split"
              ? "Compare Both Ideas"
              : layout === "summary"
                ? "Quick Exam Takeaways"
                : "New Slide Heading",
      bullets:
        layout === "split"
          ? ["First point or advantage", "Second point or contrast", "Supporting example A", "Supporting example B"]
          : ["Add your first key point here", "Add a supporting example or fact"],
      statValue: layout === "stat" ? "9.8 m/s²" : undefined,
      statLabel: layout === "stat" ? "Standard acceleration due to gravity" : undefined,
      speakerNotes: "Explain this slide in your own words.",
      callout: "Remember to link this idea to past paper questions.",
      fontSize: "md",
      align: layout === "title" || layout === "quote" ? "center" : "left",
      bulletStyle: layout === "summary" ? "check" : "dot",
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
    const dark = activeDeck.theme === "midnight" || activeDeck.theme === "oxford" || activeDeck.theme === "sage" || activeDeck.theme === "burgundy";
    const bg =
      activeDeck.theme === "oxford"
        ? "#10233d"
        : activeDeck.theme === "burgundy"
          ? "#3d1725"
          : activeDeck.theme === "sage"
            ? "#152822"
            : activeDeck.theme === "midnight"
              ? "#151b23"
              : activeDeck.theme === "ivory"
                ? "#faf8f4"
                : "#f4f7fb";
    const fg = dark ? "#f8f5ec" : "#18181b";
    const accent =
      activeDeck.theme === "oxford" || activeDeck.theme === "burgundy"
        ? "#f0cf86"
        : activeDeck.theme === "sage"
          ? "#8be0be"
          : activeDeck.theme === "midnight"
            ? "#7cc4fa"
            : activeDeck.theme === "ivory"
              ? "#92681f"
              : "#1f4e68";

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

            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(DECK_THEMES) as DeckThemeId[]).map((tid) => (
                <button
                  key={tid}
                  type="button"
                  onClick={() => {
                    setTheme(tid);
                    if (activeDeck) updateDeck((d) => ({ ...d, theme: tid }));
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition whitespace-nowrap",
                    (activeDeck?.theme ?? theme) === tid
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span className={cn("h-3 w-3 rounded-full ring-1 ring-inset shrink-0", DECK_THEMES[tid].swatch)} />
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
          {/* Left Slide Filmstrip (Styled Canva/PowerPoint Thumbnails) */}
          <div className="lg:col-span-3 space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-muted-foreground">
                Slides ({activeDeck.slides.length})
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => addBlankSlide("bullets")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:max-h-[540px] lg:overflow-y-auto lg:pr-1">
              {activeDeck.slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlideIndex(idx)}
                  className={cn(
                    "w-44 shrink-0 lg:w-full rounded-xl border p-1.5 text-left transition",
                    idx === activeSlideIndex
                      ? "border-primary bg-primary/[0.08] ring-2 ring-primary/25"
                      : "border-border bg-card hover:border-primary/40",
                  )}
                >
                  <div
                    className={cn(
                      "relative aspect-[16/9] w-full overflow-hidden rounded-lg border p-2.5 flex flex-col justify-between",
                      themeStyle.canvas,
                      themeStyle.border,
                    )}
                  >
                    <div className={cn("absolute left-0 top-0 bottom-0 w-1", themeStyle.accentBar)} />
                    <div className="pl-1 space-y-0.5">
                      <div className={cn("text-[8px] font-bold uppercase tracking-wider truncate", themeStyle.accent)}>
                        {s.kicker || `Slide ${idx + 1}`}
                      </div>
                      <div className="text-[10px] font-bold leading-tight line-clamp-2 font-display">
                        {s.title}
                      </div>
                    </div>
                    <div className="pl-1 flex items-center justify-between text-[8px] opacity-70">
                      <span className="capitalize">{s.layout}</span>
                      <span className="tabular-nums font-bold">{idx + 1}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="hidden lg:grid grid-cols-3 gap-1 pt-1">
              {(["split", "stat", "quote"] as SlideLayout[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => addBlankSlide(l)}
                  className="rounded-lg border border-dashed border-border py-1.5 text-[10.5px] font-semibold text-muted-foreground hover:border-primary hover:text-primary capitalize transition"
                >
                  + {l}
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

          {/* Right Live Editable 16:9 PowerPoint / Canva Canvas */}
          <div className="lg:col-span-9 space-y-4 min-w-0">
            <div
              className={cn(
                "relative overflow-hidden rounded-2xl border shadow-md p-6 sm:p-10 md:p-12 sm:aspect-[16/9] min-h-[360px] flex flex-col justify-between transition-all",
                themeStyle.canvas,
                themeStyle.border,
              )}
            >
              {/* Decorative Canva-style Accent Strip */}
              <div className={cn("absolute left-0 top-0 h-1.5 w-full", themeStyle.accentBar)} />
              <div className={cn("pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-[0.08]", themeStyle.accentBar)} />

              <div
                className={cn(
                  "relative z-10 space-y-4 flex-1 flex flex-col",
                  (currentSlide.layout === "title" || currentSlide.layout === "quote") && "justify-center",
                  currentSlide.align === "center" && "text-center items-center",
                )}
              >
                <div className={cn("flex items-center gap-2 w-full", currentSlide.align === "center" ? "justify-center" : "justify-between")}>
                  <input
                    value={currentSlide.kicker}
                    onChange={(e) => updateSlide(activeSlideIndex, { kicker: e.target.value })}
                    className={cn(
                      "bg-transparent text-xs font-bold uppercase tracking-widest focus:outline-none",
                      themeStyle.accent,
                      currentSlide.align === "center" && "text-center",
                    )}
                    aria-label="Slide kicker"
                  />
                  {currentSlide.align !== "center" && (
                    <span className={cn("text-xs tabular-nums font-medium", themeStyle.muted)}>
                      {String(activeSlideIndex + 1).padStart(2, "0")} / {String(activeDeck.slides.length).padStart(2, "0")}
                    </span>
                  )}
                </div>

                <textarea
                  value={currentSlide.title}
                  rows={2}
                  onChange={(e) => updateSlide(activeSlideIndex, { title: e.target.value })}
                  className={cn(
                    "w-full resize-none bg-transparent font-display font-extrabold leading-tight focus:outline-none",
                    currentSlide.align === "center" && "text-center",
                    currentSlide.layout === "title"
                      ? currentSlide.fontSize === "sm"
                        ? "text-2xl sm:text-4xl"
                        : currentSlide.fontSize === "lg"
                          ? "text-3xl sm:text-5xl"
                          : "text-3xl sm:text-[42px]"
                      : currentSlide.fontSize === "sm"
                        ? "text-xl sm:text-2xl"
                        : currentSlide.fontSize === "lg"
                          ? "text-2xl sm:text-4xl"
                          : "text-2xl sm:text-3xl",
                    currentSlide.layout === "quote" && cn("border-l-4 pl-4 italic", themeStyle.border),
                  )}
                  aria-label="Slide title"
                />

                {currentSlide.layout === "stat" && (
                  <div className={cn("w-full rounded-xl border p-4 sm:p-5", themeStyle.surface, themeStyle.border)}>
                    <input
                      value={currentSlide.statValue || ""}
                      onChange={(e) => updateSlide(activeSlideIndex, { statValue: e.target.value })}
                      placeholder="Key number (e.g. 9.8 m/s²)"
                      className={cn(
                        "w-full bg-transparent text-3xl sm:text-5xl font-extrabold tabular-nums focus:outline-none",
                        themeStyle.accent,
                        currentSlide.align === "center" && "text-center",
                      )}
                    />
                    <input
                      value={currentSlide.statLabel || ""}
                      onChange={(e) => updateSlide(activeSlideIndex, { statLabel: e.target.value })}
                      placeholder="Short context label"
                      className={cn(
                        "mt-1 w-full bg-transparent text-sm focus:outline-none",
                        themeStyle.muted,
                        currentSlide.align === "center" && "text-center",
                      )}
                    />
                  </div>
                )}

                <div
                  className={cn(
                    "w-full pt-1",
                    currentSlide.layout === "split" || currentSlide.layout === "summary"
                      ? "grid sm:grid-cols-2 gap-2.5"
                      : "space-y-2",
                  )}
                >
                  {currentSlide.bullets.map((b, bi) => (
                    <div
                      key={bi}
                      className={cn(
                        "flex items-start gap-2.5",
                        (currentSlide.layout === "split" || currentSlide.layout === "summary") &&
                          cn("rounded-xl border p-3", themeStyle.surface, themeStyle.border),
                        currentSlide.align === "center" && currentSlide.layout !== "split" && "justify-center",
                      )}
                    >
                      {currentSlide.bulletStyle === "number" ? (
                        <span className={cn("mt-0.5 text-xs font-extrabold tabular-nums shrink-0", themeStyle.accent)}>
                          {bi + 1}.
                        </span>
                      ) : currentSlide.bulletStyle === "check" ? (
                        <span className={cn("mt-0.5 text-xs font-extrabold shrink-0", themeStyle.accent)}>✓</span>
                      ) : (
                        <span className={cn("mt-2 h-1.5 w-1.5 rounded-full shrink-0", themeStyle.accentBar)} />
                      )}
                      <input
                        value={b}
                        onChange={(e) => {
                          const next = [...currentSlide.bullets];
                          next[bi] = e.target.value;
                          updateSlide(activeSlideIndex, { bullets: next });
                        }}
                        className={cn(
                          "w-full min-w-0 bg-transparent leading-relaxed focus:outline-none",
                          currentSlide.fontSize === "sm"
                            ? "text-sm"
                            : currentSlide.fontSize === "lg"
                              ? "text-base sm:text-lg"
                              : "text-sm sm:text-base",
                        )}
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
                    className={cn("text-xs font-medium opacity-75 hover:opacity-100 text-left", themeStyle.muted)}
                  >
                    + Add point
                  </button>
                </div>
              </div>

              <div className="relative z-10 mt-5 space-y-2.5">
                {currentSlide.callout !== undefined && (
                  <div className={cn("rounded-xl px-4 py-2.5 text-xs sm:text-sm", themeStyle.accentBg)}>
                    <input
                      value={currentSlide.callout || ""}
                      onChange={(e) => updateSlide(activeSlideIndex, { callout: e.target.value })}
                      placeholder="Add a key takeaway or exam tip..."
                      className="w-full bg-transparent font-medium focus:outline-none placeholder:opacity-60"
                    />
                  </div>
                )}
                <div className={cn("flex items-center justify-between text-[10px] opacity-60 pt-1 border-t", themeStyle.border)}>
                  <span className="truncate font-semibold">{activeDeck.title}</span>
                  <span className="shrink-0">TheStandardStudy · Slide {activeSlideIndex + 1}</span>
                </div>
              </div>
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
                    <option value="summary">Summary Grid</option>
                  </select>
                  <div className="inline-flex rounded-lg border border-input bg-background overflow-hidden h-8">
                    {(["sm", "md", "lg"] as SlideFontSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => updateSlide(activeSlideIndex, { fontSize: sz })}
                        className={cn(
                          "px-2 text-[11px] font-bold uppercase transition",
                          (currentSlide.fontSize ?? "md") === sz
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                        title={`Text size: ${sz.toUpperCase()}`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                  <div className="inline-flex rounded-lg border border-input bg-background overflow-hidden h-8">
                    <button
                      type="button"
                      onClick={() => updateSlide(activeSlideIndex, { align: "left" })}
                      className={cn(
                        "px-2 transition",
                        (currentSlide.align ?? "left") === "left"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                      aria-label="Align left"
                    >
                      <AlignLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSlide(activeSlideIndex, { align: "center" })}
                      className={cn(
                        "px-2 transition",
                        currentSlide.align === "center"
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                      aria-label="Align center"
                    >
                      <AlignCenter className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <select
                    value={currentSlide.bulletStyle ?? "dot"}
                    onChange={(e) => updateSlide(activeSlideIndex, { bulletStyle: e.target.value as BulletStyle })}
                    className="h-8 rounded-lg border border-input bg-background px-2 text-xs font-medium"
                    aria-label="Bullet style"
                  >
                    <option value="dot">• Dots</option>
                    <option value="number">1. Numbers</option>
                    <option value="check">✓ Checks</option>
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
