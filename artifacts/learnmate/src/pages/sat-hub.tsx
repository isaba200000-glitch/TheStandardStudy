import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Bot,
  Calculator,
  CheckCircle2,
  Crown,
  Map,
  MessageCircle,
  Phone,
  Target,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RoadmapChecklist, type RoadmapPhase } from "@/components/shared/roadmap-checklist";
import { useLearnovaStore } from "@/lib/learnova-store";
import { cn } from "@/lib/utils";

type SatTab = "overview" | "roadmap" | "diagnostic" | "studios" | "courses";

const SAT_ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: "sat-w12",
    tag: "Weeks 1–2 · Baseline & Core Rules",
    title: "Diagnostic + Digital SAT Foundations",
    goal: "Know your exact starting strengths across R&W and Math.",
    milestones: [
      { id: "sr-1", label: "Complete the 6-question Digital SAT diagnostic above", xp: 20 },
      { id: "sr-2", label: "Master punctuation boundaries (semicolon, colon, em-dash, comma)", xp: 25 },
      { id: "sr-3", label: "Review linear equations, slope, and systems of equations", xp: 25 },
      { id: "sr-4", label: "Learn Desmos graphing basics for intersections & quadratics", xp: 30, tip: "Desmos saves huge time on Module 2!" },
    ],
  },
  {
    id: "sat-w34",
    tag: "Weeks 3–4 · Core Scoring Domains",
    title: "Algebra, Quadratics & Words in Context",
    goal: "Lock in reliable points on the highest-weight Digital SAT domains.",
    milestones: [
      { id: "sr-5", label: "Solve 20 quadratic, factoring & discriminant problems", xp: 35 },
      { id: "sr-6", label: "Practice 25 Words in Context questions using contrast/support clues", xp: 30 },
      { id: "sr-7", label: "Drill percentages, ratios, unit conversions & weighted averages", xp: 30 },
      { id: "sr-8", label: "Master Command of Evidence & Rhetorical Synthesis notes", xp: 30 },
    ],
  },
  {
    id: "sat-w56",
    tag: "Weeks 5–6 · Hard Module 2 Push",
    title: "Geometry, Functions & Trap Elimination",
    goal: "Build speed and accuracy on harder adaptive Module 2 questions.",
    milestones: [
      { id: "sr-9", label: "Revise circles, triangles, SOH-CAH-TOA & special right triangles", xp: 35 },
      { id: "sr-10", label: "Practice exponential growth/decay & function transformations", xp: 35 },
      { id: "sr-11", label: "Review every mistake in a dedicated Error Log notebook", xp: 25, tip: "Re-solve wrong questions 3 days later." },
      { id: "sr-12", label: "Use the Paper-Sheet Question Solver to verify 5 hard word problems", xp: 25 },
    ],
  },
  {
    id: "sat-w78",
    tag: "Weeks 7–8 · Timed Pacing & Peak",
    title: "Full Adaptive Simulation & Test-Day Calm",
    goal: "Finish each module with 3+ minutes left to double-check flagged items.",
    milestones: [
      { id: "sr-13", label: "Run a timed Reading & Writing block (27 questions / 32 min)", xp: 45 },
      { id: "sr-14", label: "Run a timed Math block (22 questions / 35 min) with Desmos", xp: 45 },
      { id: "sr-15", label: "Re-attempt every flagged question without rushing", xp: 30 },
      { id: "sr-16", label: "Pack ID, charged device & rest well the night before test day", xp: 20 },
    ],
  },
];

interface DiagnosticQuestion {
  id: string;
  section: "Reading & Writing" | "Math";
  domain: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: "sat-rw-1",
    section: "Reading & Writing",
    domain: "Words in Context",
    prompt:
      "Although the early prototypes yielded inconsistent readings, the revised optical sensor produced remarkably _______ measurements across every temperature trial.",
    options: ["erratic", "uniform", "obsolete", "ambiguous"],
    correctIndex: 1,
    explanation:
      "'Although' signals contrast with 'inconsistent'. 'Uniform' (consistent, unchanging) is the precise antonym.",
  },
  {
    id: "sat-rw-2",
    section: "Reading & Writing",
    domain: "Boundaries & Grammar",
    prompt:
      "Which choice correctly completes the sentence? 'Dr. Lin mapped three coastal aquifers _______ each one supplied crucial evidence of historical sea-level shifts.'",
    options: [
      "in 2024,",
      "in 2024;",
      "in 2024",
      "in 2024 and, ",
    ],
    correctIndex: 1,
    explanation:
      "Both halves are independent clauses. A semicolon properly joins two closely related independent clauses without a comma splice.",
  },
  {
    id: "sat-rw-3",
    section: "Reading & Writing",
    domain: "Command of Evidence",
    prompt:
      "A student claims that urban greenways reduce bicycle commuting times. Which finding would most directly support this claim?",
    options: [
      "Residents who live near greenways purchase more running shoes.",
      "Protected greenway corridors cut average peak-hour cyclist travel time by 18% compared with mixed-traffic lanes.",
      "City parks host 40% more weekend events than in previous decades.",
      "New subway lines lowered bus ridership by 12%.",
    ],
    correctIndex: 1,
    explanation:
      "Only option B directly measures and confirms a reduction in bicycle commuting time.",
  },
  {
    id: "sat-m-1",
    section: "Math",
    domain: "Algebra",
    prompt: "If 3(2x − 5) = 21, what is the value of 4x + 1?",
    options: ["19", "21", "25", "27"],
    correctIndex: 2,
    explanation:
      "Divide by 3: 2x − 5 = 7 → 2x = 12 → x = 6. Therefore 4(6) + 1 = 25.",
  },
  {
    id: "sat-m-2",
    section: "Math",
    domain: "Advanced Math",
    prompt: "For what positive value of k does the quadratic equation x² − kx + 9 = 0 have exactly one real solution?",
    options: ["3", "6", "9", "18"],
    correctIndex: 1,
    explanation:
      "Set discriminant b² − 4ac = 0: (−k)² − 4(1)(9) = 0 → k² = 36 → positive k = 6.",
  },
  {
    id: "sat-m-3",
    section: "Math",
    domain: "Problem-Solving & Data",
    prompt: "A bookstore increases the price of a $40 textbook by 20%, then offers a 25% student discount on the new price. What is the final price?",
    options: ["$36", "$38", "$40", "$42"],
    correctIndex: 0,
    explanation:
      "After +20%: 40 × 1.20 = $48. After −25%: 48 × 0.75 = $36.",
  },
];

export default function SatHubPage() {
  const { teacherListings } = useLearnovaStore();
  const [tab, setTab] = useState<SatTab>("overview");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const satTeachers = useMemo(
    () =>
      teacherListings.filter(
        (t) => t.courseType === "SAT" && t.status === "Published",
      ),
    [teacherListings],
  );

  const stats = useMemo(() => {
    const rw = DIAGNOSTIC_QUESTIONS.filter((q) => q.section === "Reading & Writing");
    const math = DIAGNOSTIC_QUESTIONS.filter((q) => q.section === "Math");
    const rwCorrect = rw.filter((q) => answers[q.id] === q.correctIndex).length;
    const mathCorrect = math.filter((q) => answers[q.id] === q.correctIndex).length;
    const total = rwCorrect + mathCorrect;

    const domains = Array.from(new Set(DIAGNOSTIC_QUESTIONS.map((q) => q.domain))).map(
      (domain) => {
        const qs = DIAGNOSTIC_QUESTIONS.filter((q) => q.domain === domain);
        const correct = qs.filter((q) => answers[q.id] === q.correctIndex).length;
        return { domain, correct, total: qs.length, pct: Math.round((correct / qs.length) * 100) };
      },
    );

    return { rwCorrect, rwTotal: rw.length, mathCorrect, mathTotal: math.length, total, domains };
  }, [answers]);

  return (
    <div className="space-y-6 pb-8">
      {/* Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#132540] via-[#1b365d] to-[#234875] p-5 sm:p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#f3d89c]">
              Digital SAT Preparation Hub · Reading &amp; Writing + Math
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              Digital SAT Courses &amp; Practice Studio
            </h1>
            <p className="text-sm text-indigo-100/90 leading-relaxed">
              Structured around the current Digital SAT format (Reading &amp; Writing + Math adaptive modules). Run a quick diagnostic to spot weak domains, launch targeted AI explanations, and browse admin-verified SAT teachers.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              onClick={() => setTab("diagnostic")}
              className="rounded-xl bg-white text-slate-900 hover:bg-white/90 font-bold"
            >
              <Target className="mr-1.5 h-4 w-4" />
              Start Diagnostic
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-xl border-white/25 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/courses?type=SAT">View Course Directory</Link>
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {(
            [
              { id: "overview", label: "Overview", icon: BookOpen },
              { id: "roadmap", label: "8-Week Roadmap", icon: Map },
              { id: "diagnostic", label: "Diagnostic Assessment", icon: Target },
              { id: "studios", label: "Math & R&W Studios", icon: Calculator },
              { id: "courses", label: "Teacher Courses & Plans", icon: Users },
            ] as { id: SatTab; label: string; icon: typeof BookOpen }[]
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition whitespace-nowrap",
                  tab === item.id
                    ? "bg-white text-slate-900 shadow-sm"
                    : "bg-white/10 text-white/90 hover:bg-white/20",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-4 py-3 text-xs text-foreground/85">
        <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
        <span>
          <strong>Independent Practice Notice:</strong> SAT is a registered trademark of the College Board, which is not affiliated with and does not endorse TheStandardStudy. Diagnostic results are study-level feedback only — never an official 400–1600 score prediction.
        </span>
      </div>

      {/* TAB: 8-WEEK ROADMAP */}
      {tab === "roadmap" && (
        <RoadmapChecklist
          storageKey="learnova_sat_roadmap_v1"
          title="8-Week Digital SAT Roadmap"
          subtitle="Clear weekly milestones across Reading & Writing and Math — tick them off to track progress and earn XP."
          accentClass="bg-indigo-600"
          phases={SAT_ROADMAP_PHASES}
        />
      )}

      {/* TAB: OVERVIEW */}
      {tab === "overview" && (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-2.5">
            <Badge variant="secondary">64 Minutes · 54 Questions</Badge>
            <h2 className="text-base font-bold font-display text-foreground">
              Reading &amp; Writing (2 Modules)
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Short single-passage prompts covering Craft &amp; Structure, Information &amp; Ideas, Standard English Conventions, and Expression of Ideas.
            </p>
            <ul className="space-y-1 text-xs text-foreground/85 pt-1">
              <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Words in Context</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Boundaries &amp; Punctuation</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Rhetorical Synthesis</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-2.5">
            <Badge variant="secondary">70 Minutes · 44 Questions</Badge>
            <h2 className="text-base font-bold font-display text-foreground">
              Math (2 Modules · Calculator Allowed)
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Focuses on Algebra (35%), Advanced Math (35%), Problem-Solving &amp; Data Analysis (15%), and Geometry &amp; Trigonometry (15%).
            </p>
            <ul className="space-y-1 text-xs text-foreground/85 pt-1">
              <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Linear &amp; Quadratic Systems</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Desmos Graphing Strategy</li>
              <li className="flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Percentages &amp; Ratios</li>
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-primary/25 bg-primary/[0.05] p-5 shadow-sm space-y-3">
            <div className="space-y-2">
              <h2 className="text-base font-bold font-display text-foreground">
                Quick Diagnostic Check
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Complete 6 original Digital SAT questions across R&amp;W and Math to reveal which domains need immediate focus.
              </p>
            </div>
            <Button onClick={() => setTab("diagnostic")} className="w-full rounded-xl justify-between">
              Take 6-Question Diagnostic <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* TAB: DIAGNOSTIC */}
      {tab === "diagnostic" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {DIAGNOSTIC_QUESTIONS.map((q, idx) => {
              const chosen = answers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-primary">
                      Q{idx + 1} · {q.section}
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      {q.domain}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-foreground leading-relaxed">
                    {q.prompt}
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = chosen === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            !submitted &&
                            setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={cn(
                            "rounded-xl border px-3.5 py-2.5 text-left text-xs transition",
                            submitted
                              ? isCorrect
                                ? "border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-semibold"
                                : isSelected
                                  ? "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                  : "border-border/60 text-muted-foreground"
                              : isSelected
                                ? "border-primary bg-primary/[0.08] font-semibold text-primary"
                                : "border-border/80 hover:border-primary/40",
                          )}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <p className="rounded-xl bg-muted/60 p-3 text-xs text-foreground/85">
                      <strong>Explanation:</strong> {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}

            <div className="flex flex-wrap gap-2">
              {!submitted ? (
                <Button
                  onClick={() => setSubmitted(true)}
                  disabled={Object.keys(answers).length < DIAGNOSTIC_QUESTIONS.length}
                  className="rounded-xl"
                >
                  Submit Diagnostic ({Object.keys(answers).length}/{DIAGNOSTIC_QUESTIONS.length} answered)
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => {
                    setAnswers({});
                    setSubmitted(false);
                  }}
                  className="rounded-xl"
                >
                  Retake Diagnostic
                </Button>
              )}
            </div>
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold font-display text-foreground">
                  Domain Breakdown
                </h3>
                <Badge variant="outline" className="text-[10px]">
                  Unofficial
                </Badge>
              </div>
              {submitted ? (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-muted/60 p-3 text-center">
                      <div className="text-lg font-extrabold tabular-nums text-foreground">
                        {stats.rwCorrect}/{stats.rwTotal}
                      </div>
                      <div className="text-muted-foreground">Reading &amp; Writing</div>
                    </div>
                    <div className="rounded-xl bg-muted/60 p-3 text-center">
                      <div className="text-lg font-extrabold tabular-nums text-foreground">
                        {stats.mathCorrect}/{stats.mathTotal}
                      </div>
                      <div className="text-muted-foreground">Math</div>
                    </div>
                  </div>
                  <div className="space-y-2.5 pt-1">
                    {stats.domains.map((d) => (
                      <div key={d.domain} className="space-y-1">
                        <div className="flex justify-between">
                          <span className="font-medium text-foreground">{d.domain}</span>
                          <span className="font-bold tabular-nums text-primary">{d.pct}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all",
                              d.pct === 100
                                ? "bg-emerald-500"
                                : d.pct > 0
                                  ? "bg-amber-500"
                                  : "bg-rose-500",
                            )}
                            style={{ width: `${d.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button asChild size="sm" className="w-full rounded-xl gap-1.5 mt-2">
                    <Link
                      href={`/assistant?prompt=${encodeURIComponent(
                        `Build me a 2-week Digital SAT revision plan focusing on the weakest domains from my diagnostic: ${stats.domains
                          .filter((d) => d.pct < 100)
                          .map((d) => d.domain)
                          .join(", ") || "general pacing and hard Module 2 questions"}.`,
                      )}`}
                    >
                      <Bot className="h-3.5 w-3.5" /> Generate AI Study Plan
                    </Link>
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Answer all 6 questions and submit to view your Reading &amp; Writing vs Math topic strength bars.
                </p>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* TAB: STUDIOS */}
      {tab === "studios" && (
        <div className="grid gap-4 md:grid-cols-2">
          {[
            {
              title: "Digital SAT Math Studio",
              desc: "Step-by-step algebra, discriminant, nonlinear systems, percentages, and Desmos graphing shortcuts.",
              solverPrompt: "Solve a hard Digital SAT Module 2 quadratic system problem with step-by-step explanation",
              tutorPrompt: "Coach me on Digital SAT Math Module 2 time management and Desmos graphing techniques with 2 worked examples.",
            },
            {
              title: "Reading & Writing Studio",
              desc: "Master Standard English Conventions, punctuation boundaries, rhetorical synthesis, and evidence inference.",
              solverPrompt: "Explain Digital SAT semicolon vs comma vs em-dash boundary rules with examples",
              tutorPrompt: "Give me 3 original Digital SAT Reading & Writing Words in Context practice items with full elimination explanations.",
            },
          ].map((s) => (
            <div
              key={s.title}
              className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm space-y-4"
            >
              <h2 className="text-lg font-bold font-display text-foreground">
                {s.title}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {s.desc}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" className="rounded-xl gap-1.5">
                  <Link href={`/assistant?prompt=${encodeURIComponent(s.tutorPrompt)}`}>
                    <Bot className="h-3.5 w-3.5" /> Launch in AI Tutor
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5">
                  <Link href={`/question-solver?q=${encodeURIComponent(s.solverPrompt)}`}>
                    Open Question Solver
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: COURSES & PLANS */}
      {tab === "courses" && (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-5 py-4">
              <div>
                <h2 className="text-base font-bold font-display text-foreground">
                  Free vs Premium SAT Access
                </h2>
                <p className="text-xs text-muted-foreground">
                  Core diagnostic drills and strategy notes stay open to all students.
                </p>
              </div>
              <Button asChild size="sm" className="rounded-xl gap-1.5">
                <Link href="/premium">
                  <Crown className="h-3.5 w-3.5" /> View Plans
                </Link>
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-muted/60 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3">Feature</th>
                    <th className="px-5 py-3">Free</th>
                    <th className="px-5 py-3">Premium</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {[
                    ["6-Question Diagnostic & Domain Breakdown", "Included", "Included"],
                    ["Digital SAT Structure & Strategy Guides", "Included", "Included"],
                    ["AI Tutor Practice Generators", "Daily limit", "Expanded access"],
                    ["Step-by-Step Question Solver", "Standard", "Priority access"],
                    ["Teacher-Led Live SAT Cohorts", "Direct inquiry", "Priority enrolment info"],
                  ].map(([feat, free, prem]) => (
                    <tr key={feat}>
                      <td className="px-5 py-3 font-medium text-foreground">{feat}</td>
                      <td className="px-5 py-3 text-muted-foreground">{free}</td>
                      <td className="px-5 py-3 font-semibold text-primary">{prem}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold font-display text-foreground">
              Teacher-Led SAT Courses ({satTeachers.length})
            </h2>
            {satTeachers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center space-y-2">
                <Users className="mx-auto h-9 w-9 text-muted-foreground/40" />
                <p className="text-sm font-semibold text-foreground">
                  No verified SAT teacher listings are published right now
                </p>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  We never display placeholder or invented instructors. Real SAT courses published by the platform administrator appear here automatically with direct WhatsApp and call contact links.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {satTeachers.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Badge variant="secondary" className="mb-1.5 text-[10px]">
                          {t.deliveryMode} · {t.level}
                        </Badge>
                        <h3 className="text-base font-bold font-display text-foreground">
                          {t.title}
                        </h3>
                        <p className="text-xs font-medium text-primary">
                          {t.teacherName} · {t.qualifications}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-extrabold text-foreground">
                          {t.currency} {t.enrolmentFee}
                        </div>
                        <div className="text-[10.5px] text-muted-foreground">{t.duration}</div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {t.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-border/60">
                      {t.whatsappNumber && (
                        <a
                          href={`https://wa.me/${t.whatsappNumber.replace(/[^\d]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                        </a>
                      )}
                      {t.callNumber && (
                        <a
                          href={`tel:${t.callNumber}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-foreground hover:bg-muted"
                        >
                          <Phone className="h-3.5 w-3.5" /> Call
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
