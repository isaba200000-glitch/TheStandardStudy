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
} from "lucide-react";
import {
  OWNER_CALL_LINK,
  OWNER_FACEBOOK,
  OWNER_INSTAGRAM,
  OWNER_NAME,
  OWNER_WA_LINK,
  OWNER_WHATSAPP_DISPLAY,
  useLearnovaStore,
} from "@/lib/learnova-store";

export default function AboutPage() {
  const { aiSettings } = useLearnovaStore();

  return (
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
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="h-20 w-20 rounded-2xl bg-white border border-border p-2 flex items-center justify-center shadow-sm shrink-0">
                <img src="/brand-logo.jpeg" alt="TheStandardStudy" className="h-full w-full object-contain" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary mb-2">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Official Learning Platform
                </div>
                <h2 className="text-2xl font-extrabold tracking-tight font-display">TheStandardStudy</h2>
                <p className="text-primary font-semibold text-sm mt-0.5">
                  Learn Smarter, Achieve Further
                </p>
                <p className="text-foreground/80 font-medium text-sm">
                  In partnership with Robo Kids Academy
                </p>
              </div>
            </div>

            <p className="text-muted-foreground leading-relaxed">
              TheStandardStudy brings together official exam-board links (Cambridge IGCSE, A-Level, Pearson Edexcel, SSC &amp; HSC English Version), friendly teacher-style AI tutoring, full IELTS mock tests, speaking practice, and structured 4-phase roadmaps in one distraction-free school workspace.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Our mission is to help every student understand topics clearly in plain English — never confused by cluttered menus — while building practical skills in Robotics, Electronics, Python &amp; C++ through Robo Kids Academy.
            </p>

            <div className="flex flex-wrap gap-2.5">
              {[
                { icon: MapPin, text: "Living in Portugal · From Bangladesh" },
                { icon: GraduationCap, text: "Student-Built Academic Platform" },
                { icon: Rocket, text: "CEO & Founder — TheStandardStudy" },
                { icon: Cpu, text: "Co-Founder & CEO — Robo Kids Academy" },
                { icon: Zap, text: "Vice President — Sylhet Club" },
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

          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-border bg-muted/40 shadow-md">
              <div className="aspect-[4/5] w-full overflow-hidden bg-[#132540]">
                <img
                  src="/founder-photo.jpeg"
                  alt="CEO & Founder of TheStandardStudy"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="border-t border-border bg-card px-4 py-3 text-center">
                <div className="text-xs font-bold uppercase tracking-wider text-primary">
                  CEO &amp; Founder
                </div>
                <div className="text-sm font-bold font-display text-foreground mt-0.5">
                  TheStandardStudy &amp; Robo Kids Academy
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* What is TheStandardStudy */}
      <div className="rounded-3xl border border-primary/20 bg-primary/5 p-6 space-y-4">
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
            { icon: Languages, label: "IELTS Speaking Coach", desc: "Interactive voice speaking practice for Part 1, Part 2 & Part 3." },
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
      <div className="rounded-3xl border border-border bg-card p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <Trophy className="h-5 w-5 text-amber-500" />
          </div>
          <h2 className="text-xl font-bold font-display">International Achievements</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4">
            <Award className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-700 dark:text-amber-300">Gold Medal — International Round</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                BYSIS (Bangladesh Youth Scientist & Innovator Society) — International Competition, Malaysia
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-slate-500/10 border border-slate-500/25 p-4">
            <Award className="h-5 w-5 text-slate-500 dark:text-slate-300 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-foreground">Silver Medal — National Round</p>
              <p className="text-sm text-muted-foreground mt-0.5">
                BYSIS — National Round, Bangladesh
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
}
