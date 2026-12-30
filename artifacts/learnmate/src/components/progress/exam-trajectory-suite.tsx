import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  Cloud,
  Download,
  GraduationCap,
  LineChart as LineChartIcon,
  Printer,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CURRICULUM_CATALOG, type HubLevel } from "@/lib/curriculum-catalog";
import {
  buildBandTrajectory,
  buildTeacherVerdict,
  daysUntilExam,
  detectWeakSpots,
  type MockAttemptSummary,
} from "@/lib/band-analytics";
import {
  fetchCloudMastery,
  fetchIeltsCloudSync,
  pushIeltsCloudSync,
  type TopicMasteryEntry,
} from "@/lib/cloud-sync-client";
import { cn } from "@/lib/utils";

interface ExamTrajectorySuiteProps {
  studentName: string;
  missedQuizTopics: Array<{ topic: string; misses: number }>;
  avgQuizScore: number;
  completedPapers: number;
}

const HUB_LIST: HubLevel[] = ["IGCSE", "GCSE", "A-Level", "SSC", "HSC"];

export function ExamTrajectorySuite({
  studentName,
  missedQuizTopics,
  avgQuizScore,
  completedPapers,
}: ExamTrajectorySuiteProps) {
  const [targetExamType, setTargetExamType] = useState("IELTS");
  const [targetExamDate, setTargetExamDate] = useState<string>("");
  const [targetBandScore, setTargetBandScore] = useState("7.5");
  const [mockAttempts, setMockAttempts] = useState<MockAttemptSummary[]>([]);
  const [masteryMap, setMasteryMap] = useState<Record<string, TopicMasteryEntry>>({});
  const [cloudSynced, setCloudSynced] = useState(false);
  const [savingGoal, setSavingGoal] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetchIeltsCloudSync(), fetchCloudMastery()]).then(([ieltsRes, masteryRes]) => {
      if (!active) return;
      setTargetExamType(ieltsRes.sync.targetExamType || "IELTS");
      setTargetExamDate(ieltsRes.sync.targetExamDate || "");
      setTargetBandScore(ieltsRes.sync.targetBandScore || "7.5");
      setMockAttempts(ieltsRes.mockAttempts);
      setMasteryMap(masteryRes.map);
      setCloudSynced(ieltsRes.cloudSynced || masteryRes.cloudSynced);
    });
    return () => {
      active = false;
    };
  }, []);

  const targetBandNum = useMemo(() => {
    const parsed = Number.parseFloat(targetBandScore);
    return Number.isFinite(parsed) && parsed >= 4 && parsed <= 9 ? parsed : 7.5;
  }, [targetBandScore]);

  const trajectory = useMemo(() => buildBandTrajectory(mockAttempts), [mockAttempts]);
  const teacherVerdict = useMemo(
    () => buildTeacherVerdict(trajectory, targetBandNum),
    [trajectory, targetBandNum],
  );
  const daysLeft = useMemo(() => daysUntilExam(targetExamDate || null), [targetExamDate]);

  const hubStats = useMemo(() => {
    return HUB_LIST.map((hub) => {
      const subjects = CURRICULUM_CATALOG[hub];
      const total = subjects.reduce((sum, s) => sum + s.topics.length, 0);
      let mastered = 0;
      let learning = 0;
      for (const s of subjects) {
        for (const t of s.topics) {
          const st = masteryMap[`${s.id}::${t.id}`]?.status;
          if (st === "mastered") mastered += 1;
          else if (st === "learning" || st === "revising") learning += 1;
        }
      }
      const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
      return { hub, mastered, learning, total, pct };
    });
  }, [masteryMap]);

  const weakSpots = useMemo(
    () =>
      detectWeakSpots({
        points: trajectory,
        missedQuizTopics,
        unmasteredHubs: hubStats.map((h) => ({ hub: h.hub, mastered: h.mastered, total: h.total })),
      }),
    [trajectory, missedQuizTopics, hubStats],
  );

  async function saveCountdownGoal() {
    setSavingGoal(true);
    const updated = await pushIeltsCloudSync({
      targetExamType,
      targetExamDate: targetExamDate || null,
      targetBandScore,
    });
    setSavingGoal(false);
    if (updated) setCloudSynced(true);
  }

  return (
    <div className="space-y-6">
      {/* Top Row: Exam-Day Countdown + Shareable PDF Report Trigger */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7 border-primary/25 bg-card">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-primary" />
                <CardTitle className="text-base font-bold">Exam-Day Countdown &amp; Goal</CardTitle>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                <Cloud className={cn("h-3 w-3", cloudSynced && "text-emerald-600")} />
                {cloudSynced ? "Synced across devices" : "Local preview"}
              </span>
            </div>
            <CardDescription className="text-xs">
              Set your real exam date and target band/grade. We pace your mocks and revision automatically.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="space-y-1 text-xs">
                <span className="font-semibold text-muted-foreground">Target Exam</span>
                <select
                  value={targetExamType}
                  onChange={(e) => setTargetExamType(e.target.value)}
                  className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs font-semibold text-foreground"
                >
                  <option value="IELTS">IELTS Academic</option>
                  <option value="IELTS GT">IELTS General Training</option>
                  <option value="IGCSE">Cambridge / Edexcel IGCSE</option>
                  <option value="GCSE">UK GCSE</option>
                  <option value="A-Level">A-Level / IAL</option>
                  <option value="SSC">NCTB SSC</option>
                  <option value="HSC">NCTB HSC</option>
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="font-semibold text-muted-foreground">Exam Date</span>
                <input
                  type="date"
                  value={targetExamDate}
                  onChange={(e) => setTargetExamDate(e.target.value)}
                  className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs font-semibold text-foreground"
                />
              </label>

              <label className="space-y-1 text-xs">
                <span className="font-semibold text-muted-foreground">Target Band / Goal</span>
                <select
                  value={targetBandScore}
                  onChange={(e) => setTargetBandScore(e.target.value)}
                  className="h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs font-semibold text-foreground"
                >
                  <option value="6.5">Band 6.5 / B+</option>
                  <option value="7.0">Band 7.0 / A</option>
                  <option value="7.5">Band 7.5 / A</option>
                  <option value="8.0">Band 8.0 / A*</option>
                  <option value="8.5">Band 8.5 / Top 5%</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/35 p-3">
              <div className="flex items-center gap-3">
                <div className="text-2xl font-extrabold font-display tabular-nums text-primary">
                  {daysLeft === null ? "—" : daysLeft < 0 ? "Past" : `${daysLeft}d`}
                </div>
                <div className="text-xs text-muted-foreground">
                  {daysLeft === null
                    ? "Pick an exam date to start your countdown."
                    : daysLeft === 0
                      ? "Exam day is today — breathe and trust your preparation!"
                      : daysLeft < 0
                        ? "This exam date has passed. Set your next exam date!"
                        : `remaining until ${targetExamType} (Target ${targetBandScore}). Aim for ${Math.max(1, Math.round(daysLeft / 10))} timed mock(s).`}
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={savingGoal} onClick={() => void saveCountdownGoal()} className="rounded-xl text-xs">
                  {savingGoal ? "Saving…" : "Save Goal"}
                </Button>
                <Button asChild size="sm" className="rounded-xl text-xs gap-1">
                  <Link href="/ielts?tab=mocks">
                    Start Timed Mock
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 border-border/80 flex flex-col justify-between">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Printer className="h-5 w-5 text-emerald-600" />
              <CardTitle className="text-base font-bold">Shareable PDF Score Report</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Generate a clean, printable progress report for parents, school teachers, or private tutors — works on phone and laptop.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-muted/40 border border-border/60 p-2.5">
                <div className="font-extrabold text-lg tabular-nums">{mockAttempts.length}</div>
                <div className="text-muted-foreground">Timed mocks logged</div>
              </div>
              <div className="rounded-xl bg-muted/40 border border-border/60 p-2.5">
                <div className="font-extrabold text-lg tabular-nums">{avgQuizScore}%</div>
                <div className="text-muted-foreground">Avg quiz accuracy</div>
              </div>
            </div>
            <Button onClick={() => setReportOpen(true)} className="w-full rounded-xl gap-2 font-semibold">
              <Download className="h-4 w-4" />
              Open Printable Score Report (PDF)
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Real Teacher-Style Band Trajectory Dashboard */}
      <Card className="border-border/80">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <CardTitle className="text-base font-bold">IELTS Band Trajectory (Teacher View)</CardTitle>
              </div>
              <CardDescription className="text-xs mt-1">
                Practice estimates only (not official British Council or IDP scores). Complete timed mocks to see your trend line climb.
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-[11px] font-semibold">
              Target: {targetBandNum.toFixed(1)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border border-primary/25 bg-primary/[0.04] p-3.5 text-xs sm:text-sm text-foreground leading-relaxed flex items-start gap-2.5">
            <Sparkles className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <span>
              <strong>Teacher verdict:</strong> {teacherVerdict}
            </span>
          </div>

          {trajectory.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trajectory} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={[3.5, 9]} ticks={[4, 5, 6, 7, 8, 9]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <ReferenceLine
                    y={targetBandNum}
                    stroke="#10b981"
                    strokeDasharray="5 5"
                    label={{ value: `Goal ${targetBandNum}`, position: "right", fontSize: 10, fill: "#059669" }}
                  />
                  <Line type="monotone" dataKey="overall" name="Overall Est." stroke="#0f173c" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="listening" name="Listening" stroke="#0284c7" strokeWidth={1.8} />
                  <Line type="monotone" dataKey="reading" name="Reading" stroke="#16a34a" strokeWidth={1.8} />
                  <Line type="monotone" dataKey="writing" name="Writing" stroke="#d97706" strokeWidth={1.8} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-8 text-center space-y-2">
              <LineChartIcon className="h-7 w-7 mx-auto text-muted-foreground/60" />
              <p className="text-sm font-semibold text-foreground">No mock scores plotted yet</p>
              <p className="text-xs text-muted-foreground">
                Complete your first timed IELTS mock test — it saves automatically to your Cloud account and builds this chart.
              </p>
              <Button asChild size="sm" className="rounded-xl mt-2">
                <Link href="/ielts?tab=mocks">Take Full Mock Test 1</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Board Syllabus Mastery Overview + Auto-Fix Weak Spots */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6 border-border/80">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-emerald-600" />
              <CardTitle className="text-base font-bold">Board Syllabus Mastery Checklists</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Synced progress across IGCSE, GCSE, A-Level, SSC, and HSC subjects.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {hubStats.map((h) => {
              const slug = h.hub === "A-Level" ? "alevel" : h.hub.toLowerCase();
              return (
                <Link
                  key={h.hub}
                  href={`/${slug}`}
                  className="block rounded-xl border border-border/60 bg-background/60 p-3 hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-foreground">{h.hub}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {h.mastered}/{h.total} mastered ({h.pct}%)
                    </span>
                  </div>
                  <Progress value={h.pct} className="h-2" />
                </Link>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6 border-amber-500/25">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-amber-600" />
              <CardTitle className="text-base font-bold">Auto-Fix Weak Spots Queue</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Priority drills pulled automatically from your mocks, missed quiz questions, and unmastered syllabus chapters.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {weakSpots.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                Great work! No urgent weak spots detected right now. Keep taking timed mocks to stay sharp.
              </div>
            ) : (
              weakSpots.map((spot) => (
                <div
                  key={spot.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-background/70 p-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle
                        className={cn(
                          "h-3.5 w-3.5 shrink-0",
                          spot.priority === "high" ? "text-rose-500" : "text-amber-500",
                        )}
                      />
                      <span className="text-xs font-bold text-foreground truncate">{spot.area}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-snug">{spot.reason}</p>
                  </div>
                  <Button asChild size="sm" variant="outline" className="rounded-xl text-[11px] shrink-0">
                    <Link href={spot.href}>{spot.actionLabel}</Link>
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Shareable Printable PDF Score Report Modal */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="max-w-3xl max-h-[88vh] overflow-y-auto print:max-w-none print:shadow-none print:border-0">
          <DialogHeader className="print:hidden">
            <DialogTitle>Academic &amp; IELTS Score Report</DialogTitle>
            <DialogDescription>
              Use &ldquo;Save as PDF&rdquo; inside the print dialog to share with parents or teachers.
            </DialogDescription>
          </DialogHeader>

          <div id="printable-score-report" className="space-y-5 p-2 text-foreground">
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <h2 className="text-xl font-extrabold font-display">TheStandardStudy — Progress Report</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Student: <strong>{studentName}</strong> · Target: <strong>{targetExamType} ({targetBandScore})</strong>
                  {targetExamDate ? ` · Exam Date: ${targetExamDate}` : ""}
                </p>
              </div>
              <div className="text-right text-[11px] text-muted-foreground">
                <div>Generated {new Date().toLocaleDateString()}</div>
                <div>{completedPapers} past papers completed</div>
              </div>
            </div>

            <div className="rounded-xl bg-muted/40 p-3.5 text-xs leading-relaxed border border-border/60">
              <strong className="flex items-center gap-1.5 mb-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Teacher Summary
              </strong>
              {teacherVerdict}
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold">Board Syllabus Mastery</h3>
              <div className="grid grid-cols-5 gap-2 text-center text-xs">
                {hubStats.map((h) => (
                  <div key={h.hub} className="rounded-xl border border-border p-2.5">
                    <div className="font-bold">{h.hub}</div>
                    <div className="text-lg font-extrabold text-primary tabular-nums">{h.pct}%</div>
                    <div className="text-[10px] text-muted-foreground">{h.mastered}/{h.total}</div>
                  </div>
                ))}
              </div>
            </div>

            {trajectory.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-bold">Recent Timed Mock History (Practice Estimates)</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-border text-left text-muted-foreground">
                        <th className="py-1.5 pr-3">Attempt</th>
                        <th className="py-1.5 pr-3">Date</th>
                        <th className="py-1.5 pr-3">Listening</th>
                        <th className="py-1.5 pr-3">Reading</th>
                        <th className="py-1.5 pr-3">Writing</th>
                        <th className="py-1.5">Overall Est.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trajectory.map((pt) => (
                        <tr key={pt.label} className="border-b border-border/50">
                          <td className="py-1.5 pr-3 font-medium">{pt.label}</td>
                          <td className="py-1.5 pr-3">{pt.date}</td>
                          <td className="py-1.5 pr-3 tabular-nums">{pt.listening.toFixed(1)}</td>
                          <td className="py-1.5 pr-3 tabular-nums">{pt.reading.toFixed(1)}</td>
                          <td className="py-1.5 pr-3 tabular-nums">{pt.writing.toFixed(1)}</td>
                          <td className="py-1.5 font-bold tabular-nums">{pt.overall.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <p className="text-[10px] text-muted-foreground pt-2 border-t border-border">
              Note: IELTS band numbers shown above are practice estimates calculated by TheStandardStudy for study planning only and are not official British Council or IDP examination results.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 print:hidden">
            <Button variant="outline" onClick={() => setReportOpen(false)} className="rounded-xl">
              Close
            </Button>
            <Button onClick={() => window.print()} className="rounded-xl gap-2">
              <Printer className="h-4 w-4" />
              Print / Save as PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
