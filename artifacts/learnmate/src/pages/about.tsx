import {
  Trophy,
  Award,
  MapPin,
  Rocket,
  Globe,
  GraduationCap,
  MessageCircle,
  ExternalLink,
  Brain,
  Zap,
  Timer,
  Target,
  Cpu,
  Languages,
  Layers,
  Phone,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import {
  OWNER_CALL_LINK,
  OWNER_FACEBOOK,
  OWNER_INSTAGRAM,
  OWNER_WA_LINK,
  OWNER_WHATSAPP_DISPLAY,
  useLearnovaStore,
} from "@/lib/learnova-store";

export default function AboutPage({ isPublic = false }: { isPublic?: boolean }) {
  const { aiSettings } = useLearnovaStore();

  const content = (
    <div className="space-y-8 pb-10">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl font-display">
          About TheStandardStudy
        </h1>
        <p className="mt-1 text-muted-foreground">
          Built to give students calm, syllabus-aligned learning tools and real exam confidence worldwide.
        </p>
      </div>

      {/* Mission & Founder Card */}
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-8 shadow-sm space-y-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8 space-y-5 min-w-0 order-2 lg:order-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
              <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-white border border-border p-2 flex items-center justify-center shadow-sm shrink-0">
                <img src="/brand-logo.jpeg" alt="TheStandardStudy" className="h-full w-full object-contain" />
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary mb-2">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  Founder &amp; CEO · TheStandardStudy
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display">
                  Mohammad Isaba
                </h2>
                <p className="text-primary font-semibold text-sm mt-0.5">
                  16 Years Old · Bangladeshi · Living in Portugal
                </p>
                <p className="text-foreground/80 font-medium text-sm">
                  Founder &amp; CEO of TheStandardStudy · Co-Founder &amp; CEO of Robo Kids Academy · Vice President, Sylhet Robotics Club
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Mohammad Isaba is a 16-year-old Bangladeshi student innovator living in Portugal, driven by a simple goal: helping students everywhere study clearly, calmly, and with real exam confidence. He founded <strong>TheStandardStudy</strong> so learners from IGCSE, A-Level, SSC, HSC, IELTS, and SAT tracks have one organized, human-friendly academic platform — combining official exam board portals, structured roadmaps, interactive mock tests, and teacher-style AI tutoring.
            </p>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Alongside leading TheStandardStudy, Mohammad is the <strong>Co-Founder &amp; CEO of Robo Kids Academy</strong>, introducing young learners to Robotics, Electronics, Python, and C++, and serves as <strong>Vice President of Sylhet Robotics Club</strong>. On the international and national science stage, he is a <strong>BIICC International Gold Medalist in Biotechnology</strong> as well as a <strong>2-time BYSIS National Silver Medalist and Bronze Medalist</strong>.
            </p>

            <div className="flex flex-wrap gap-2">
              {[
                { icon: MapPin, text: "Bangladeshi · Living in Portugal" },
                { icon: GraduationCap, text: "16 Years Old · Student Innovator" },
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
          </div>

          <div className="lg:col-span-4 max-w-xs sm:max-w-sm w-full mx-auto order-1 lg:order-2">
            <div className="overflow-hidden rounded-2xl border border-border bg-muted/40 shadow-md">
              <div className="aspect-[4/5] w-full overflow-hidden bg-[#132540]">
                <img
                  src="/founder-photo.jpeg"
                  alt="Mohammad Isaba, Founder and CEO of TheStandardStudy, Co-Founder and CEO of Robo Kids Academy, and Vice President of Sylhet Robotics Club"
                  className="h-full w-full object-cover object-[50%_22%]"
                />
              </div>
              <div className="border-t border-border bg-card px-4 py-3 text-center">
                <div className="text-xs font-bold uppercase tracking-wider text-primary">
                  Founder &amp; CEO
                </div>
                <div className="text-base font-bold font-display text-foreground mt-0.5">
                  Mohammad Isaba
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  TheStandardStudy · Co-Founder &amp; CEO, Robo Kids Academy · VP, Sylhet Robotics Club
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* What is TheStandardStudy */}
      <div className="rounded-3xl border border-primary/20 bg-primary/5 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <h2 className="text-xl font-bold font-display">What is TheStandardStudy?</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Brain, label: "AI Study Tutor", desc: "Syllabus-aware explanations, step-by-step solving, and question help." },
            { icon: Timer, label: "Focus Studio", desc: "Pomodoro timer, ambient sounds, and social-media distraction shield." },
            { icon: Target, label: "Official Past Papers", desc: "Direct links to Cambridge, Edexcel & NCTB portals plus licensed PDFs." },
            { icon: Cpu, label: "Robo Kids Academy", desc: "Beginner to Pro tracks in Robotics, Electronics, Python & C++." },
            { icon: Languages, label: "IELTS Speaking Coach", desc: "Interactive voice speaking practice built right inside IELTS Courses." },
            { icon: Layers, label: "Active Recall Flashcards", desc: "Flip cards, hints, mastery tracking, and custom syllabus decks." },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="flex items-start gap-3 rounded-2xl bg-card border border-border p-3.5">
              <Icon className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Achievements */}
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
            <Trophy className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-display">International &amp; National Achievements</h2>
            <p className="text-xs text-muted-foreground">Recognized awards earned by Founder &amp; CEO Mohammad Isaba</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4">
            <Award className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-700 dark:text-amber-300">Gold Medal — BIICC International</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                International Gold Medalist in the Biotechnology sector
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-slate-500/10 border border-slate-500/25 p-4">
            <Award className="h-5 w-5 text-slate-500 dark:text-slate-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-foreground">2× Silver Medal — BYSIS National</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                Two-time National Silver Medalist, Bangladesh Youth Scientist &amp; Innovator Society
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-orange-500/10 border border-orange-500/25 p-4 sm:col-span-2 lg:col-span-1">
            <Award className="h-5 w-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-orange-800 dark:text-orange-300">Bronze Medal — BYSIS National</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                National Bronze Medalist, Bangladesh Youth Scientist &amp; Innovator Society
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Robo Kids Academy */}
      <div className="rounded-3xl border border-border bg-card p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-sky-500/10 flex items-center justify-center">
            <Globe className="h-5 w-5 text-sky-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-display">Robo Kids Academy</h2>
            <p className="text-sm text-muted-foreground">Hands-on Robotics, Electronics, Python &amp; C++</p>
          </div>
        </div>
        <p className="text-muted-foreground leading-relaxed text-sm">
          Structured Beginner-to-Pro tracks preparing the next generation of engineers and AI builders.
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            "Robotics (Beginner → Pro)",
            "Electronics (Beginner → Pro)",
            "Python (Beginner → Pro)",
            "C++ (Beginner → Pro)",
            "Arduino & Sensors",
            "Competition Projects",
          ].map((tag) => (
            <span
              key={tag}
              className="rounded-xl bg-primary/10 border border-primary/20 px-3 py-1.5 text-xs font-semibold text-primary"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Contact */}
      <div className="rounded-3xl border border-border bg-card p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <MessageCircle className="h-5 w-5 text-emerald-500" />
          </div>
          <h2 className="text-xl font-bold font-display">Direct Course &amp; Support Desk</h2>
        </div>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Have questions about TheStandardStudy, Full-Year plans, verified teachers, or Robo Kids Academy? Message our team directly on WhatsApp ({OWNER_WHATSAPP_DISPLAY}).
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={OWNER_WA_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 transition hover:bg-emerald-500/10"
          >
            <MessageCircle className="h-5 w-5 text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-sm">WhatsApp</p>
              <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400 truncate">
                {OWNER_WHATSAPP_DISPLAY}
              </p>
            </div>
          </a>

          <a
            href={OWNER_CALL_LINK}
            className="flex items-center gap-3 rounded-2xl border border-primary/25 bg-primary/5 p-4 transition hover:bg-primary/10"
          >
            <Phone className="h-5 w-5 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-sm">Call Direct</p>
              <p className="text-xs font-mono text-primary truncate">
                +880 {OWNER_WHATSAPP_DISPLAY}
              </p>
            </div>
          </a>

          <a
            href={OWNER_INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-pink-500/25 bg-pink-500/5 p-4 transition hover:bg-pink-500/10"
          >
            <ExternalLink className="h-5 w-5 text-pink-500 shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-sm">Instagram</p>
              <p className="text-xs text-muted-foreground truncate">Robo Kids Academy</p>
            </div>
          </a>

          <a
            href={OWNER_FACEBOOK}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-blue-500/25 bg-blue-500/5 p-4 transition hover:bg-blue-500/10"
          >
            <ExternalLink className="h-5 w-5 text-blue-500 shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-sm">Facebook</p>
              <p className="text-xs text-muted-foreground truncate">Robo Kids Academy</p>
            </div>
          </a>
        </div>

        {aiSettings.adminDiscord && (
          <div className="pt-1">
            <a
              href={aiSettings.adminDiscord.startsWith("http") ? aiSettings.adminDiscord : "#"}
              target={aiSettings.adminDiscord.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300"
            >
              Discord: {aiSettings.adminDiscord}
            </a>
          </div>
        )}
      </div>
    </div>
  );

  if (!isPublic) return content;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2 shrink-0 min-w-0">
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl bg-white border border-border p-1 overflow-hidden shadow-xs shrink-0">
              <img src="/brand-logo.jpeg" alt="TheStandardStudy" className="h-full w-full object-contain" />
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-sm sm:text-base font-extrabold tracking-tight text-foreground font-display whitespace-nowrap truncate">
                TheStandardStudy
              </div>
              <div className="hidden text-[10px] font-medium text-muted-foreground sm:block whitespace-nowrap">
                About Us
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link href="/">
              <Button variant="ghost" size="sm" className="rounded-xl gap-1 px-2 sm:px-3" aria-label="Home">
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Home</span>
              </Button>
            </Link>
            <Link href="/login">
              <Button size="sm" className="rounded-xl gap-1 px-3 sm:px-4 bg-primary text-primary-foreground whitespace-nowrap">
                Sign In
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6 sm:pt-8">
        {content}
      </main>

      <footer className="border-t border-border bg-card mt-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 text-xs text-muted-foreground">
          <span>TheStandardStudy — Founded by Mohammad Isaba</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <Link href="/support" className="hover:text-foreground">Support</Link>
            <Link href="/privacy-policy" className="hover:text-foreground">Privacy Policy</Link>
            <a href={OWNER_WA_LINK} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-600 hover:underline">
              WhatsApp {OWNER_WHATSAPP_DISPLAY}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
