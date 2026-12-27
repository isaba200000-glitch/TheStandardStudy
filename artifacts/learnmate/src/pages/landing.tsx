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
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Are the IGCSE, A-Level, SSC, and HSC past papers genuine?",
    a: "Yes. Learnova AI links directly to official Cambridge International (cambridgeinternational.org), Pearson Edexcel (qualifications.pearson.com), and NCTB (nctb.gov.bd) portals so students always get genuine question papers, mark schemes, and textbooks — never fake PDFs.",
  },
  {
    q: "Who has access to the Premium plan and course listings?",
    a: "Every student starts on the Starter Free plan and can upgrade to Premium when they need unlimited AI tutoring and advanced tools. Course listings and teacher contacts are managed solely by the Learnova AI owner — there are no fake teacher numbers or public admin controls.",
  },
  {
    q: "What is Robo Kids Academy?",
    a: "Co-founded and led by Mohammed Isaba Islam, Robo Kids Academy offers Beginner-to-Pro tracks in Robotics, Electronics, Python, and C++. Message 01711-388418 on WhatsApp to enrol.",
  },
  {
    q: "How do I install Learnova AI on my phone?",
    a: "Click the Install App button in the header or browser menu to add Learnova AI to your home screen as an installable Progressive Web App.",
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
            <img src="/logo.svg" alt="Learnova AI" className="h-9 w-9 rounded-xl" />
            <div className="leading-tight">
              <div className="text-base font-extrabold tracking-tight text-foreground font-display whitespace-nowrap">
                Learnova AI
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
            <a href="#founder" className="hover:text-foreground transition whitespace-nowrap">Founder</a>
            <a href="#pricing" className="hover:text-foreground transition whitespace-nowrap">Pricing</a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton variant="outline" />
            </div>
            <Link href="/dashboard">
              <Button size="sm" className="rounded-xl whitespace-nowrap gap-1.5 bg-primary text-primary-foreground hover:opacity-95">
                Open App
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Cosmic Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:pt-10">
        <div className="relative overflow-hidden rounded-[28px] bg-[#11142d] text-white shadow-xl">
          <img
            src="/images/hero-cosmic-study.jpg"
            alt="Cosmic earth horizon study banner"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#11142d] via-[#11142d]/85 to-[#11142d]/30" />

          <div className="relative z-10 grid grid-cols-1 gap-8 p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
            <div className="space-y-5 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                By {OWNER_NAME} · Learnova AI & Robo Kids Academy
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl font-display leading-[1.1]">
                Learn Smarter,{" "}
                <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-cyan-200 bg-clip-text text-transparent">
                  Achieve Further
                </span>
              </h1>
              <p className="max-w-xl text-sm text-slate-200 sm:text-base leading-relaxed">
                Syllabus-aware AI tutoring, 28 in-site GCSE, IGCSE, A-Level, Edexcel IAL, ICSE, SSC &amp; HSC exam PDFs with split mark schemes, active-recall flashcards, live batch chats, and Robotics &amp; ML courses.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/dashboard">
                  <Button size="lg" className="h-12 rounded-xl bg-[#6d4aff] px-6 text-sm font-bold text-white hover:bg-[#5f47f5] shadow-lg">
                    Open Student Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <PWAInstallButton variant="outline" className="h-12 border-white/25 bg-white/10 text-white hover:bg-white/20 px-5" />
                <Link href="/past-papers">
                  <Button size="lg" variant="ghost" className="h-12 rounded-xl text-white hover:bg-white/10">
                    Official Past Papers
                  </Button>
                </Link>
              </div>
            </div>

            <div className="hidden lg:col-span-5 lg:flex justify-end">
              <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md shadow-2xl">
                <img
                  src="/images/tutor-robot-buddy.jpg"
                  alt="Learnova AI Study Tutor"
                  className="h-56 w-full rounded-xl object-cover"
                />
                <div className="mt-3 flex items-center justify-between px-1">
                  <div>
                    <div className="text-sm font-bold text-white">AI Study Tutor</div>
                    <div className="text-xs text-slate-300">Explain · Solve · Speak · Quiz</div>
                  </div>
                  <Badge className="rounded-lg bg-emerald-500/20 text-emerald-200 border-0">Free Tier</Badge>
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
            From Lower Grades to IGCSE, A-Level, SSC, HSC, SAT, IELTS, and hands-on Robotics & AI.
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
              href: "/ielts-speaking",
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
            <Link key={title} href={href}>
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
            <Link href="/past-papers">
              <Button variant="outline" className="rounded-xl gap-1.5">
                Open Full Library
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {samplePapers.map((paper) => (
              <Link key={paper.id} href="/past-papers">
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
          <Link href="/courses">
            <Button variant="outline" className="rounded-xl gap-1.5">
              View All Tracks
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
          <div className="flex flex-col rounded-2xl border border-primary/30 bg-gradient-to-br from-[#171c3f] to-[#312e81] p-5 text-white shadow-sm">
            <Badge className="w-fit rounded-lg bg-cyan-400/20 text-cyan-200 border-0 text-[10px] font-semibold mb-1.5">
              Beginner → Pro
            </Badge>
            <h3 className="text-base font-bold">Robo Kids Academy</h3>
            <p className="mt-1.5 text-xs text-indigo-100/90 flex-1">
              Robotics, Electronics, Python &amp; C++ tracks led by {OWNER_NAME}.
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
              <Link href="/courses?type=TECH">
                <Button size="sm" variant="secondary" className="h-9 w-full rounded-xl bg-white/15 text-white hover:bg-white/25 border-0 text-xs">
                  Explore Tracks
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Meet the Founder */}
      <section id="founder" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-sm">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4 flex flex-col items-start">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-[#5f47f5] to-[#0ea5e9] text-4xl font-extrabold text-white shadow-xl">
                MI
              </div>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight font-display">
                {OWNER_NAME}
              </h2>
              <p className="mt-1 text-sm font-semibold text-primary">
                CEO & Founder — Learnova AI
              </p>
              <p className="text-xs font-medium text-muted-foreground">
                Co-Founder & CEO — Robo Kids Academy
              </p>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                At just <strong className="text-foreground">16 years old</strong> and currently living in{" "}
                <strong className="text-foreground">Portugal</strong>, {OWNER_NAME} is the{" "}
                <strong className="text-foreground">Vice President of Sylhet Club</strong>,{" "}
                <strong className="text-foreground">Co-Founder & CEO of Robo Kids Academy</strong>, and{" "}
                <strong className="text-foreground">CEO & Founder of Learnova AI</strong> — helping students master exams and build real Robotics, Electronics, Python &amp; C++ skills.
              </p>

              <div className="flex flex-wrap gap-2.5 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" /> Living in Portugal · From Bangladesh
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-1.5">
                  <Zap className="h-3.5 w-3.5 text-amber-500" /> Vice President, Sylhet Club
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-1.5">
                  <Cpu className="h-3.5 w-3.5 text-sky-500" /> BYSIS Gold & Silver Medalist
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={OWNER_WA_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp {OWNER_WHATSAPP_DISPLAY}
                </a>
                <a
                  href={OWNER_CALL_LINK}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted"
                >
                  <Phone className="h-4 w-4 text-primary" />
                  Call Founder
                </a>
                <Link href="/about">
                  <Button variant="ghost" className="h-10 rounded-xl">
                    Full Story <ArrowRight className="ml-1.5 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl font-display">
            Start Free, Upgrade When Ready
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            All students begin on the Starter Free tier and can upgrade to unlock unlimited AI tutoring and advanced exam tools.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 max-w-4xl mx-auto">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-lg font-bold text-foreground">Starter Free</h3>
              <p className="text-xs text-muted-foreground">Default plan for every student</p>
            </div>
            <div className="text-3xl font-extrabold tabular-nums">$0 <span className="text-xs font-normal text-muted-foreground">/ forever</span></div>
            <ul className="space-y-2 text-sm text-foreground/85">
              {["28 GCSE, IGCSE, Edexcel IAL & A-Level PDFs", "Active-recall flashcards & revision notes", "IELTS Speaking Coach & Focus Shield", "Real-time batch discussion chat"].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-500 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link href="/dashboard">
              <Button variant="outline" className="w-full rounded-xl mt-2">Start Free</Button>
            </Link>
          </div>

          <div className="rounded-3xl border border-primary/40 bg-gradient-to-br from-[#1f1c47] to-[#4338ca] p-6 text-white shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Learnova Premium</h3>
                <p className="text-xs text-indigo-200">For serious exam preparation</p>
              </div>
              <Crown className="h-6 w-6 text-amber-300" />
            </div>
            <div className="text-3xl font-extrabold">Upgrade Plan</div>
            <ul className="space-y-2 text-sm text-indigo-50">
              {["Unlimited AI Tutor & Question Solver", "Full AI study plans & exam routines", "Extended IELTS voice coaching time", "Priority support via WhatsApp"].map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-300 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Link href="/premium">
              <Button className="w-full rounded-xl mt-2 bg-amber-400 text-slate-950 font-bold hover:bg-amber-300">
                Upgrade to Premium
              </Button>
            </Link>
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
            <img src="/logo.svg" alt="Learnova AI" className="h-7 w-7 rounded-lg" />
            <span className="text-sm font-bold text-foreground">Learnova AI</span>
            <span className="text-xs text-muted-foreground">— Founded by {OWNER_NAME}</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-muted-foreground">
            <Link href="/about" className="hover:text-foreground">About Founder</Link>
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
