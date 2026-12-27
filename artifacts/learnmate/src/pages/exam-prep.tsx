import { useListExamTypes, getListExamTypesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  GraduationCap,
  BookOpen,
  Target,
  ChevronRight,
  ShieldCheck,
  Crown,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ImportantQuestionsSection } from "@/components/premium/important-questions";
import { usePremium } from "@/hooks/use-premium";

const SUPPORTED_EXAM_IDS = new Set([
  "gcse",
  "igcse",
  "a-level",
  "ial",
  "ib",
  "icse",
  "ssc",
  "hsc",
  "ielts",
  "sat",
]);

const FALLBACK_SUPPORTED_EXAMS = [
  { id: "gcse", name: "GCSE", category: "UK & International School", description: "General Certificate of Secondary Education (AQA, Pearson Edexcel, OCR)." },
  { id: "igcse", name: "IGCSE", category: "UK & International School", description: "Cambridge International (CAIE) and Pearson Edexcel International GCSE." },
  { id: "a-level", name: "A-Level", category: "UK & International School", description: "GCE Advanced Level qualifications for AQA, Edexcel, and Cambridge." },
  { id: "ial", name: "International A-Level (IAL)", category: "UK & International School", description: "Modular Cambridge International AS/A-Level and Pearson Edexcel IAL." },
  { id: "ib", name: "IB Diploma", category: "International", description: "International Baccalaureate Diploma Programme core subjects and exam preparation." },
  { id: "icse", name: "ICSE", category: "National Boards", description: "Indian Certificate of Secondary Education (CISCE) English-medium preparation." },
  { id: "ssc", name: "SSC (English Version)", category: "National Boards", description: "NCTB Secondary School Certificate structured CQ and MCQ revision." },
  { id: "hsc", name: "HSC (English Version)", category: "National Boards", description: "NCTB Higher Secondary Certificate structured CQ and MCQ revision." },
  { id: "ielts", name: "IELTS", category: "Global Admissions", description: "International English Language Testing System — Speaking, Writing, Reading & Listening." },
  { id: "sat", name: "Digital SAT", category: "Global Admissions", description: "Digital SAT Reading & Writing and Math adaptive module preparation." },
];

export default function ExamPrepPage() {
  const [, setLocation] = useLocation();
  const { isOwner, isPremium } = usePremium();
  const { data: rawExams, isLoading } = useListExamTypes({
    query: { queryKey: getListExamTypesQueryKey() },
  });

  const filteredExams = (rawExams && rawExams.length > 0 ? rawExams : FALLBACK_SUPPORTED_EXAMS).filter(
    (exam) => SUPPORTED_EXAM_IDS.has(exam.id.toLowerCase()),
  );
  const exams = filteredExams.length > 0 ? filteredExams : FALLBACK_SUPPORTED_EXAMS;

  const handleStartPrep = (exam: { id: string; name: string }) => {
    const id = exam.id.toLowerCase();
    if (id === "ielts") {
      setLocation("/ielts-hub");
      return;
    }
    if (id === "sat") {
      setLocation("/sat-hub");
      return;
    }
    setLocation(`/quizzes?subject=${encodeURIComponent(exam.name)}`);
  };

  const groupedExams = exams.reduce((acc, exam) => {
    if (!acc[exam.category]) {
      acc[exam.category] = [];
    }
    acc[exam.category].push(exam);
    return acc;
  }, {} as Record<string, typeof exams>);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-10 max-w-6xl mx-auto pb-12"
    >
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-[#131b3a] p-8 sm:p-11 text-white shadow-lg">
        <div className="absolute top-0 right-0 opacity-10 transform translate-x-1/4 -translate-y-1/4 pointer-events-none">
          <GraduationCap className="w-80 h-80" />
        </div>
        <div className="relative z-10 max-w-2xl">
          <Badge className="bg-white/15 hover:bg-white/25 text-white border-none mb-4">
            Supported Exams Only · TheStandardStudy
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-display tracking-tight mb-3">
            Ace your next big exam
          </h1>
          <p className="text-base sm:text-lg text-indigo-100/90 mb-7 max-w-xl leading-relaxed">
            Focused preparation for GCSE, IGCSE, A-Level, IAL, IB, ICSE, SSC, HSC, IELTS, and Digital SAT — with zero clutter or unrelated exams.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              className="bg-white text-slate-900 hover:bg-white/90 rounded-xl px-7 font-bold"
              onClick={() => setLocation("/question-solver")}
            >
              Open Paper-Sheet Solver
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-white/10 text-white border-white/25 hover:bg-white/20 rounded-xl px-7"
              onClick={() => setLocation("/planner")}
            >
              Build a Study Plan
            </Button>
          </div>
        </div>
      </div>

      {/* Owner / Admin full access banner */}
      {isOwner ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-5 py-3.5 text-sm">
          <div className="flex items-center gap-2.5 text-emerald-900 dark:text-emerald-200 font-semibold">
            <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>
              Admin &amp; Owner Access Active — Important Questions and every Premium exam tool are fully unlocked.
            </span>
          </div>
          <Button asChild size="sm" variant="outline" className="rounded-xl border-emerald-600/30">
            <Link href="/admin">Open Admin Panel</Link>
          </Button>
        </div>
      ) : isPremium ? (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-5 py-3 text-sm font-semibold text-amber-900 dark:text-amber-200">
          <Crown className="h-4 w-4 text-amber-600 shrink-0" />
          <span>Premium active — Important Questions and all exam tools are unlocked.</span>
        </div>
      ) : null}

      {/* AI Important Questions (Premium / Owner) */}
      <ImportantQuestionsSection />

      {isLoading ? (
        <div className="space-y-8">
          <Skeleton className="h-8 w-48" />
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-44 rounded-2xl" />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-10">
          {Object.entries(groupedExams).map(([category, categoryExams]) => (
            <div key={category} className="space-y-5">
              <h2 className="text-xl font-bold font-display flex items-center gap-2 border-b border-border/60 pb-2">
                {category === "Global Admissions" ? (
                  <Target className="h-5 w-5 text-primary" />
                ) : (
                  <BookOpen className="h-5 w-5 text-emerald-600" />
                )}
                {category}
              </h2>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {categoryExams.map((exam) => (
                  <Card
                    key={exam.id}
                    className="hover:-translate-y-0.5 hover:shadow-md transition-all group border-border/70 overflow-hidden flex flex-col rounded-2xl"
                  >
                    <CardHeader className="bg-muted/40 pb-3">
                      <div className="flex justify-between items-start mb-1.5">
                        <Badge variant="outline" className="bg-background text-[11px]">
                          {exam.category}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl tracking-tight font-display">
                        {exam.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 flex-1">
                      <CardDescription className="text-sm leading-relaxed">
                        {exam.description}
                      </CardDescription>
                    </CardContent>
                    <div className="p-4 pt-0 mt-auto flex gap-2">
                      <Button
                        className="w-full justify-between rounded-xl group-hover:bg-primary group-hover:text-primary-foreground"
                        variant="secondary"
                        onClick={() => handleStartPrep(exam)}
                      >
                        Start Prep <ChevronRight className="h-4 w-4 opacity-60 group-hover:opacity-100 transition-all" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

