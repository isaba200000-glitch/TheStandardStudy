import { useMemo, useState } from "react";
import { Link, useSearch } from "wouter";
import {
  Phone,
  MessageCircle,
  Search,
  ShieldCheck,
  Clock,
  Calendar,
  MapPin,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Cpu,
  Bot,
  GraduationCap,
  AlertCircle,
  Brain,
  Zap,
  Lock,
  FileText,
  X,
  BookMarked,
  Download,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  useLearnovaStore,
  updateLearnovaStore,
  buildWhatsAppUrl,
  buildCallUrl,
  formatFee,
  isOwnerAccount,
  OWNER_CALL_LINK,
  OWNER_NAME,
  OWNER_WA_LINK,
  OWNER_WHATSAPP_DISPLAY,
  type PaidTechCourse,
  type TeacherCourseListing,
} from "@/lib/learnova-store";
import { cn } from "@/lib/utils";
import { useAppAuth } from "@/lib/auth-context";
import { LiveTeacherCoursesSection } from "@/components/shared/live-teacher-courses";
import { TechQuizStudio } from "@/components/courses/tech-quiz-studio";

type CourseTab = "ALL" | "IELTS" | "SAT" | "TECH";

const ROBO_TRACKS = [
  {
    id: "robotics",
    icon: Bot,
    title: "Robotics (Beginner → Pro)",
    levels: ["Beginner: Motors & Chassis", "Intermediate: Ultrasonic & Line-Following", "Pro: Autonomous ROS & Competition Bots"],
    summary: "Hands-on mechanical assembly, sensors, actuators, PID motion control, and international robotics competition prep.",
  },
  {
    id: "electronics",
    icon: Zap,
    title: "Electronics (Beginner → Pro)",
    levels: ["Beginner: LEDs, Ohm's Law & Breadboards", "Intermediate: Arduino, Transistors & Relays", "Pro: ESP32 IoT, PCB Design & Power Systems"],
    summary: "Master circuits from basic voltage dividers to custom sensor boards, microcontrollers, and soldering.",
  },
  {
    id: "python",
    icon: Brain,
    title: "Python Programming (Beginner → Pro)",
    levels: ["Beginner: Variables, Loops & Functions", "Intermediate: Lists, Files & Mini-Games", "Pro: Automation, Problem Solving & Projects"],
    summary: "Learn Python step by step from zero coding experience with clear analogies, mini-projects, and practical debugging.",
  },
  {
    id: "cpp",
    icon: Cpu,
    title: "C++ Programming (Beginner → Pro)",
    levels: ["Beginner: cout/cin, Types & Conditions", "Intermediate: Arrays, Functions & Strings", "Pro: Vectors, Algorithms & Arduino Robotics"],
    summary: "Build rock-solid programming logic for robotics microcontrollers, computer science exams, and coding competitions.",
  },
];

function parseInitialTab(search: string): CourseTab {
  const params = new URLSearchParams(search);
  const t = (params.get("type") || "").toUpperCase();
  if (t === "IELTS" || t === "SAT" || t === "TECH") return t;
  return "ALL";
}

function TeacherListingCard({ listing }: { listing: TeacherCourseListing }) {
  const waUrl = buildWhatsAppUrl(listing.whatsappNumber, listing.title, listing.teacherName);
  const callUrl = buildCallUrl(listing.callNumber);
  const initials = listing.teacherName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#13294b] to-[#1f4478] text-sm font-bold text-[#f0cf86] shadow-sm">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-foreground truncate">{listing.teacherName}</h3>
              <Badge
                variant="secondary"
                className={cn(
                  "rounded-lg text-[11px] font-semibold",
                  listing.courseType === "IELTS"
                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    : "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
                )}
              >
                {listing.courseType}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">{listing.qualifications}</p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-base font-extrabold tracking-tight text-foreground tabular-nums">
            {formatFee(listing.enrolmentFee, listing.currency)}
          </div>
          {listing.enrolmentFee > 0 && (
            <div className="text-[11px] font-medium text-muted-foreground">{listing.currency} fee</div>
          )}
        </div>
      </div>

      <div className="mt-4">
        <h4 className="text-base font-semibold text-foreground">{listing.title}</h4>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{listing.description}</p>
        <p className="mt-2 text-xs leading-relaxed text-foreground/80">{listing.bio}</p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 rounded-xl bg-muted/60 p-3 text-xs sm:grid-cols-2">
        <div className="flex items-center gap-2 text-foreground/90">
          <GraduationCap className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="truncate">{listing.level}</span>
        </div>
        <div className="flex items-center gap-2 text-foreground/90">
          <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="truncate">{listing.deliveryMode}</span>
        </div>
        <div className="flex items-center gap-2 text-foreground/90">
          <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="truncate">{listing.schedule}</span>
        </div>
        <div className="flex items-center gap-2 text-foreground/90">
          <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="truncate">{listing.duration}</span>
        </div>
      </div>

      {listing.feeNotes && (
        <p className="mt-3 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground/80">Fee notes:</span> {listing.feeNotes}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
          <ShieldCheck className="h-3.5 w-3.5" />
          Verified {listing.lastVerified}
        </span>
        {listing.whatsappNumber && (
          <span className="font-mono text-muted-foreground/80">{listing.whatsappNumber}</span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 pt-2 border-t border-border/70">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-sm font-semibold text-white transition hover:bg-emerald-700 whitespace-nowrap"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          WhatsApp
        </a>
        <a
          href={callUrl}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 text-sm font-semibold text-foreground transition hover:bg-muted whitespace-nowrap"
        >
          <Phone className="h-4 w-4 shrink-0 text-primary" />
          Call
        </a>
      </div>
    </article>
  );
}

export default function CoursesPage() {
  const { toast } = useToast();
  const search = useSearch();
  const { teacherListings, techCourses, purchasedCourseIds, profile } = useLearnovaStore();
  const [activeTab, setActiveTab] = useState<CourseTab>(() => parseInitialTab(search));
  const [query, setQuery] = useState("");
  const [previewTech, setPreviewTech] = useState<PaidTechCourse | null>(null);
  const [buyModalCourse, setBuyModalCourse] = useState<PaidTechCourse | null>(null);
  const [readingPdfCourse, setReadingPdfCourse] = useState<PaidTechCourse | null>(null);
  const [buyerRef, setBuyerRef] = useState("");
  const { user } = useAppAuth();
  const isOwner = isOwnerAccount(user?.email) || isOwnerAccount(profile?.email);

  const triggerPdfDownload = (course: PaidTechCourse) => {
    const a = document.createElement("a");
    a.href = course.pdfUrl;
    a.download = course.pdfUrl.split("/").pop() || `${course.id}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const isCourseUnlocked = (courseId: string) =>
    isOwner || purchasedCourseIds.includes(courseId);

  const handleConfirmPurchase = (course: PaidTechCourse) => {
    updateLearnovaStore((prev) => ({
      ...prev,
      purchasedCourseIds: prev.purchasedCourseIds.includes(course.id)
        ? prev.purchasedCourseIds
        : [...prev.purchasedCourseIds, course.id],
      notifications: [
        {
          id: `n-tech-${Date.now()}`,
          title: `PDF Unlocked: ${course.title}`,
          body: `Your ${course.pages}-page beginner handbook is ready to read and download anytime.`,
          time: "Just now",
          read: false,
          href: "/courses?type=TECH",
        },
        ...prev.notifications,
      ],
    }));
    setBuyModalCourse(null);
    setBuyerRef("");
    triggerPdfDownload(course);
    setReadingPdfCourse(course);
    toast({
      title: "Course unlocked — PDF downloading automatically!",
      description: `${course.title} (${course.pages} pages) is now saved in your Technology Library.`,
    });
  };

  const publishedListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return teacherListings.filter((item) => {
      if (item.status !== "Published") return false;
      if (activeTab === "IELTS" && item.courseType !== "IELTS") return false;
      if (activeTab === "SAT" && item.courseType !== "SAT") return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.teacherName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.level.toLowerCase().includes(q) ||
        item.courseType.toLowerCase().includes(q)
      );
    });
  }, [teacherListings, activeTab, query]);

  const counts = useMemo(() => {
    const pub = teacherListings.filter((l) => l.status === "Published");
    return {
      all: pub.length,
      ielts: pub.filter((l) => l.courseType === "IELTS").length,
      sat: pub.filter((l) => l.courseType === "SAT").length,
    };
  }, [teacherListings]);

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            <GraduationCap className="h-3.5 w-3.5" />
            SAT, IELTS & Robo Kids Academy
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl font-display">
            Verified Courses & Beginner-to-Pro Tracks
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Direct verified contact only — zero fake teacher phone numbers. Enquire via WhatsApp or call{" "}
            <strong className="font-mono text-foreground">{OWNER_WHATSAPP_DISPLAY}</strong>.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center shrink-0">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search course or track..."
              className="h-10 rounded-xl pl-9"
            />
          </div>
          <Link href="/ielts?tab=speaking">
            <Button variant="outline" className="h-10 rounded-xl whitespace-nowrap w-full sm:w-auto">
              IELTS Speaking Studio
            </Button>
          </Link>
        </div>
      </div>

      {/* Required direct-enrolment disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p className="leading-relaxed">
          <strong className="font-semibold">Direct Enquiry:</strong> Confirm schedule, availability, payment method, and teacher batch directly via WhatsApp or phone. All listings are managed solely by the TheStandardStudy owner.
        </p>
      </div>

      {/* Dedicated Course Sectors: IELTS vs SAT vs Tech */}
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/ielts"
          className="group relative overflow-hidden rounded-3xl bg-[#10233d] p-6 text-white shadow-sm min-h-[168px] flex flex-col justify-end"
        >
          <img
            src="/banners/ielts-hero.jpg"
            alt="IELTS Courses and Mock Tests"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#10233d]/92 via-[#13294b]/78 to-[#10233d]/45" />
          <div className="relative z-10 space-y-1">
            <div className="text-xs font-medium text-[#f0cf86]">Separate Course Hub · Live Teachers &amp; AI</div>
            <h2 className="text-xl font-extrabold font-display">IELTS Courses &amp; Full Mocks</h2>
            <p className="text-xs text-slate-100/85">Speaking, Writing, Reading, Listening, 8-week roadmap &amp; real teachers (from ৳2,000/mo).</p>
            <span className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-[#f0cf86]">
              Open IELTS Courses <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>

        <Link
          href="/sat"
          className="group relative overflow-hidden rounded-3xl bg-[#10233d] p-6 text-white shadow-sm min-h-[168px] flex flex-col justify-end"
        >
          <img
            src="/banners/sat-hero.jpg"
            alt="Digital SAT Courses and Practice"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#10233d]/92 via-[#13294b]/78 to-[#10233d]/45" />
          <div className="relative z-10 space-y-1">
            <div className="text-xs font-medium text-[#f0cf86]">Separate Course Hub · Live Teachers &amp; AI</div>
            <h2 className="text-xl font-extrabold font-display">Digital SAT Courses &amp; Studio</h2>
            <p className="text-xs text-slate-100/85">All 8 R&amp;W + Math domains, diagnostic, Desmos drills &amp; real teachers (from ৳2,000/mo).</p>
            <span className="inline-flex items-center gap-1 pt-1 text-xs font-bold text-[#f0cf86]">
              Open SAT Courses <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
      </div>

      {/* Segmented tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "ALL", label: `All Courses (${counts.all})` },
            { id: "IELTS", label: `IELTS (${counts.ielts})` },
            { id: "SAT", label: `SAT (${counts.sat})` },
            { id: "TECH", label: `Paid Tech PDF & Writing Courses (${techCourses.length})` },
          ] as { id: CourseTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "rounded-xl px-4 py-2 text-sm font-semibold transition whitespace-nowrap",
              activeTab === tab.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Teacher Listings Grid */}
      {activeTab !== "TECH" && (
        <section className="space-y-6">
          <LiveTeacherCoursesSection
            filter={activeTab === "IELTS" ? "IELTS" : activeTab === "SAT" ? "SAT" : "ALL"}
            heading="Study With a Real Live Teacher — IELTS & Digital SAT"
            subtitle="Structured live teacher programs in Bangladesh: Guided Batch (৳2,000–৳2,300/mo), Complete SAT (৳6,000), Complete IELTS (৳6,000), and Intensive IELTS + 1-to-1 Speaking (৳7,000). Book on WhatsApp 01711388418."
          />

          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground font-display">
              {activeTab === "ALL" ? "Additional Published SAT & IELTS Listings" : `${activeTab} Additional Listings`}
            </h2>
            <span className="text-xs text-muted-foreground tabular-nums">
              {publishedListings.length} active {publishedListings.length === 1 ? "listing" : "listings"}
            </span>
          </div>

          {publishedListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
              <p className="text-sm font-semibold text-foreground">No matching published listings</p>
              <Button variant="outline" size="sm" className="mt-4 rounded-xl" onClick={() => setQuery("")}>
                Clear search
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {publishedListings.map((listing) => (
                <TeacherListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Robo Kids Academy — 4 Flagship Beginner → Pro Tracks */}
      {(activeTab === "ALL" || activeTab === "TECH") && (
        <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="relative h-56 sm:h-64 bg-[#152822]">
            <img
              src="/images/robo-kids-banner.jpg"
              alt="Robo Kids Academy — Robotics, Electronics, Python & C++"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#11142d] via-[#11142d]/55 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400/20 px-2.5 py-1 text-xs font-semibold text-cyan-200 backdrop-blur-sm">
                  <Bot className="h-3.5 w-3.5" />
                  Official Robotics &amp; Coding Academy
                </div>
                <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white font-display">
                  Robo Kids Academy — Beginner to Pro
                </h2>
                <p className="text-xs sm:text-sm text-indigo-100/90">
                  Robotics · Electronics · Python · C++
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <a
                  href={`${OWNER_WA_LINK}?text=${encodeURIComponent("Hello TheStandardStudy, I would like to enrol in Robo Kids Academy (Robotics / Electronics / Python / C++).")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp {OWNER_WHATSAPP_DISPLAY}
                </a>
                <a
                  href={OWNER_CALL_LINK}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/25 whitespace-nowrap"
                >
                  <Phone className="h-4 w-4" />
                  Call
                </a>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {ROBO_TRACKS.map((track) => {
                const Icon = track.icon;
                return (
                  <div
                    key={track.id}
                    className="rounded-2xl border border-border bg-muted/40 p-5 space-y-3 hover:border-primary/40 transition"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-base font-bold text-foreground">{track.title}</h3>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{track.summary}</p>
                    <ul className="space-y-1.5 text-xs text-foreground/85">
                      {track.levels.map((lv) => (
                        <li key={lv} className="flex items-center gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          <span>{lv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/study-materials?tab=flashcards">
                <Button className="rounded-xl gap-2">
                  <Sparkles className="h-4 w-4" />
                  Practise Robo Kids Flashcards
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#tech-quiz-studio">
                <Button variant="secondary" className="rounded-xl gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  Take Tech Course Quizzes (40 Qs)
                </Button>
              </a>
              <Link href="/about">
                <Button variant="outline" className="rounded-xl">
                  About TheStandardStudy
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Paid Technology PDF & Written Courses (NOT Free) */}
      {(activeTab === "ALL" || activeTab === "TECH") && techCourses.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <Lock className="h-3.5 w-3.5" />
                Paid Self-Paced Technology Library · NOT Free
              </div>
              <h2 className="mt-1 text-xl font-extrabold font-display text-foreground">
                Written Courses &amp; PDF Engineering Handbooks
              </h2>
              <p className="text-xs text-muted-foreground">
                Easy, beginner-friendly 32–36 page PDF handbooks delivered automatically inside your account right after purchase. Ready to go Pro? Advance with live mentorship at{" "}
                <strong className="text-foreground">Robo Kids Academy ({OWNER_WHATSAPP_DISPLAY})</strong>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {techCourses.map((course) => {
              const unlocked = isCourseUnlocked(course.id);
              return (
                <article
                  key={course.id}
                  className={cn(
                    "flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-sm transition hover:shadow-md",
                    unlocked
                      ? "border-emerald-500/50 hover:border-emerald-500"
                      : "border-border hover:border-amber-500/40",
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          className={cn(
                            "rounded-lg border-0 text-[11px] font-bold",
                            unlocked
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                          )}
                        >
                          {unlocked ? "Unlocked · Ready" : `Paid · ${course.format}`}
                        </Badge>
                        <Badge variant="secondary" className="rounded-lg text-[11px]">
                          {course.track} · {course.level}
                        </Badge>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-lg font-extrabold font-display text-foreground tabular-nums">
                          ৳{course.priceBdt.toLocaleString()}
                        </div>
                        <div className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                          ${course.priceUsd} USD · {course.pages} pages
                        </div>
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-foreground font-display leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">{course.summary}</p>

                    <div className="rounded-xl bg-muted/50 p-3 space-y-1.5">
                      <div className="text-[11px] font-bold text-foreground uppercase tracking-wider">
                        Included Chapters ({course.chapters.length})
                      </div>
                      <ul className="space-y-1 text-xs text-foreground/85">
                        {course.chapters.slice(0, 3).map((ch) => (
                          <li key={ch} className="flex items-start gap-1.5">
                            <BookMarked className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                            <span>{ch}</span>
                          </li>
                        ))}
                        {course.chapters.length > 3 && (
                          <li className="text-[11px] font-medium text-muted-foreground pl-5">
                            + {course.chapters.length - 3} more beginner chapters &amp; quizzes inside PDF
                          </li>
                        )}
                      </ul>
                    </div>

                    {course.highlights && course.highlights.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {course.highlights.map((h) => (
                          <span
                            key={h}
                            className="inline-flex items-center gap-1 rounded-md bg-primary/[0.07] px-2 py-0.5 text-[11px] font-medium text-primary"
                          >
                            <CheckCircle2 className="h-3 w-3" /> {h}
                          </span>
                        ))}
                      </div>
                    )}

                    <a
                      href={`${OWNER_WA_LINK}?text=${encodeURIComponent(
                        `Hello ${OWNER_NAME}, I want to continue advanced ${course.track} learning at Robo Kids Academy.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-xl border border-teal-500/25 bg-teal-500/[0.06] px-3 py-2 text-[11.5px] font-semibold text-teal-800 dark:text-teal-300 hover:bg-teal-500/10"
                    >
                      <span>Want Advanced Learning? Join Robo Kids Academy</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
                    {unlocked ? (
                      <>
                        <Button
                          size="sm"
                          onClick={() => setReadingPdfCourse(course)}
                          className="rounded-xl flex-1 gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Read PDF ({course.pages}p)
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => triggerPdfDownload(course)}
                          className="rounded-xl gap-1.5"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setPreviewTech(course)}
                          className="rounded-xl gap-1.5"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          Read Sample
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => setBuyModalCourse(course)}
                          className="rounded-xl flex-1 gap-1.5 bg-amber-600 text-white hover:bg-amber-700 text-xs font-bold"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          Buy &amp; Get PDF (৳{course.priceBdt.toLocaleString()})
                        </Button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Interactive Tech Course Quizzes (Robotics, Electronics, Python, C++) */}
      {(activeTab === "ALL" || activeTab === "TECH") && <TechQuizStudio />}

      {/* Paid Tech Course Sample Excerpt Modal */}
      {previewTech && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setPreviewTech(null)}
        >
          <div
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-3">
              <div>
                <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                  {previewTech.level} · {previewTech.track} · {previewTech.pages} pages
                </div>
                <h3 className="mt-1 text-lg font-extrabold font-display text-foreground">
                  {previewTech.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTech(null)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
                aria-label="Close sample"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Free Sample Excerpt
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/90 font-mono text-[12.5px]">
                {previewTech.sampleExcerpt}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Complete Table of Contents ({previewTech.chapters.length} Modules)
              </div>
              <ul className="space-y-1.5 text-xs text-foreground/85">
                {previewTech.chapters.map((ch) => (
                  <li key={ch} className="flex items-start gap-2 rounded-lg bg-muted/40 px-3 py-2">
                    <Lock className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                    <span>{ch}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <div>
                <div className="text-lg font-extrabold text-foreground tabular-nums">
                  ৳{previewTech.priceBdt.toLocaleString()} / ${previewTech.priceUsd} USD
                </div>
                <div className="text-[11px] text-muted-foreground">
                  Automatic {previewTech.pages}-page PDF download + in-app reader
                </div>
              </div>
              <Button
                onClick={() => {
                  const c = previewTech;
                  setPreviewTech(null);
                  setBuyModalCourse(c);
                }}
                className="rounded-xl bg-amber-600 px-5 text-xs font-bold text-white hover:bg-amber-700 gap-2"
              >
                <Download className="h-4 w-4" />
                Buy &amp; Unlock PDF
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Automatic PDF Purchase & Unlock Modal */}
      {buyModalCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setBuyModalCourse(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div>
                <Badge className="mb-1.5 bg-amber-500/15 text-amber-700 dark:text-amber-300 border-0 text-[10px]">
                  Instant Automatic PDF Delivery
                </Badge>
                <h3 className="text-lg font-extrabold font-display text-foreground leading-snug">
                  {buyModalCourse.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {buyModalCourse.pages} beginner-friendly pages · ৳{buyModalCourse.priceBdt.toLocaleString()} / ${buyModalCourse.priceUsd} USD
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBuyModalCourse(null)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
                aria-label="Close purchase modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-muted/50 p-4 space-y-2 text-xs text-foreground/90">
              <div className="font-bold text-foreground">How to receive your PDF automatically:</div>
              <ol className="list-decimal pl-4 space-y-1">
                <li>
                  Send payment of <strong>৳{buyModalCourse.priceBdt.toLocaleString()} (${buyModalCourse.priceUsd})</strong> via bKash/Nagad/WhatsApp desk{" "}
                  <strong className="font-mono">{OWNER_WHATSAPP_DISPLAY}</strong>.
                </li>
                <li>Enter your payment reference / TrxID below (optional in preview).</li>
                <li>
                  Click <strong>Confirm &amp; Download PDF</strong> — your full {buyModalCourse.pages}-page handbook unlocks and downloads automatically!
                </li>
              </ol>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Payment Reference / Transaction ID
              </label>
              <Input
                value={buyerRef}
                onChange={(e) => setBuyerRef(e.target.value)}
                placeholder="e.g. bKash TrxID or WhatsApp confirmation"
                className="rounded-xl"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={`${OWNER_WA_LINK}?text=${encodeURIComponent(
                  `Hello ${OWNER_NAME}, I am buying "${buyModalCourse.title}" (৳${buyModalCourse.priceBdt} / $${buyModalCourse.priceUsd}). Ref: ${buyerRef || "Paying now"}.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-4 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600/15"
              >
                <MessageCircle className="h-4 w-4" />
                Pay via WhatsApp
              </a>
              <Button
                onClick={() => handleConfirmPurchase(buyModalCourse)}
                className="h-10 flex-1 rounded-xl bg-amber-600 text-xs font-bold text-white hover:bg-amber-700 gap-2"
              >
                <Download className="h-4 w-4" />
                Confirm &amp; Download PDF
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Embedded Course PDF Reader Modal */}
      {readingPdfCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-6 backdrop-blur-sm"
          onClick={() => setReadingPdfCourse(null)}
        >
          <div
            className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Unlocked Beginner Course PDF · {readingPdfCourse.pages} Pages
                </div>
                <h3 className="truncate text-sm sm:text-base font-bold font-display text-foreground">
                  {readingPdfCourse.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  size="sm"
                  onClick={() => triggerPdfDownload(readingPdfCourse)}
                  className="rounded-xl gap-1.5 text-xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </Button>
                <a
                  href={`${OWNER_WA_LINK}?text=${encodeURIComponent(
                    `Hello ${OWNER_NAME}, I am reading "${readingPdfCourse.title}" and want to join advanced classes at Robo Kids Academy.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-xl bg-teal-600 px-3 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Robo Kids Pro
                </a>
                <button
                  type="button"
                  onClick={() => setReadingPdfCourse(null)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
                  aria-label="Close PDF reader"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe
              src={readingPdfCourse.pdfUrl}
              title={readingPdfCourse.title}
              className="h-full w-full flex-1 bg-slate-900"
            />
          </div>
        </div>
      )}
    </div>
  );
}
