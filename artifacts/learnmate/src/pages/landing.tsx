import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Crown,
  FileText,
  GraduationCap,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
  ChevronDown,
  HelpCircle,
  MapPin,
  Cpu,
  Zap,
  Mic,
  Award,
  Trophy,
  Rocket,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PWAInstallButton } from "@/components/shared/pwa-install-button";
import {
  useLearnovaStore,
  buildWhatsAppUrl,
  buildCallUrl,
  formatFee,
  OWNER_NAME,
  OWNER_WA_LINK,
  OWNER_CALL_LINK,
  OWNER_WHATSAPP_DISPLAY,
} from "@/lib/learnova-store";
import { ANNUAL_PLANS, buildCourseWhatsAppLink, formatBdt } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Do I need to sign in before entering the dashboard?",
    a: "Yes. Tap Sign In to log in with Google or your email and password. Signing in unlocks your homepage dashboard, AI tutor, mock tests, saved notes, and study streaks across your phone and computer.",
  },
  {
    q: "Is TheStandardStudy a phone app I can download?",
    a: "Yes! You can install TheStandardStudy straight to your phone home screen. On iPhone (Safari), tap Share → Add to Home Screen. On Android (Chrome), tap Install App or the ⋮ menu → Install app / Add to Home screen.",
  },
  {
    q: "Are the IGCSE, GCSE, A-Level, SSC, and HSC past papers genuine?",
    a: "Yes. TheStandardStudy links directly to official Cambridge International (cambridgeinternational.org), Pearson Edexcel (qualifications.pearson.com), AQA, OCR, WJEC Eduqas, and NCTB (nctb.gov.bd) portals so students always get genuine question papers, mark schemes, and textbooks — never fake PDFs.",
  },
  {
    q: "What if the AI Assistant Tutor shows an error or takes too long?",
    a: "Tap Retry if your internet briefly drops. For Photo Explainer, take a bright, clear picture of your textbook or notes. If any AI feature keeps showing an error, message 01711388418 on WhatsApp and we will check it immediately.",
  },
  {
    q: "Can I get IELTS and SAT courses with a real teacher?",
    a: "Yes! Inside the app, IELTS Courses and SAT Courses each have their own dedicated section with topic-wise AI practice, full mocks/diagnostics, and direct WhatsApp access (01711388418) to speak with a real teacher and join live batches.",
  },
  {
    q: "What are the Full-Year Standard and Full-Year Premium prices?",
    a: "Starter Free is ৳0 forever with a 1-day trial of Topic 1 in our exam roadmaps and Full IELTS Mock Test 1 free. Full-Year Standard is ৳700/month (৳8,400/year). Full-Year Premium is ৳1,200/month (৳14,400/year) with full roadmaps, mocks, and priority support.",
  },
  {
    q: "How do I buy a full course or upgrade to Premium?",
    a: "Message us directly on WhatsApp at 01711388418 to buy any full course or activate your yearly plan. We confirm your schedule, share course materials, and unlock your account promptly.",
  },
  {
    q: "What is included in Robo Kids Academy?",
    a: "Robo Kids Academy offers Beginner-to-Pro tracks in Robotics, Electronics, Python, and C++ with structured PDFs and guided projects. Message 01711388418 on WhatsApp to enrol.",
  },
  {
    q: "Does the IELTS Speaking Voice Coach listen and give feedback?",
    a: "Yes. Tap the microphone in Speaking Voice Coach to answer Part 1, 2, or 3 questions aloud. The tutor listens, replies like a real examiner, and shares practical fluency, vocabulary, and grammar feedback (practice estimates only, not official IELTS scores).",
  },
  {
    q: "Can I use TheStandardStudy offline on my phone?",
    a: "Once installed to your home screen, core screens load quickly even on weak connections. Live AI tutoring, photo reading, speaking practice, and cloud sync need an active internet connection.",
  },
];

export default function LandingPage() {
  const { teacherListings, papers } = useLearnovaStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const publishedTeachers = teacherListings.filter((t) => t.status === "Published").slice(0, 3);
  const samplePapers = papers.filter((p) => p.licenseStatus !== "Takedown").slice(0, 4);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="h-10 w-10 rounded-xl bg-white border border-border p-1 overflow-hidden shadow-xs">
              <img src="/brand-logo.jpeg" alt="TheStandardStudy" className="h-full w-full object-contain" />
            </div>
            <div className="leading-tight">
              <div className="text-base font-extrabold tracking-tight text-foreground font-display whitespace-nowrap">
                TheStandardStudy
              </div>
              <div className="hidden text-[10px] font-medium text-muted-foreground sm:block whitespace-nowrap">
                Learn Smarter, Achieve Further
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground transition whitespace-nowrap">Features</a>
            <a href="#papers" className="hover:text-foreground transition whitespace-nowrap">Past Papers</a>
            <a href="#teachers" className="hover:text-foreground transition whitespace-nowrap">Courses</a>
            <a href="#pricing" className="hover:text-foreground transition whitespace-nowrap">Pricing</a>
            <Link href="/about" className="hover:text-foreground transition whitespace-nowrap">About Us</Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton variant="outline" />
            </div>
            <Link href="/register">
              <Button variant="outline" size="sm" className="hidden sm:inline-flex rounded-xl whitespace-nowrap">
                Create Account
              </Button>
            </Link>
            <Link href="/login">
              <Button size="sm" className="rounded-xl whitespace-nowrap gap-1.5 bg-primary text-primary-foreground hover:opacity-95">
                Sign In
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Warm Academic Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:pt-10">
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#132540] via-[#1a345a] to-[#21456e] text-white shadow-xl border border-[#c2923e]/25">
          <div className="relative z-10 grid grid-cols-1 gap-8 p-6 sm:p-10 lg:p-12 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#c2923e]/40 bg-[#c2923e]/15 px-3 py-1 text-xs font-semibold text-[#f3d89c]">
                <Sparkles className="h-3.5 w-3.5 text-[#f0c76e]" />
                TheStandardStudy &amp; Robo Kids Academy
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl font-display leading-[1.12]">
                Learn Smarter,{" "}
                <span className="text-[#f0c76e]">
                  Achieve Further
                </span>
              </h1>
              <p className="max-w-xl text-sm text-slate-100/90 sm:text-base leading-relaxed">
                Calm, student-friendly exam prep with official Cambridge, Edexcel &amp; NCTB SSC/HSC past paper links, a friendly teacher-style AI tutor, full IELTS mock tests, live speaking coach, and Robotics, Python &amp; C++ tracks.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/login">
                  <Button size="lg" className="h-12 rounded-xl bg-[#c2923e] px-6 text-sm font-bold text-[#0f1d33] hover:bg-[#d3a34d] shadow-md">
                    Sign In to Study
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <PWAInstallButton variant="outline" className="h-12 border-white/25 bg-white/10 text-white hover:bg-white/20 px-5" />
                <a href="#faq">
                  <Button size="lg" variant="ghost" className="h-12 rounded-xl text-white hover:bg-white/10">
                    Read FAQs
                  </Button>
                </a>
              </div>
            </div>

            <div className="hidden lg:col-span-5 lg:flex justify-end">
              <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl text-center space-y-3">
                <img
                  src="/brand-logo.jpeg"
                  alt="The Standard Study Official Crest"
                  className="mx-auto h-52 w-52 object-contain"
                />
                <div className="pt-2 border-t border-slate-100">
                  <div className="text-sm font-bold text-[#142642]">Your School, Simplified</div>
                  <div className="text-xs text-slate-500">IGCSE · GCSE · A-Level · SSC · HSC · IELTS · SAT</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl font-display">
            Built for Real Exam Success
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            From Lower Grades to IGCSE, GCSE, A-Level, SSC, HSC, SAT, IELTS, and hands-on Robotics & AI.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Bot,
              title: "AI Tutor & Question Solver",
              desc: "Step-by-step syllabus-aligned guidance for Physics, Math, Chemistry, Biology, CS & more.",
              href: "/question-solver",
              color: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
            },
            {
              icon: FileText,
              title: "Official Past Papers",
              desc: "Direct verified portals for Cambridge CAIE, Pearson Edexcel, and NCTB SSC/HSC PDFs.",
              href: "/past-papers",
              color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            },
            {
              icon: Mic,
              title: "IELTS Speaking Voice Coach",
              desc: "Speak aloud to practice Part 1, 2 & 3 with live transcripts and spoken examiner prompts.",
              href: "/ielts?tab=speaking",
              color: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
            },
            {
              icon: Target,
              title: "Focus Shield & Blocker",
              desc: "Strict 3-strike distraction shield against Instagram, YouTube, and Facebook during study.",
              href: "/tutor",
              color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
            },
          ].map(({ icon: Icon, title, desc, href, color }) => (
            <Link key={title} href={`/login?next=${encodeURIComponent(href)}`}>
              <div className="h-full rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40 hover:shadow-md cursor-pointer">
                <div className={cn("inline-flex h-11 w-11 items-center justify-center rounded-xl", color)}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-foreground">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Past Papers Preview */}
      <section id="papers" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                <BookOpen className="h-4 w-4" />
                Verified Official Exam Boards
              </div>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight font-display">
                Cambridge, Edexcel & NCTB Past Papers
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Access genuine Question Papers, Mark Schemes, and official textbooks directly from the boards.
              </p>
            </div>
            <Link href="/login?next=%2Fpast-papers">
              <Button variant="outline" className="rounded-xl gap-1.5">
                Sign In to Library
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {samplePapers.map((paper) => (
              <Link key={paper.id} href="/login?next=%2Fpast-papers">
                <div className="h-full rounded-2xl border border-border bg-muted/35 p-4 transition hover:border-primary/40 hover:bg-muted/60 cursor-pointer">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="secondary" className="rounded-lg text-[10px] font-semibold">
                      {paper.qualification} {paper.syllabusCode}
                    </Badge>
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      Official
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-foreground line-clamp-2">{paper.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{paper.board}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Courses & Verified Enquiry */}
      <section id="teachers" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
              <ShieldCheck className="h-4 w-4" />
              Verified Contact Only — Zero Fake Numbers
            </div>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight font-display">
              SAT, IELTS & Robo Kids Academy
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Message us directly on WhatsApp ({OWNER_WHATSAPP_DISPLAY}) to confirm schedule, fee, and verified batch details.
            </p>
          </div>
          <Link href="/login?next=%2Fcourses">
            <Button variant="outline" className="rounded-xl gap-1.5">
              Sign In to Courses
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {publishedTeachers.map((listing) => (
            <div key={listing.id} className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Badge variant="secondary" className="rounded-lg text-[10px] font-semibold mb-1.5">
                    {listing.courseType} · {listing.deliveryMode}
                  </Badge>
                  <h3 className="text-base font-bold text-foreground">{listing.title}</h3>
                  <p className="text-xs text-muted-foreground">{listing.teacherName}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-extrabold tabular-nums text-foreground">
                    {formatFee(listing.enrolmentFee, listing.currency)}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground line-clamp-2 flex-1">{listing.description}</p>
              <div className="mt-4 grid grid-cols-2 gap-2 pt-3 border-t border-border/70">
                <a
                  href={buildWhatsAppUrl(listing.whatsappNumber, listing.title, listing.teacherName)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
                <a
                  href={buildCallUrl(listing.callNumber)}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-border bg-background text-xs font-semibold text-foreground hover:bg-muted"
                >
                  <Phone className="h-3.5 w-3.5 text-primary" />
                  Call
                </a>
              </div>
            </div>
          ))}

          {/* Robo Kids highlight card */}
          <div className="flex flex-col rounded-2xl border border-[#c2923e]/35 bg-gradient-to-br from-[#132540] to-[#1e4370] p-5 text-white shadow-sm">
            <Badge className="w-fit rounded-lg bg-[#c2923e]/25 text-[#f3d89c] border-0 text-[10px] font-semibold mb-1.5">
              Beginner → Pro
            </Badge>
            <h3 className="text-base font-bold">Robo Kids Academy</h3>
            <p className="mt-1.5 text-xs text-slate-100/90 flex-1">
              Hands-on Beginner-to-Pro tracks in Robotics, Electronics, Python &amp; C++.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 pt-3 border-t border-white/15">
              <a
                href={OWNER_WA_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 text-xs font-semibold text-white hover:bg-emerald-600"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                {OWNER_WHATSAPP_DISPLAY}
              </a>
              <Link href="/login?next=%2Fcourses%3Ftype%3DTECH">
                <Button size="sm" variant="secondary" className="h-9 w-full rounded-xl bg-white/15 text-white hover:bg-white/25 border-0 text-xs">
                  Explore Tracks
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing — Free, Full-Year Standard (700tk/mo), Full-Year Premium (1,200tk/mo) */}
      <section id="pricing" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-2">
            <Crown className="h-3.5 w-3.5" />
            Simple Yearly Plans (BDT)
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl font-display">
            Start Free, Upgrade for the Full Year
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Clear monthly &amp; annual totals. Buy the full course directly on WhatsApp:{" "}
            <a href={OWNER_WA_LINK} target="_blank" rel="noopener noreferrer" className="font-bold text-primary hover:underline">
              01711388418
            </a>
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {ANNUAL_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col justify-between rounded-3xl p-6 sm:p-7 transition",
                plan.recommended
                  ? "border-2 border-[#c2923e]/70 bg-gradient-to-br from-[#132540] via-[#1a345a] to-[#21456e] text-white shadow-xl"
                  : "border border-border bg-card text-foreground shadow-sm",
              )}
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold font-display">{plan.name}</h3>
                    <p
                      className={cn(
                        "text-xs mt-0.5",
                        plan.recommended ? "text-[#f3d89c]" : "text-muted-foreground",
                      )}
                    >
                      {plan.tagline}
                    </p>
                  </div>
                  {plan.badge && (
                    <span
                      className={cn(
                        "shrink-0 rounded-lg px-2.5 py-1 text-[10.5px] font-bold whitespace-nowrap",
                        plan.recommended
                          ? "bg-[#c2923e] text-[#0f1d33]"
                          : "bg-primary/10 text-primary",
                      )}
                    >
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className={cn("rounded-2xl p-4", plan.recommended ? "bg-white/10" : "bg-muted/60")}>
                  <div className="flex items-baseline gap-1.5 tabular-nums">
                    <span className="text-3xl font-extrabold font-display">
                      {formatBdt(plan.monthlyBdt)}
                    </span>
                    <span className={cn("text-xs font-medium", plan.recommended ? "text-slate-200" : "text-muted-foreground")}>
                      / month
                    </span>
                  </div>
                  <div
                    className={cn(
                      "mt-1 text-xs font-semibold tabular-nums",
                      plan.recommended ? "text-[#f3d89c]" : "text-foreground/80",
                    )}
                  >
                    {plan.monthlyBdt === 0
                      ? "৳0 / year — free forever"
                      : `${formatBdt(plan.monthlyBdt)} × 12 = ${formatBdt(plan.yearlyTotalBdt)} / year`}
                  </div>
                </div>

                <ul className="space-y-2 text-xs sm:text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2
                        className={cn(
                          "mt-0.5 h-4 w-4 shrink-0",
                          plan.recommended ? "text-[#f0c76e]" : "text-emerald-600",
                        )}
                      />
                      <span className={plan.recommended ? "text-slate-100" : "text-foreground/85"}>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-2">
                {plan.id === "free" ? (
                  <Link href="/register">
                    <Button variant="outline" className="w-full h-11 rounded-xl font-bold">
                      Create Free Account
                    </Button>
                  </Link>
                ) : (
                  <>
                    <a
                      href={buildCourseWhatsAppLink(plan.whatsappMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition",
                        plan.recommended
                          ? "bg-[#c2923e] text-[#0f1d33] hover:bg-[#d3a34d]"
                          : "bg-primary text-primary-foreground hover:opacity-95",
                      )}
                    >
                      <MessageCircle className="h-4 w-4" />
                      {plan.ctaLabel} · 01711388418
                    </a>
                    <Link href="/premium">
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "w-full text-xs",
                          plan.recommended ? "text-slate-200 hover:text-white hover:bg-white/10" : "text-muted-foreground",
                        )}
                      >
                        Compare full details
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Meet the Founder & CEO — Visible BEFORE Login */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 lg:p-10 shadow-sm">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4 max-w-xs sm:max-w-sm w-full mx-auto">
              <div className="overflow-hidden rounded-2xl border border-border bg-muted/40 shadow-md">
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#132540]">
                  <img
                    src="/founder-photo.jpeg"
                    alt="Mohammad Isaba, Founder and CEO of TheStandardStudy, Co-Founder and CEO of Robo Kids Academy, Vice President of Sylhet Robotics Club"
                    className="h-full w-full object-cover object-[50%_22%]"
                  />
                </div>
                <div className="border-t border-border bg-card px-4 py-3 text-center">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    Founder &amp; CEO
                  </div>
                  <div className="text-base font-extrabold font-display text-foreground mt-0.5">
                    Mohammad Isaba
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    16 Years Old · Bangladeshi · Living in Portugal
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-5 min-w-0">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-2">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  About Us · Meet the Founder
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
                  Mohammad Isaba
                </h2>
                <p className="mt-1 text-sm font-semibold text-foreground/85">
                  Founder &amp; CEO of TheStandardStudy · Co-Founder &amp; CEO of Robo Kids Academy · Vice President of Sylhet Robotics Club
                </p>
              </div>

              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                Built by 16-year-old Bangladeshi student innovator <strong>Mohammad Isaba</strong> (living in Portugal), TheStandardStudy gives IGCSE, GCSE, A-Level, SSC, HSC, IELTS, and SAT students a calm, structured place to study with official exam board resources, interactive mock tests, and teacher-style AI guidance.
              </p>

              <div className="flex flex-wrap gap-2">
                {[
                  { icon: Rocket, text: "Founder & CEO — TheStandardStudy" },
                  { icon: Cpu, text: "Co-Founder & CEO — Robo Kids Academy" },
                  { icon: Zap, text: "Vice President — Sylhet Robotics Club" },
                  { icon: Award, text: "BIICC International Gold Medalist (Biotech)" },
                  { icon: Trophy, text: "BYSIS 2× National Silver & Bronze Medalist" },
                ].map(({ icon: Icon, text }) => (
                  <div
                    key={text}
                    className="flex items-center gap-2 rounded-xl bg-muted/70 border border-border px-3 py-1.5 text-xs font-medium text-foreground"
                  >
                    <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/about">
                  <Button className="rounded-xl gap-1.5 bg-primary text-primary-foreground">
                    Read Full About Us
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <a
                  href={OWNER_WA_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 transition"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp {OWNER_WHATSAPP_DISPLAY}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <div className="flex items-center justify-center gap-2 text-center">
          <HelpCircle className="h-5 w-5 text-primary" />
          <h2 className="text-2xl font-extrabold tracking-tight font-display">Frequently Asked Questions</h2>
        </div>
        <div className="mt-6 space-y-3">
          {FAQS.map((item, idx) => (
            <div key={item.q} className="rounded-2xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-foreground hover:bg-muted/40 transition"
              >
                <span>{item.q}</span>
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", openFaq === idx && "rotate-180")} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer — NO Super Admin link exposed to students/public */}
      <footer className="border-t border-border bg-card mt-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-white border border-border p-0.5 overflow-hidden">
              <img src="/brand-logo.jpeg" alt="TheStandardStudy" className="h-full w-full object-contain" />
            </div>
            <span className="text-sm font-bold text-foreground">TheStandardStudy</span>
            <span className="text-xs text-muted-foreground">— Learn Smarter, Achieve Further</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-muted-foreground">
            <Link href="/about" className="hover:text-foreground">About</Link>
            <Link href="/login" className="hover:text-foreground">Sign In</Link>
            <Link href="/support" className="hover:text-foreground">Support</Link>
            <Link href="/privacy-policy" className="hover:text-foreground">Privacy Policy</Link>
            <a href={OWNER_WA_LINK} target="_blank" rel="noopener noreferrer" className="hover:text-emerald-600 font-semibold">
              WhatsApp {OWNER_WHATSAPP_DISPLAY}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
