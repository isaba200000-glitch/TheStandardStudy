import { useCallback, useEffect, useState } from "react";
import { Link } from "wouter";
import {
  FileCheck2,
  Headphones,
  History,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAppAuth } from "@/lib/auth-context";
import { awardXp } from "@/lib/rewards";
import { cn } from "@/lib/utils";
import {
  fetchMockAttemptById,
  fetchMockAttempts,
  fetchMockLimits,
  fetchMockTaxonomy,
  generateMockAttempt,
  MockApiError,
  submitMockAttempt,
  type ActiveMockAttempt,
  type AttemptSummaryRow,
  type GenerateMockPayload,
  type MarkedMockReport,
  type MockLimitsResponse,
  type TaxonomyResponse,
} from "@/lib/mock-exams-api";
import { ExamSelector } from "@/components/mock-exams/ExamSelector";
import { ExamRunner } from "@/components/mock-exams/ExamRunner";
import { ExamResults } from "@/components/mock-exams/ExamResults";
import { ExamHistoryTab } from "@/components/mock-exams/ExamHistoryTab";

type PageTab = "builder" | "history";

export default function MockExamsPage() {
  const { toast } = useToast();
  const { isSignedIn, authReady, user } = useAppAuth();
  const studentDisplayName = user?.fullName && user.fullName !== "Student" ? user.fullName : "";

  const [tab, setTab] = useState<PageTab>("builder");
  const [initialHub] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("hub") ?? "";
  });
  const [taxonomy, setTaxonomy] = useState<TaxonomyResponse | null>(null);
  const [taxLoading, setTaxLoading] = useState(true);
  const [taxError, setTaxError] = useState<string | null>(null);

  const [limits, setLimits] = useState<MockLimitsResponse | null>(null);
  const [attempts, setAttempts] = useState<AttemptSummaryRow[]>([]);
  const [attemptsLoading, setAttemptsLoading] = useState(false);

  const [activeAttempt, setActiveAttempt] = useState<ActiveMockAttempt | null>(null);
  const [report, setReport] = useState<MarkedMockReport | null>(null);
  const [lastPayload, setLastPayload] = useState<GenerateMockPayload | null>(null);

  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);

  const loadTaxonomy = useCallback(async () => {
    setTaxLoading(true);
    setTaxError(null);
    try {
      const data = await fetchMockTaxonomy();
      setTaxonomy(data);
    } catch (err) {
      setTaxError(
        err instanceof Error ? err.message : "Could not load mock examination catalog.",
      );
    } finally {
      setTaxLoading(false);
    }
  }, []);

  const loadStudentState = useCallback(async () => {
    if (!isSignedIn) {
      setLimits(null);
      setAttempts([]);
      return;
    }
    setAttemptsLoading(true);
    try {
      const [lim, hist] = await Promise.all([
        fetchMockLimits().catch(() => null),
        fetchMockAttempts().catch(() => ({ attempts: [] })),
      ]);
      if (lim) setLimits(lim);
      setAttempts(hist.attempts ?? []);
    } finally {
      setAttemptsLoading(false);
    }
  }, [isSignedIn]);

  useEffect(() => {
    void loadTaxonomy();
  }, [loadTaxonomy]);

  useEffect(() => {
    if (!authReady) return;
    void loadStudentState();
  }, [authReady, loadStudentState]);

  const handleStartExam = async (payload: GenerateMockPayload) => {
    setStarting(true);
    setLastPayload(payload);
    try {
      const created = await generateMockAttempt(payload);
      setReport(null);
      setActiveAttempt(created);
      void loadStudentState();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      const msg =
        err instanceof MockApiError
          ? err.message
          : "Unable to generate your mock exam right now. Please try again.";
      toast({
        title:
          err instanceof MockApiError && err.code === "PREMIUM_PAPER_LOCKED"
            ? "Premium paper locked"
            : err instanceof MockApiError && err.status === 403
              ? "Plan limit reached"
              : "Could not start mock exam",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAnswers = async (answers: Record<string, string>) => {
    if (!activeAttempt) return;
    setSubmitting(true);
    try {
      const graded = await submitMockAttempt(activeAttempt.attemptUid, answers);
      setActiveAttempt(null);
      setReport(graded);
      awardXp(
        Math.max(25, Math.round(graded.percentage)),
        `Completed ${graded.subject} (${graded.syllabusCode}) ${graded.totalMarks}-mark mock (${graded.percentage}%)`,
        graded.percentage >= 80,
      );
      toast({
        title: `Marked: ${graded.marksAwarded}/${graded.totalMarks} (${graded.percentage}%)`,
        description: `${graded.estimatedGradeLabel} · ${graded.markingSource}`,
      });
      void loadStudentState();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast({
        title: "Submission failed",
        description: err instanceof Error ? err.message : "Could not grade attempt. Your draft is saved locally.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenAttempt = async (attemptUid: string) => {
    setOpeningId(attemptUid);
    try {
      const data = await fetchMockAttemptById(attemptUid);
      if (data.status === "in_progress") {
        setReport(null);
        setActiveAttempt(data);
      } else {
        setActiveAttempt(null);
        setReport(data);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast({
        title: "Could not open attempt",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setOpeningId(null);
    }
  };

  const handleAttemptFreshPaper = () => {
    if (lastPayload) {
      const nextNum = ((lastPayload.paperNumber ?? 1) % 20) + 1;
      void handleStartExam({ ...lastPayload, paperNumber: nextNum, preferFreshAi: false });
      return;
    }
    if (report) {
      const matched = taxonomy?.subjects.find(
        (s) =>
          s.board === report.board &&
          s.qualification === report.qualification &&
          s.syllabusCode === report.syllabusCode,
      );
      if (matched) {
        void handleStartExam({
          board: report.board,
          qualification: report.qualification,
          syllabusCode: report.syllabusCode,
          subjectId: matched.id,
          paperCode: report.paperCode,
          syllabusYear: report.syllabusYear,
          examMode: report.examMode,
          difficulty: "Target",
          preferFreshAi: false,
        });
        return;
      }
    }
    setReport(null);
    setTab("builder");
  };

  const handleContinueNextPaper = (nextPaperCode: string) => {
    if (report) {
      const matched = taxonomy?.subjects.find(
        (s) =>
          s.board === report.board &&
          s.qualification === report.qualification &&
          s.syllabusCode === report.syllabusCode,
      );
      if (matched) {
        void handleStartExam({
          board: report.board,
          qualification: report.qualification,
          syllabusCode: report.syllabusCode,
          subjectId: matched.id,
          paperCode: nextPaperCode,
          paperNumber: lastPayload?.paperNumber ?? 1,
          syllabusYear: report.syllabusYear,
          examMode: "full",
          difficulty: lastPayload?.difficulty ?? "Target",
          preferFreshAi: false,
        });
        return;
      }
    }
    setReport(null);
    setTab("builder");
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-7 space-y-5">
      {/* Top Navigation Switcher (hidden during active exam sitting) */}
      {!activeAttempt && !report && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3 print:hidden">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTab("builder")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
                tab === "builder"
                  ? "bg-[#142642] text-white dark:bg-[#c2923e] dark:text-[#142642]"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <FileCheck2 className="h-4 w-4" />
              Exam Builder
            </button>
            <button
              type="button"
              onClick={() => setTab("history")}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
                tab === "history"
                  ? "bg-[#142642] text-white dark:bg-[#c2923e] dark:text-[#142642]"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <History className="h-4 w-4" />
              My Attempts
              {isSignedIn && attempts.length > 0 && (
                <span className="text-xs opacity-80 tabular-nums">({attempts.length})</span>
              )}
            </button>
          </div>

          <Link href="/ielts">
            <Button variant="outline" size="sm" className="rounded-lg text-xs">
              <Headphones className="mr-1.5 h-3.5 w-3.5" />
              IELTS Listening &amp; Mock Hub
            </Button>
          </Link>
        </div>
      )}

      {/* Active Timed Exam Runner */}
      {activeAttempt ? (
        <ExamRunner
          attempt={activeAttempt}
          studentName={studentDisplayName}
          submitting={submitting}
          onSubmitAnswers={handleSubmitAnswers}
          onExit={() => {
            setActiveAttempt(null);
            setTab("history");
            void loadStudentState();
          }}
        />
      ) : report ? (
        <ExamResults
          report={report}
          startingFresh={starting}
          onAttemptFreshPaper={handleAttemptFreshPaper}
          onContinueNextPaper={handleContinueNextPaper}
          onBackToBuilder={() => {
            setReport(null);
            setTab("builder");
          }}
        />
      ) : tab === "history" ? (
        <ExamHistoryTab
          attempts={attempts}
          loading={attemptsLoading}
          onOpenAttempt={handleOpenAttempt}
          openingId={openingId}
        />
      ) : taxLoading ? (
        <div className="rounded-2xl border border-border bg-card p-14 text-center text-sm text-muted-foreground flex items-center justify-center gap-2.5">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading official boards, qualifications, and curated examination banks...
        </div>
      ) : taxError || !taxonomy ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center space-y-3">
          <div className="text-sm font-semibold text-destructive">
            {taxError || "Unable to load examination catalog."}
          </div>
          <Button variant="outline" size="sm" onClick={() => void loadTaxonomy()} className="rounded-lg">
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      ) : (
        <ExamSelector
          subjects={taxonomy.subjects}
          officialTitle={taxonomy.officialTitle}
          mandatoryFullMarks={taxonomy.mandatoryFullMarks}
          limits={limits}
          isSignedIn={isSignedIn}
          starting={starting}
          initialHub={initialHub}
          onStartExam={handleStartExam}
        />
      )}
    </div>
  );
}
