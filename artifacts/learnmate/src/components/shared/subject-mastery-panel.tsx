import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  Bot,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Circle,
  ClipboardCheck,
  Clock,
  Cloud,
  FileText,
  Sparkles,
  Square,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { CurriculumSubject, CurriculumTopic, HubLevel } from "@/lib/curriculum-catalog";
import {
  fetchCloudMastery,
  masteryKey,
  pushCloudMastery,
  type MasteryStatus,
  type TopicMasteryEntry,
} from "@/lib/cloud-sync-client";
import { computeSubtopicProgress } from "@/lib/chapter-mastery";
import { ChapterQuizDialog } from "@/components/shared/chapter-quiz-dialog";
import { cn } from "@/lib/utils";

interface SubjectMasteryPanelProps {
  hubLevel: HubLevel;
  subject: CurriculumSubject;
  papersHref: string;
}

const SUBTOPIC_STORAGE_KEY = "thestandardstudy_subtopic_checks_v1";
const QUIZ_SCORES_STORAGE_KEY = "thestandardstudy_chapter_quiz_scores_v1";

function loadJsonRecord<T>(key: string): Record<string, T> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveJsonRecord<T>(key: string, value: Record<string, T>): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

const STATUS_META: Record<
  MasteryStatus,
  { label: string; badgeClass: string; icon: typeof Circle }
> = {
  not_started: {
    label: "Not Started",
    badgeClass: "border-border bg-muted/40 text-muted-foreground",
    icon: Circle,
  },
  learning: {
    label: "Learning",
    badgeClass: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    icon: Clock,
  },
  revising: {
    label: "Revising",
    badgeClass: "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200",
    icon: Sparkles,
  },
  mastered: {
    label: "Mastered",
    badgeClass: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    icon: CheckCircle2,
  },
};

const NEXT_STATUS: Record<MasteryStatus, MasteryStatus> = {
  not_started: "learning",
  learning: "revising",
  revising: "mastered",
  mastered: "not_started",
};

export function SubjectMasteryPanel({
  hubLevel,
  subject,
  papersHref,
}: SubjectMasteryPanelProps) {
  const [masteryMap, setMasteryMap] = useState<Record<string, TopicMasteryEntry>>({});
  const [subtopicChecks, setSubtopicChecks] = useState<Record<string, string[]>>(() =>
    loadJsonRecord<string[]>(SUBTOPIC_STORAGE_KEY),
  );
  const [quizScores, setQuizScores] = useState<Record<string, number>>(() =>
    loadJsonRecord<number>(QUIZ_SCORES_STORAGE_KEY),
  );
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(
    () => subject.topics[0]?.id ?? null,
  );
  const [quizTopic, setQuizTopic] = useState<CurriculumTopic | null>(null);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "needs_work" | "mastered">("all");

  useEffect(() => {
    setExpandedTopicId(subject.topics[0]?.id ?? null);
  }, [subject.id, subject.topics]);

  useEffect(() => {
    let active = true;
    fetchCloudMastery().then((res) => {
      if (!active) return;
      setMasteryMap(res.map);
      setCloudSynced(res.cloudSynced);
    });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    let mastered = 0;
    let revising = 0;
    let learning = 0;
    let totalSubtopics = 0;
    let checkedSubtopics = 0;
    for (const topic of subject.topics) {
      const key = masteryKey(subject.id, topic.id);
      const entry = masteryMap[key];
      if (entry?.status === "mastered") mastered += 1;
      else if (entry?.status === "revising") revising += 1;
      else if (entry?.status === "learning") learning += 1;
      const sp = computeSubtopicProgress(topic.subtopics, subtopicChecks[key]);
      totalSubtopics += sp.total;
      checkedSubtopics += sp.checked;
    }
    const total = subject.topics.length || 1;
    return {
      mastered,
      revising,
      learning,
      total: subject.topics.length,
      percent: Math.round((mastered / total) * 100),
      checkedSubtopics,
      totalSubtopics,
      subtopicPercent: totalSubtopics > 0 ? Math.round((checkedSubtopics / totalSubtopics) * 100) : 0,
    };
  }, [subject, masteryMap, subtopicChecks]);

  const visibleTopics = useMemo(() => {
    return subject.topics.filter((topic) => {
      const status = masteryMap[masteryKey(subject.id, topic.id)]?.status ?? "not_started";
      if (filter === "mastered") return status === "mastered";
      if (filter === "needs_work") return status !== "mastered";
      return true;
    });
  }, [subject, masteryMap, filter]);

  const weakTopicTitles = useMemo(() => {
    return subject.topics
      .filter((t) => (masteryMap[masteryKey(subject.id, t.id)]?.status ?? "not_started") !== "mastered")
      .slice(0, 3)
      .map((t) => t.title);
  }, [subject, masteryMap]);

  async function updateTopic(topicId: string, status: MasteryStatus, confidence: number) {
    const entry: TopicMasteryEntry = {
      hubLevel,
      subjectId: subject.id,
      board: subject.board,
      topicId,
      status,
      confidence,
    };
    const key = masteryKey(subject.id, topicId);
    setMasteryMap((prev) => ({ ...prev, [key]: entry }));
    setSavingId(topicId);
    const ok = await pushCloudMastery([entry]);
    setSavingId(null);
    if (ok) setCloudSynced(true);
  }

  function toggleSubtopic(topic: CurriculumTopic, subtopic: string) {
    const key = masteryKey(subject.id, topic.id);
    const current = subtopicChecks[key] ?? [];
    const exists = current.includes(subtopic);
    const nextList = exists ? current.filter((s) => s !== subtopic) : [...current, subtopic];
    const updated = { ...subtopicChecks, [key]: nextList };
    setSubtopicChecks(updated);
    saveJsonRecord(SUBTOPIC_STORAGE_KEY, updated);

    // Promote status gently as student ticks subtopics
    const existingStatus = masteryMap[key]?.status ?? "not_started";
    const existingConf = masteryMap[key]?.confidence ?? 0;
    const progress = computeSubtopicProgress(topic.subtopics, nextList);
    if (progress.checked === progress.total && progress.total > 0 && existingStatus === "not_started") {
      void updateTopic(topic.id, "revising", Math.max(existingConf, 3));
    } else if (progress.checked > 0 && existingStatus === "not_started") {
      void updateTopic(topic.id, "learning", Math.max(existingConf, 2));
    }
  }

  function handleQuizComplete(outcome: {
    topicId: string;
    status: MasteryStatus;
    confidence: number;
    percent: number;
  }) {
    const key = masteryKey(subject.id, outcome.topicId);
    const nextScores = { ...quizScores, [key]: Math.max(quizScores[key] ?? 0, outcome.percent) };
    setQuizScores(nextScores);
    saveJsonRecord(QUIZ_SCORES_STORAGE_KEY, nextScores);
    void updateTopic(outcome.topicId, outcome.status, outcome.confidence);
  }

  return (
    <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-bold">Chapter Mastery &amp; Past-Paper Practice</h3>
            <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
              <Cloud className={cn("h-3 w-3", cloudSynced && "text-emerald-600")} />
              {cloudSynced ? "Cloud synced" : "Saved on device"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {subject.board} · {subject.specCode} — tick off every subtopic, attempt board-specific MCQ and structured written questions, and pass (80%+) to earn Mastery.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {weakTopicTitles.length > 0 && (
            <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5 text-xs">
              <Link
                href={`/assistant?q=${encodeURIComponent(
                  `I am studying ${hubLevel} ${subject.name} (${subject.board} ${subject.specCode}). Coach me on these unmastered chapters: ${weakTopicTitles.join(", ")}. Teach the hardest concept step by step with mark-scheme points and quiz me.`,
                )}`}
              >
                <Bot className="h-3.5 w-3.5 text-primary" />
                Coach Weak Chapters
              </Link>
            </Button>
          )}
          <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5 text-xs">
            <Link href={papersHref}>
              <FileText className="h-3.5 w-3.5" />
              Past Papers
            </Link>
          </Button>
        </div>
      </div>

      {/* Dual progress summary bars: chapters mastered + subtopics checked */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-muted/35 border border-border/50 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-foreground">
              {stats.mastered}/{stats.total} chapters mastered ({stats.percent}%)
            </span>
            <span className="text-muted-foreground">
              <span className="text-sky-700 dark:text-sky-300 font-medium">{stats.learning} learning</span>
              {" · "}
              <span className="text-amber-700 dark:text-amber-300 font-medium">{stats.revising} revising</span>
            </span>
          </div>
          <Progress value={stats.percent} className="h-2" />
        </div>

        <div className="rounded-xl bg-muted/35 border border-border/50 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-foreground">
              {stats.checkedSubtopics}/{stats.totalSubtopics} subtopics checked ({stats.subtopicPercent}%)
            </span>
            <span className="text-muted-foreground">Checklist progress</span>
          </div>
          <Progress value={stats.subtopicPercent} className="h-2" />
        </div>
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["all", `All (${stats.total})`],
            ["needs_work", `Needs Work (${stats.total - stats.mastered})`],
            ["mastered", `Mastered (${stats.mastered})`],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilter(val)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer",
              filter === val
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/70 bg-background text-muted-foreground hover:bg-muted/60",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Chapters list with expandable subtopic checklists + quiz buttons */}
      <div className="space-y-2.5">
        {visibleTopics.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
            No chapters match this filter yet.
          </div>
        ) : (
          visibleTopics.map((topic) => {
            const key = masteryKey(subject.id, topic.id);
            const entry = masteryMap[key];
            const status: MasteryStatus = entry?.status ?? "not_started";
            const confidence = entry?.confidence ?? 0;
            const meta = STATUS_META[status];
            const Icon = meta.icon;
            const checkedList = subtopicChecks[key] ?? [];
            const subProgress = computeSubtopicProgress(topic.subtopics, checkedList);
            const bestScore = quizScores[key];
            const expanded = expandedTopicId === topic.id;

            return (
              <div
                key={topic.id}
                className="rounded-xl border border-border/60 bg-background/60 p-3.5 space-y-2.5 transition-colors hover:border-border"
              >
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-primary/90">{topic.code}</span>
                      <span className="text-sm font-bold text-foreground">{topic.title}</span>
                      {typeof bestScore === "number" && (
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] font-semibold",
                            bestScore >= 80
                              ? "border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                              : "border-amber-500/40 text-amber-700 dark:text-amber-300",
                          )}
                        >
                          Best Quiz: {bestScore}%
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{topic.summary}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setQuizTopic(topic)}
                      className="rounded-full h-7 px-3 text-[11px] font-semibold gap-1.5 border-primary/35 text-primary hover:bg-primary/10"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      Exam Questions
                    </Button>
                    <button
                      type="button"
                      disabled={savingId === topic.id}
                      onClick={() =>
                        updateTopic(
                          topic.id,
                          NEXT_STATUS[status],
                          NEXT_STATUS[status] === "mastered" ? Math.max(confidence, 4) : confidence,
                        )
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer",
                        meta.badgeClass,
                      )}
                      title="Click to cycle mastery status"
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {meta.label}
                    </button>
                  </div>
                </div>

                {/* Expandable Subtopic Checklist + Confidence Stars */}
                <div className="pt-2 border-t border-border/40 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedTopicId(expanded ? null : topic.id)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-foreground/85 hover:text-primary cursor-pointer"
                    >
                      {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      Subtopic Checklist ({subProgress.checked}/{subProgress.total} done)
                    </button>

                    <div className="flex items-center gap-1 shrink-0" aria-label="Confidence rating">
                      <span className="text-[10px] text-muted-foreground mr-1">Confidence:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            updateTopic(topic.id, status === "not_started" ? "learning" : status, star)
                          }
                          className="cursor-pointer p-0.5"
                          title={`Set confidence ${star}/5`}
                        >
                          <Star
                            className={cn(
                              "h-3.5 w-3.5 transition-colors",
                              star <= confidence
                                ? "fill-amber-400 text-amber-500"
                                : "text-muted-foreground/35 hover:text-amber-400",
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {expanded && (
                    <div className="grid gap-1.5 sm:grid-cols-2 pt-1">
                      {topic.subtopics.map((sub) => {
                        const done = checkedList.includes(sub);
                        return (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => toggleSubtopic(topic, sub)}
                            className={cn(
                              "flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer",
                              done
                                ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 line-through decoration-emerald-500/60"
                                : "border-border/60 bg-card text-foreground hover:border-primary/40",
                            )}
                          >
                            {done ? (
                              <CheckSquare className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            ) : (
                              <Square className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            )}
                            <span>{sub}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {quizTopic && (
        <ChapterQuizDialog
          open={Boolean(quizTopic)}
          onOpenChange={(open) => {
            if (!open) setQuizTopic(null);
          }}
          hubLevel={hubLevel}
          subject={subject}
          topic={quizTopic}
          onComplete={handleQuizComplete}
        />
      )}
    </div>
  );
}
