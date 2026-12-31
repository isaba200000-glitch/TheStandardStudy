import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Database,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import {
  createAdminMockQuestion,
  fetchAdminMockQc,
  fetchAdminMockQuestions,
  reseedCuratedMockQuestions,
  sourceTypeLabel,
  updateAdminMockLimits,
  updateAdminMockQuestion,
  type AdminBankQuestion,
  type AdminQcResponse,
  type MockLimitsConfig,
  type SourceType,
} from "@/lib/mock-exams-api";

type AdminMockSubTab = "qc" | "questions" | "limits";

const EMPTY_NEW_QUESTION = {
  board: "Cambridge International",
  qualification: "IGCSE",
  syllabusCode: "0625",
  subject: "Physics",
  chapter: "",
  topic: "",
  title: "",
  stimulusText: "",
  prompt: "",
  marks: 10,
  sourceType: "original_past_paper_style" as SourceType,
  correctAnswer: "",
  workedSolution: "",
  criteria: "",
  officialReferenceUrl: "",
};

export function AdminMockExamsTab() {
  const { toast } = useToast();
  const [subTab, setSubTab] = useState<AdminMockSubTab>("qc");
  const [qc, setQc] = useState<AdminQcResponse | null>(null);
  const [questions, setQuestions] = useState<AdminBankQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [qcSearch, setQcSearch] = useState("");
  const [qcFilter, setQcFilter] = useState<"all" | "curated" | "ai_ready" | "awaiting">("all");
  const [qStatusFilter, setQStatusFilter] = useState("All");
  const [qCodeFilter, setQCodeFilter] = useState("");

  const [limitsDraft, setLimitsDraft] = useState<MockLimitsConfig>({
    freePapersPerSubject: 3,
    freeDailyAiGenerations: 3,
    premiumDailyAiGenerations: 30,
    freeAiMarkingEnabled: true,
  });
  const [savingLimits, setSavingLimits] = useState(false);
  const [reseeding, setReseeding] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY_NEW_QUESTION);
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadQc = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminMockQc();
      setQc(data);
      setLimitsDraft(data.limits);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Mock Exam QC data. Ensure you are signed in as Owner.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadQuestions = useCallback(async () => {
    try {
      const data = await fetchAdminMockQuestions({
        status: qStatusFilter,
        syllabusCode: qCodeFilter,
      });
      setQuestions(data.questions ?? []);
    } catch (err) {
      toast({
        title: "Failed to load questions",
        description: err instanceof Error ? err.message : "Try again.",
        variant: "destructive",
      });
    }
  }, [qStatusFilter, qCodeFilter, toast]);

  useEffect(() => {
    void loadQc();
  }, [loadQc]);

  useEffect(() => {
    if (subTab === "questions") {
      void loadQuestions();
    }
  }, [subTab, loadQuestions]);

  const filteredQcRows = useMemo(() => {
    if (!qc) return [];
    const s = qcSearch.trim().toLowerCase();
    return qc.subjects.filter((r) => {
      if (qcFilter === "curated" && !r.passes100MarkBank) return false;
      if (qcFilter === "ai_ready" && (r.passes100MarkBank || r.syllabusStatus !== "verified_chapters")) return false;
      if (qcFilter === "awaiting" && r.syllabusStatus !== "awaiting_syllabus_verification") return false;
      if (!s) return true;
      return (
        r.subject.toLowerCase().includes(s) ||
        r.syllabusCode.toLowerCase().includes(s) ||
        r.board.toLowerCase().includes(s) ||
        r.qualification.toLowerCase().includes(s)
      );
    });
  }, [qc, qcSearch, qcFilter]);

  const handleUpdateStatus = async (
    q: AdminBankQuestion,
    status: "approved" | "rejected" | "pending",
  ) => {
    setUpdatingId(q.id);
    try {
      await updateAdminMockQuestion(q.id, { verificationStatus: status });
      setQuestions((prev) =>
        prev.map((row) => (row.id === q.id ? { ...row, verificationStatus: status } : row)),
      );
      toast({ title: `Question marked ${status}` });
      void loadQc();
    } catch (err) {
      toast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Try again.",
        variant: "destructive",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateQuestion = async () => {
    if (!draft.title.trim() || !draft.prompt.trim() || !draft.syllabusCode.trim()) {
      toast({ title: "Syllabus code, title, and prompt are required.", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      await createAdminMockQuestion({
        ...draft,
        marks: Number(draft.marks) || 10,
      });
      toast({ title: "Question added and approved" });
      setDraft(EMPTY_NEW_QUESTION);
      setAddOpen(false);
      void loadQuestions();
      void loadQc();
    } catch (err) {
      toast({
        title: "Could not add question",
        description: err instanceof Error ? err.message : "Try again.",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleSaveLimits = async () => {
    setSavingLimits(true);
    try {
      const res = await updateAdminMockLimits(limitsDraft);
      setLimitsDraft(res.limits);
      toast({ title: "Free & Premium mock limits updated" });
      void loadQc();
    } catch (err) {
      toast({
        title: "Failed to save limits",
        description: err instanceof Error ? err.message : "Try again.",
        variant: "destructive",
      });
    } finally {
      setSavingLimits(false);
    }
  };

  const handleReseed = async () => {
    setReseeding(true);
    try {
      await reseedCuratedMockQuestions();
      toast({ title: "Curated 100-mark bank synchronized" });
      void loadQc();
      if (subTab === "questions") void loadQuestions();
    } catch (err) {
      toast({
        title: "Reseed failed",
        description: err instanceof Error ? err.message : "Try again.",
        variant: "destructive",
      });
    } finally {
      setReseeding(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "qc", label: "QC Matrix" },
              { id: "questions", label: `Question Bank (${qc?.summary.totalQuestionsInDb ?? 0})` },
              { id: "limits", label: "Free / Premium Limits" },
            ] as Array<{ id: AdminMockSubTab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={cn(
                "rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                subTab === t.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => void handleReseed()} disabled={reseeding} className="rounded-lg text-xs">
            <Database className={cn("mr-1.5 h-3.5 w-3.5", reseeding && "animate-spin")} />
            Sync Curated Bank
          </Button>
          <Button size="sm" variant="outline" onClick={() => void loadQc()} className="rounded-lg text-xs">
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {loading && !qc ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading mock exam quality-control report...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
          {error}
        </div>
      ) : qc && (
        <>
          {/* Summary Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-[11px] text-muted-foreground">Total Subjects</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-foreground">{qc.summary.totalSubjects}</div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-[11px] text-muted-foreground">Curated 100m Ready</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {qc.summary.curated100MarkReady}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-[11px] text-muted-foreground">Verified Syllabus</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                {qc.summary.verifiedSyllabusSubjects}
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="text-[11px] text-muted-foreground">Pending Review</div>
              <div className="mt-1 text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
                {qc.summary.pendingReviewCount}
              </div>
            </div>
          </div>

          {/* QC MATRIX */}
          {subTab === "qc" && (
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={qcSearch}
                    onChange={(e) => setQcSearch(e.target.value)}
                    placeholder="Filter by board, subject, or code..."
                    className="pl-9 h-9 text-xs rounded-lg"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "curated", label: "Curated 100m" },
                      { id: "ai_ready", label: "AI-Ready" },
                      { id: "awaiting", label: "Awaiting Verification" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setQcFilter(f.id)}
                      className={cn(
                        "rounded-md border px-2.5 py-1 font-medium",
                        qcFilter === f.id
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-muted/90 backdrop-blur border-b border-border text-muted-foreground uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Subject</th>
                      <th className="px-4 py-2.5 font-semibold">Board &amp; Level</th>
                      <th className="px-4 py-2.5 font-semibold">Chapters</th>
                      <th className="px-4 py-2.5 font-semibold">Bank Marks</th>
                      <th className="px-4 py-2.5 font-semibold">QC Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredQcRows.map((row) => (
                      <tr key={row.id} className="hover:bg-muted/25">
                        <td className="px-4 py-2.5">
                          <div className="font-semibold text-foreground">{row.subject}</div>
                          <div className="font-mono text-[11px] text-muted-foreground">{row.syllabusCode}</div>
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">
                          {row.board} · {row.qualification}
                        </td>
                        <td className="px-4 py-2.5 tabular-nums text-foreground">{row.chapterCount}</td>
                        <td className="px-4 py-2.5 tabular-nums text-foreground">
                          {row.totalApprovedMarks}m ({row.approvedQuestions}q)
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={cn(
                              "font-semibold",
                              row.passes100MarkBank
                                ? "text-emerald-700 dark:text-emerald-400"
                                : row.syllabusStatus === "verified_chapters"
                                  ? "text-amber-700 dark:text-amber-400"
                                  : "text-muted-foreground",
                            )}
                          >
                            {row.qcStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* QUESTION BANK */}
          {subTab === "questions" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={qStatusFilter}
                    onChange={(e) => setQStatusFilter(e.target.value)}
                    className="h-9 rounded-lg border border-border bg-card px-3 text-xs"
                  >
                    <option value="All">All statuses</option>
                    <option value="approved">Approved</option>
                    <option value="pending">Pending review</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <Input
                    value={qCodeFilter}
                    onChange={(e) => setQCodeFilter(e.target.value)}
                    placeholder="Syllabus code (e.g. 0625)"
                    className="h-9 w-48 text-xs rounded-lg"
                  />
                  <Button size="sm" variant="outline" onClick={() => void loadQuestions()} className="h-9 rounded-lg text-xs">
                    Filter
                  </Button>
                </div>

                <Button size="sm" onClick={() => setAddOpen((v) => !v)} className="rounded-lg text-xs">
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  {addOpen ? "Cancel" : "Add Question"}
                </Button>
              </div>

              {addOpen && (
                <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                  <div className="text-sm font-bold text-foreground">Create Verified Bank Question</div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Input placeholder="Board" value={draft.board} onChange={(e) => setDraft({ ...draft, board: e.target.value })} className="text-xs h-9" />
                    <Input placeholder="Qualification" value={draft.qualification} onChange={(e) => setDraft({ ...draft, qualification: e.target.value })} className="text-xs h-9" />
                    <Input placeholder="Syllabus Code" value={draft.syllabusCode} onChange={(e) => setDraft({ ...draft, syllabusCode: e.target.value })} className="text-xs h-9" />
                    <Input placeholder="Subject" value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} className="text-xs h-9" />
                    <Input placeholder="Chapter" value={draft.chapter} onChange={(e) => setDraft({ ...draft, chapter: e.target.value })} className="text-xs h-9" />
                    <Input placeholder="Topic" value={draft.topic} onChange={(e) => setDraft({ ...draft, topic: e.target.value })} className="text-xs h-9" />
                    <Input placeholder="Question Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="text-xs h-9 sm:col-span-2" />
                    <Input type="number" placeholder="Marks" value={draft.marks} onChange={(e) => setDraft({ ...draft, marks: Number(e.target.value) })} className="text-xs h-9" />
                  </div>
                  <Textarea placeholder="Stimulus / passage / context (optional)" value={draft.stimulusText} onChange={(e) => setDraft({ ...draft, stimulusText: e.target.value })} rows={2} className="text-xs" />
                  <Textarea placeholder="Question prompt (required)" value={draft.prompt} onChange={(e) => setDraft({ ...draft, prompt: e.target.value })} rows={3} className="text-xs" />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Textarea placeholder="Model answer / mark scheme key" value={draft.correctAnswer} onChange={(e) => setDraft({ ...draft, correctAnswer: e.target.value })} rows={2} className="text-xs" />
                    <Textarea placeholder="Worked solution" value={draft.workedSolution} onChange={(e) => setDraft({ ...draft, workedSolution: e.target.value })} rows={2} className="text-xs" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <select
                      value={draft.sourceType}
                      onChange={(e) => setDraft({ ...draft, sourceType: e.target.value as SourceType })}
                      className="h-9 rounded-lg border border-border bg-background px-3 text-xs"
                    >
                      <option value="original_past_paper_style">Original Exam-Style</option>
                      <option value="official_past_paper">Verified Official Past Paper</option>
                      <option value="ai_generated">AI-Generated Practice</option>
                    </select>
                    <Button size="sm" onClick={() => void handleCreateQuestion()} disabled={creating} className="rounded-lg">
                      {creating && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                      Save &amp; Approve
                    </Button>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-border bg-card overflow-hidden">
                <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-muted/90 backdrop-blur border-b border-border text-muted-foreground uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold">Question</th>
                        <th className="px-4 py-2.5 font-semibold">Source</th>
                        <th className="px-4 py-2.5 font-semibold">Marks</th>
                        <th className="px-4 py-2.5 font-semibold">Status</th>
                        <th className="px-4 py-2.5 font-semibold text-right">Review</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {questions.map((q) => (
                        <tr key={q.id} className="hover:bg-muted/25">
                          <td className="px-4 py-2.5">
                            <div className="font-semibold text-foreground">{q.title}</div>
                            <div className="text-[11px] text-muted-foreground">
                              {q.syllabusCode} · {q.chapter} · {q.topic}
                            </div>
                          </td>
                          <td className="px-4 py-2.5 text-muted-foreground whitespace-nowrap">
                            {sourceTypeLabel(q.sourceType)}
                          </td>
                          <td className="px-4 py-2.5 font-semibold tabular-nums">{q.marks}m</td>
                          <td className="px-4 py-2.5">
                            <span
                              className={cn(
                                "font-semibold capitalize",
                                q.verificationStatus === "approved"
                                  ? "text-emerald-700 dark:text-emerald-400"
                                  : q.verificationStatus === "rejected"
                                    ? "text-rose-700 dark:text-rose-400"
                                    : "text-amber-700 dark:text-amber-400",
                              )}
                            >
                              {q.verificationStatus}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-right whitespace-nowrap space-x-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={updatingId === q.id}
                              onClick={() => void handleUpdateStatus(q, "approved")}
                              className="h-7 px-2 text-emerald-700 hover:bg-emerald-500/10"
                              title="Approve"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              disabled={updatingId === q.id}
                              onClick={() => void handleUpdateStatus(q, "rejected")}
                              className="h-7 px-2 text-rose-700 hover:bg-rose-500/10"
                              title="Reject"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* LIMITS */}
          {subTab === "limits" && (
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5 max-w-xl">
              <div className="flex items-center gap-2">
                <Settings2 className="h-4 w-4 text-primary" />
                <h3 className="font-semibold text-foreground">Server-Side Access &amp; AI Quota Rules</h3>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Free papers per subject</label>
                  <Input
                    type="number"
                    min={0}
                    value={limitsDraft.freePapersPerSubject}
                    onChange={(e) =>
                      setLimitsDraft({ ...limitsDraft, freePapersPerSubject: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="h-9 tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Free daily AI generations</label>
                  <Input
                    type="number"
                    min={0}
                    value={limitsDraft.freeDailyAiGenerations}
                    onChange={(e) =>
                      setLimitsDraft({ ...limitsDraft, freeDailyAiGenerations: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="h-9 tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Premium daily AI generations</label>
                  <Input
                    type="number"
                    min={1}
                    value={limitsDraft.premiumDailyAiGenerations}
                    onChange={(e) =>
                      setLimitsDraft({ ...limitsDraft, premiumDailyAiGenerations: Math.max(1, Number(e.target.value) || 1) })
                    }
                    className="h-9 tabular-nums"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/35 p-3.5">
                <div>
                  <div className="text-xs font-semibold text-foreground">Allow AI marking for free tier</div>
                  <div className="text-[11px] text-muted-foreground">When disabled, free written answers use deterministic rubric guidance.</div>
                </div>
                <Switch
                  checked={limitsDraft.freeAiMarkingEnabled}
                  onCheckedChange={(checked) =>
                    setLimitsDraft({ ...limitsDraft, freeAiMarkingEnabled: checked })
                  }
                />
              </div>
              <Button onClick={() => void handleSaveLimits()} disabled={savingLimits} className="rounded-lg">
                {savingLimits && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Quota Settings
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
