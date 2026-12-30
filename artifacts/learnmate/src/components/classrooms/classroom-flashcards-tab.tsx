import { useEffect, useState } from "react";
import { Layers, Loader2, Plus, RotateCw, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiUrl } from "@/lib/api-url";
import { useLearnovaStore } from "@/lib/learnova-store";
import { awardXp } from "@/lib/rewards";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface ClassroomCard {
  id: string;
  front: string;
  back: string;
  hint?: string;
  source: "custom" | "ai";
}

const STORAGE_KEY = "tss_classroom_flashcards_v1";

function loadCards(): ClassroomCard[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function ClassroomFlashcardsTab() {
  const { profile } = useLearnovaStore();
  const { toast } = useToast();
  const [cards, setCards] = useState<ClassroomCard[]>(() => loadCards());
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  // Custom card form
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [hint, setHint] = useState("");

  // AI generator form
  const [aiTopic, setAiTopic] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [quotaLabel, setQuotaLabel] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getAuthToken } = await import("@workspace/api-client-react");
        const token = await getAuthToken();
        if (!token) return;
        const res = await fetch(apiUrl("/gemini/flashcards-generate/quota"), {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok || !active) return;
        const q = (await res.json()) as {
          plan: "free" | "premium" | "owner";
          period: "lifetime" | "daily" | "unlimited";
          limit: number | null;
          remaining: number | null;
        };
        if (q.period === "unlimited") setQuotaLabel("Owner: Unlimited AI generations");
        else if (q.period === "daily" && q.limit !== null) setQuotaLabel(`Premium: ${q.remaining ?? 0}/${q.limit} left today`);
        else if (q.limit !== null) setQuotaLabel(`Free: ${q.remaining ?? 0}/${q.limit} lifetime left`);
      } catch {
        // non-fatal
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {
      // ignore storage quota
    }
  }, [cards]);

  const handleAddCustom = () => {
    if (!front.trim() || !back.trim()) {
      toast({ title: "Enter both a question (front) and answer (back).", variant: "destructive" });
      return;
    }
    const card: ClassroomCard = {
      id: `custom-${Date.now()}`,
      front: front.trim(),
      back: back.trim(),
      hint: hint.trim(),
      source: "custom",
    };
    setCards((prev) => [card, ...prev]);
    setFront("");
    setBack("");
    setHint("");
    awardXp(10, "Created a custom classroom flashcard");
    toast({ title: "Flashcard added (+10 XP)" });
  };

  const handleGenerateAi = async () => {
    if (!aiTopic.trim() || aiLoading) return;
    setAiLoading(true);
    try {
      const { getAuthToken } = await import("@workspace/api-client-react");
      const token = await getAuthToken();
      const res = await fetch(apiUrl("/gemini/flashcards-generate"), {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          topic: aiTopic.trim(),
          subject: profile.subjects[0] || "Physics",
          board: profile.examBoard,
          qualification: profile.qualification,
          count: 5,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        cards?: Array<{ id: string; front: string; back: string; hint?: string }>;
        error?: string;
        quota?: {
          plan: "free" | "premium" | "owner";
          period: "lifetime" | "daily" | "unlimited";
          limit: number | null;
          remaining: number | null;
        };
      };
      if (data.quota) {
        if (data.quota.period === "unlimited") setQuotaLabel("Owner: Unlimited AI generations");
        else if (data.quota.period === "daily" && data.quota.limit !== null) setQuotaLabel(`Premium: ${data.quota.remaining ?? 0}/${data.quota.limit} left today`);
        else if (data.quota.limit !== null) setQuotaLabel(`Free: ${data.quota.remaining ?? 0}/${data.quota.limit} lifetime left`);
      }
      if (!res.ok || !Array.isArray(data.cards) || data.cards.length === 0) {
        throw new Error(data.error || "Could not generate flashcards right now.");
      }
      const added: ClassroomCard[] = data.cards.map((c) => ({
        id: c.id || `ai-${Date.now()}-${Math.random()}`,
        front: c.front,
        back: c.back,
        hint: c.hint || "",
        source: "ai",
      }));
      setCards((prev) => [...added, ...prev]);
      setAiTopic("");
      awardXp(20, `Generated ${added.length} AI flashcards`);
      toast({ title: `Created ${added.length} flashcards (+20 XP)` });
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Could not generate flashcards.",
        variant: "destructive",
      });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Create your own card */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold font-display text-foreground">
              Make Your Own Flashcard
            </h2>
          </div>
          <Input
            value={front}
            onChange={(e) => setFront(e.target.value)}
            placeholder="Front (question, term, or formula)…"
            className="rounded-xl text-base sm:text-sm"
          />
          <Textarea
            value={back}
            onChange={(e) => setBack(e.target.value)}
            rows={2}
            placeholder="Back (clear answer or definition)…"
            className="rounded-xl resize-none text-base sm:text-sm"
          />
          <Input
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            placeholder="Optional memory hint…"
            className="rounded-xl text-base sm:text-sm"
          />
          <Button onClick={handleAddCustom} className="rounded-xl w-full gap-1.5">
            <Plus className="h-4 w-4" /> Save Flashcard (+10 XP)
          </Button>
        </div>

        {/* AI flashcard generator */}
        <div className="rounded-2xl border border-primary/25 bg-primary/[0.04] p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="text-base font-bold font-display text-foreground">
                AI Flashcard Generator
              </h2>
            </div>
            {quotaLabel && (
              <span className="text-[11px] font-semibold text-primary">
                {quotaLabel}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Type any chapter or paste short textbook notes — the AI teacher builds 5 crisp active-recall flashcards tailored to your {profile.qualification} syllabus. Free accounts get 5 lifetime AI generations; reviewing and manual cards stay free forever.
          </p>
          <Textarea
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            rows={4}
            placeholder="e.g., Newton's Laws of Motion & momentum equations, or Digital SAT semicolon/colon rules…"
            className="rounded-xl resize-none bg-card text-base sm:text-sm"
          />
          <Button
            onClick={handleGenerateAi}
            disabled={aiLoading || !aiTopic.trim()}
            className="rounded-xl w-full gap-2"
          >
            {aiLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Creating Flashcards…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Generate 5 AI Flashcards
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold font-display text-foreground flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" /> Classroom Deck ({cards.length} cards)
          </h3>
          {cards.length > 0 && (
            <button
              type="button"
              onClick={() => setFlippedIds({})}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <RotateCw className="h-3 w-3" /> Reset flips
            </button>
          )}
        </div>

        {cards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            No classroom flashcards yet. Make your own card on the left or generate 5 AI flashcards on the right!
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => {
              const flipped = Boolean(flippedIds[card.id]);
              return (
                <div
                  key={card.id}
                  className={cn(
                    "group relative flex min-h-[160px] flex-col justify-between rounded-2xl border p-4 shadow-sm transition cursor-pointer",
                    flipped
                      ? "border-emerald-500/40 bg-emerald-500/[0.06]"
                      : "border-border bg-card hover:border-primary/40",
                  )}
                  onClick={() =>
                    setFlippedIds((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                  }
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    <span>
                      {flipped ? "Answer" : "Question"} · {card.source === "ai" ? "AI" : "Custom"}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCards((prev) => prev.filter((c) => c.id !== card.id));
                      }}
                      className="rounded p-1 hover:bg-destructive/10 hover:text-destructive"
                      aria-label="Delete card"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="my-3 text-sm font-semibold text-foreground leading-relaxed">
                    {flipped ? card.back : card.front}
                  </p>

                  <div className="text-[11px] text-muted-foreground">
                    {flipped
                      ? "Tap to flip back"
                      : card.hint
                        ? `Hint: ${card.hint}`
                        : "Tap to reveal answer"}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
