import { useMemo, useState } from "react";
import {
  Layers,
  Plus,
  Search,
  RotateCw,
  CheckCircle2,
  Shuffle,
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  useLearnovaStore,
  updateLearnovaStore,
  type SyllabusFlashcardDeck,
} from "@/lib/learnova-store";
import { cn } from "@/lib/utils";

export default function FlashcardsPage({ embedded = false }: { embedded?: boolean }) {
  const { toast } = useToast();
  const { flashcardDecks, masteredCardIds } = useLearnovaStore();

  const [search, setSearch] = useState("");
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<number[] | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newQual, setNewQual] = useState("IGCSE");
  const [newSubject, setNewSubject] = useState("Physics");
  const [newCode, setNewCode] = useState("");

  const [addCardOpen, setAddCardOpen] = useState(false);
  const [frontText, setFrontText] = useState("");
  const [backText, setBackText] = useState("");
  const [topicText, setTopicText] = useState("");

  const activeDeck: SyllabusFlashcardDeck | null = useMemo(
    () => flashcardDecks.find((d) => d.id === selectedDeckId) || null,
    [flashcardDecks, selectedDeckId],
  );

  const filteredDecks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return flashcardDecks;
    return flashcardDecks.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.subject.toLowerCase().includes(q) ||
        d.qualification.toLowerCase().includes(q) ||
        d.syllabusCode.toLowerCase().includes(q),
    );
  }, [flashcardDecks, search]);

  const handleCreateDeck = () => {
    if (!newTitle.trim()) return;
    const deck: SyllabusFlashcardDeck = {
      id: `deck-${Date.now()}`,
      title: newTitle.trim(),
      qualification: newQual.trim() || "Custom",
      subject: newSubject.trim() || "General",
      syllabusCode: newCode.trim() || "CUSTOM",
      description: "Student-created revision deck synced locally on this device.",
      cards: [],
    };
    updateLearnovaStore((prev) => ({
      ...prev,
      flashcardDecks: [deck, ...prev.flashcardDecks],
    }));
    setNewTitle("");
    setNewCode("");
    setCreateOpen(false);
    toast({ title: "Flashcard deck created!" });
  };

  const handleAddCard = () => {
    if (!activeDeck || !frontText.trim() || !backText.trim()) return;
    const card = {
      id: `card-${Date.now()}`,
      topic: topicText.trim() || activeDeck.subject,
      front: frontText.trim(),
      back: backText.trim(),
    };
    updateLearnovaStore((prev) => ({
      ...prev,
      flashcardDecks: prev.flashcardDecks.map((d) =>
        d.id === activeDeck.id ? { ...d, cards: [...d.cards, card] } : d,
      ),
    }));
    setFrontText("");
    setBackText("");
    setTopicText("");
    setAddCardOpen(false);
    toast({ title: "Card added to deck!" });
  };

  const toggleMastered = (cardId: string, mastered: boolean) => {
    updateLearnovaStore((prev) => {
      const exists = prev.masteredCardIds.includes(cardId);
      let next = prev.masteredCardIds;
      if (mastered && !exists) next = [...next, cardId];
      if (!mastered && exists) next = next.filter((id) => id !== cardId);
      return {
        ...prev,
        masteredCardIds: next,
        profile: {
          ...prev.profile,
          xp: mastered && !exists ? prev.profile.xp + 10 : prev.profile.xp,
        },
      };
    });
  };

  if (activeDeck) {
    const indices =
      shuffledOrder && shuffledOrder.length === activeDeck.cards.length
        ? shuffledOrder
        : activeDeck.cards.map((_, i) => i);
    const currentCard = activeDeck.cards[indices[cardIndex] ?? 0];
    const masteredCount = activeDeck.cards.filter((c) => masteredCardIds.includes(c.id)).length;
    const progressPct =
      activeDeck.cards.length > 0
        ? Math.round((masteredCount / activeDeck.cards.length) * 100)
        : 0;

    return (
      <div className="space-y-6 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl"
              onClick={() => {
                setSelectedDeckId(null);
                setShuffledOrder(null);
                setCardIndex(0);
                setFlipped(false);
                setShowHint(false);
              }}
            >
              <ArrowLeft className="h-4 w-4 mr-1" /> All Decks
            </Button>
            <div className="min-w-0">
              <h1 className="text-xl font-extrabold truncate font-display">{activeDeck.title}</h1>
              <p className="text-xs text-muted-foreground">
                {activeDeck.qualification} · {activeDeck.syllabusCode} · {masteredCount}/{activeDeck.cards.length} mastered ({progressPct}%)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeDeck.cards.length > 1 && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl gap-1.5"
                onClick={() => {
                  const arr = activeDeck.cards.map((_, i) => i);
                  for (let i = arr.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [arr[i], arr[j]] = [arr[j], arr[i]];
                  }
                  setShuffledOrder(arr);
                  setCardIndex(0);
                  setFlipped(false);
                  setShowHint(false);
                }}
              >
                <Shuffle className="h-3.5 w-3.5" /> Shuffle
              </Button>
            )}
            <Dialog open={addCardOpen} onOpenChange={setAddCardOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="rounded-xl gap-1.5">
                  <Plus className="h-3.5 w-3.5" /> Add Card
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Flashcard</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 py-2">
                  <Input
                    value={topicText}
                    onChange={(e) => setTopicText(e.target.value)}
                    placeholder="Topic (e.g. Kinematics)"
                  />
                  <Textarea
                    value={frontText}
                    onChange={(e) => setFrontText(e.target.value)}
                    placeholder="Front — Question or key term"
                    rows={3}
                  />
                  <Textarea
                    value={backText}
                    onChange={(e) => setBackText(e.target.value)}
                    placeholder="Back — Clear mark-scheme answer"
                    rows={4}
                  />
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setAddCardOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddCard} disabled={!frontText.trim() || !backText.trim()}>
                    Save Card
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Mastery Progress Bar */}
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#5f47f5] to-emerald-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {!currentCard ? (
          <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center space-y-3">
            <BookOpen className="mx-auto h-10 w-10 text-muted-foreground/50" />
            <p className="text-sm font-semibold">This deck has no cards yet.</p>
            <Button onClick={() => setAddCardOpen(true)} className="rounded-xl">
              <Plus className="h-4 w-4 mr-1.5" /> Add Your First Card
            </Button>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl space-y-4">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className={cn(
                "w-full min-h-[290px] rounded-3xl border p-8 text-left shadow-md transition-all flex flex-col justify-between",
                flipped
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "border-primary/30 bg-card hover:border-primary/60",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary" className="rounded-lg text-[11px] font-semibold">
                  {currentCard.topic}
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                  <RotateCw className="h-3.5 w-3.5" />
                  {flipped ? "Answer (tap to flip)" : "Question (tap to flip)"}
                </span>
              </div>

              <div className="my-8 whitespace-pre-line text-lg sm:text-xl font-bold leading-relaxed text-foreground">
                {flipped ? currentCard.back : currentCard.front}
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="tabular-nums">
                  Card {cardIndex + 1} of {activeDeck.cards.length}
                </span>
                {masteredCardIds.includes(currentCard.id) && (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mastered
                  </span>
                )}
              </div>
            </button>

            {currentCard.hint && !flipped && (
              <div className="flex items-center justify-center">
                {showHint ? (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-4 py-2 text-xs text-amber-800 dark:text-amber-200">
                    <Lightbulb className="inline h-3.5 w-3.5 mr-1.5" />
                    Hint: {currentCard.hint}
                  </div>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => setShowHint(true)} className="text-xs rounded-xl">
                    <Lightbulb className="h-3.5 w-3.5 mr-1.5 text-amber-500" /> Show Hint
                  </Button>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => {
                  setCardIndex((i) => (i - 1 + activeDeck.cards.length) % activeDeck.cards.length);
                  setFlipped(false);
                  setShowHint(false);
                }}
              >
                <ArrowLeft className="h-4 w-4 mr-1" /> Prev
              </Button>
              <Button
                variant="outline"
                className="rounded-xl border-amber-500/40 text-amber-700 dark:text-amber-300"
                onClick={() => {
                  toggleMastered(currentCard.id, false);
                  setCardIndex((i) => (i + 1) % activeDeck.cards.length);
                  setFlipped(false);
                  setShowHint(false);
                }}
              >
                Still Learning
              </Button>
              <Button
                className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={() => {
                  toggleMastered(currentCard.id, true);
                  setCardIndex((i) => (i + 1) % activeDeck.cards.length);
                  setFlipped(false);
                  setShowHint(false);
                }}
              >
                <CheckCircle2 className="h-4 w-4 mr-1" /> Got It (+10 XP)
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => {
                  setCardIndex((i) => (i + 1) % activeDeck.cards.length);
                  setFlipped(false);
                  setShowHint(false);
                }}
              >
                Next <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {!embedded ? (
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-600 text-white shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight font-display">
                Flashcards
              </h1>
              <p className="text-xs text-muted-foreground">
                High-yield syllabus decks for IGCSE, Edexcel, A-Level & Robo Kids — flip, hint, shuffle & track mastery.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-white">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold font-display text-foreground">
                Active Recall Flashcard Decks
              </h2>
              <p className="text-xs text-muted-foreground">
                Flip, hint, shuffle & track card mastery (+10 XP per mastered card).
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-56">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search syllabus code or topic…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 rounded-xl h-10"
            />
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl h-10 gap-1.5">
                <Plus className="h-4 w-4" /> New Deck
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Custom Flashcard Deck</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 py-2">
                <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Deck title (e.g. Biology Enzymes)" />
                <div className="grid grid-cols-2 gap-2">
                  <Input value={newQual} onChange={(e) => setNewQual(e.target.value)} placeholder="IGCSE / A-Level / SSC" />
                  <Input value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="Code (e.g. 0610)" />
                </div>
                <Input value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder="Subject" />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateDeck} disabled={!newTitle.trim()}>Create Deck</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredDecks.map((deck) => {
          const mastered = deck.cards.filter((c) => masteredCardIds.includes(c.id)).length;
          const pct = deck.cards.length > 0 ? Math.round((mastered / deck.cards.length) * 100) : 0;
          return (
            <article
              key={deck.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary" className="rounded-lg text-[10.5px] font-semibold">
                    {deck.qualification} · {deck.syllabusCode}
                  </Badge>
                  <span className="text-xs font-bold text-primary tabular-nums">{pct}% mastered</span>
                </div>
                <h2 className="mt-2.5 text-base font-bold text-foreground font-display">
                  {deck.title}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {deck.description}
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#5f47f5] to-emerald-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between pt-3 border-t border-border/60">
                <span className="text-xs text-muted-foreground tabular-nums">
                  {deck.cards.length} {deck.cards.length === 1 ? "card" : "cards"}
                </span>
                <Button
                  size="sm"
                  className="rounded-xl gap-1.5"
                  onClick={() => {
                    setSelectedDeckId(deck.id);
                    setCardIndex(0);
                    setFlipped(false);
                    setShowHint(false);
                  }}
                >
                  Study Deck <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
