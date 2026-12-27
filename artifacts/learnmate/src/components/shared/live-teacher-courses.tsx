import { CheckCircle2, Crown, MessageCircle, Phone, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  buildCourseWhatsAppLink,
  COURSE_WHATSAPP_DISPLAY,
  formatBdt,
} from "@/lib/pricing";

export interface LiveTeacherCourseOption {
  id: string;
  exam: "IELTS" | "SAT" | "BOTH";
  badge: string;
  title: string;
  priceBdt: number;
  priceSuffix: string;
  highlight?: boolean;
  summary: string;
  includes: string[];
  whatsappMessage: string;
}

export const LIVE_TEACHER_COURSES: LiveTeacherCourseOption[] = [
  {
    id: "foundation-batch-bd",
    exam: "BOTH",
    badge: "Small Group · Bangladesh",
    title: "Guided Live Study Batch (Starter)",
    priceBdt: 2000,
    priceSuffix: "– ৳2,300 / month",
    summary:
      "Affordable live classes with a real teacher for regular weekly guidance, homework checks, and exam planning.",
    includes: [
      "Live weekly classes in small batches",
      "Clear chapter-by-chapter homework checklist",
      "Direct Q&A with a real teacher on WhatsApp",
      "Pairs with TheStandardStudy AI Tutor & Roadmaps",
    ],
    whatsappMessage:
      "Hello TheStandardStudy, I want to join the Guided Live Study Batch (৳2,000–৳2,300/month). Please share batch timings.",
  },
  {
    id: "sat-complete-live",
    exam: "SAT",
    badge: "Real Teacher · Complete Course",
    title: "Digital SAT Complete Live Course",
    priceBdt: 6000,
    priceSuffix: "full course",
    highlight: true,
    summary:
      "Structured Reading & Writing + Math live program covering Desmos shortcuts, hard Module 2 drills, and timed pacing.",
    includes: [
      "All 4 Reading & Writing domains + 4 Math domains",
      "Desmos graphing shortcuts & trap elimination",
      "Timed module review with a real SAT teacher",
      "Includes structured 8-week study roadmap",
    ],
    whatsappMessage:
      "Hello TheStandardStudy, I want to enroll in the Digital SAT Complete Live Course (৳6,000). Please send class schedule & payment details.",
  },
  {
    id: "ielts-standard-live",
    exam: "IELTS",
    badge: "Real Teacher · Standard Batch",
    title: "IELTS Complete Live Course",
    priceBdt: 6000,
    priceSuffix: "full course",
    summary:
      "Complete live preparation across Listening, Reading, Writing Task 1 & 2, and Speaking Parts 1–3 with examiner-style rubrics.",
    includes: [
      "All 4 IELTS modules taught step by step",
      "Task 1 & Task 2 essay structure workshops",
      "Speaking Part 1, 2 & 3 live fluency drills",
      "Includes full mock test practice guidance",
    ],
    whatsappMessage:
      "Hello TheStandardStudy, I want to enroll in the IELTS Complete Live Course (৳6,000). Please share batch schedule & enrollment details.",
  },
  {
    id: "ielts-intensive-live",
    exam: "IELTS",
    badge: "Best for Band 7.0+ · Intensive",
    title: "IELTS Intensive Live + 1-to-1 Speaking",
    priceBdt: 7000,
    priceSuffix: "full course",
    highlight: true,
    summary:
      "Our highest-touch live IELTS program with extra 1-to-1 speaking mock interviews, marked essays, and personal feedback.",
    includes: [
      "Everything in the Complete IELTS Live Course",
      "Personal 1-to-1 Speaking mock interviews & feedback",
      "Line-by-line Writing Task 1 & Task 2 corrections",
      "Priority WhatsApp teacher support (01711388418)",
    ],
    whatsappMessage:
      "Hello TheStandardStudy, I want to enroll in the IELTS Intensive Live + 1-to-1 Speaking Course (৳7,000). Please share details.",
  },
];

export function LiveTeacherCoursesSection({
  filter = "ALL",
  heading = "Study With a Real Live Teacher",
  subtitle = `Want human coaching alongside your AI Tutor & Roadmap? Message our enrollment desk directly on WhatsApp (${COURSE_WHATSAPP_DISPLAY}).`,
}: {
  filter?: "ALL" | "IELTS" | "SAT";
  heading?: string;
  subtitle?: string;
}) {
  const courses = LIVE_TEACHER_COURSES.filter(
    (c) => filter === "ALL" || c.exam === filter || c.exam === "BOTH",
  );

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#c2923e]/15 px-2.5 py-1 text-[11px] font-bold text-[#9a6f20] dark:text-[#f0c975] mb-1.5">
            <Users className="h-3.5 w-3.5" /> Live Teacher Coaching
          </div>
          <h2 className="text-xl font-extrabold font-display text-foreground">{heading}</h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 max-w-2xl">{subtitle}</p>
        </div>
        <a
          href={`tel:+880${COURSE_WHATSAPP_DISPLAY}`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition"
        >
          <Phone className="h-3.5 w-3.5 text-primary" />
          Call / WhatsApp: {COURSE_WHATSAPP_DISPLAY}
        </a>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <div
            key={course.id}
            className={
              course.highlight
                ? "flex flex-col rounded-2xl border-2 border-[#c2923e]/60 bg-gradient-to-b from-[#faf5e8]/60 to-card dark:from-[#c2923e]/10 p-5 shadow-md"
                : "flex flex-col rounded-2xl border border-border bg-background/60 p-5 shadow-sm"
            }
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <Badge
                variant={course.highlight ? "default" : "secondary"}
                className={course.highlight ? "bg-[#1a3357] text-[#f3d89c] text-[10px]" : "text-[10px]"}
              >
                {course.highlight && <Crown className="mr-1 h-3 w-3" />}
                {course.badge}
              </Badge>
            </div>

            <h3 className="text-base font-bold font-display text-foreground leading-snug">
              {course.title}
            </h3>

            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold font-display text-primary tabular-nums">
                {formatBdt(course.priceBdt)}
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {course.priceSuffix}
              </span>
            </div>

            <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
              {course.summary}
            </p>

            <ul className="mt-4 space-y-1.5 text-xs text-foreground/90 flex-1">
              {course.includes.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <a
              href={buildCourseWhatsAppLink(course.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Book on WhatsApp ({COURSE_WHATSAPP_DISPLAY})
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
