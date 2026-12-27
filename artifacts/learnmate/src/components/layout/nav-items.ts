import {
  Home,
  GraduationCap,
  Award,
  BookOpen,
  FileSpreadsheet,
  FolderOpen,
  Users,
  Timer,
  CalendarDays,
  TrendingUp,
  Mic,
  Target,
  Cpu,
  Crown,
  Sparkles,
  Presentation,
  Languages,
  FileText,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
  iconColor: string;
}

export interface NavSection {
  label: string | null;
  items: NavItem[];
}

/* Clearly structured human-friendly navigation sections.
   Super Admin renders strictly for isaba200000@gmail.com only. */
export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Workspace",
    items: [
      { label: "Home", href: "/dashboard", icon: Home, description: "Your daily study hub", iconColor: "bg-indigo-500" },
      { label: "AI Assistant", href: "/assistant", icon: Sparkles, description: "Ask any syllabus question", iconColor: "bg-violet-500" },
      { label: "Presentations", href: "/presentations", icon: Presentation, description: "Gamma-style AI slide maker", iconColor: "bg-amber-500" },
      { label: "Languages", href: "/languages", icon: Languages, description: "Daily Duolingo-style path", iconColor: "bg-emerald-500" },
    ],
  },
  {
    label: "Qualifications",
    items: [
      { label: "IGCSE & GCSE", href: "/igcse", icon: GraduationCap, description: "Cambridge, Edexcel, AQA & OCR", iconColor: "bg-emerald-600" },
      { label: "A-Level", href: "/alevel", icon: Award, description: "A-Level & IAL learning centre", iconColor: "bg-purple-600" },
      { label: "SSC", href: "/ssc", icon: BookOpen, description: "NCTB SSC English Version", iconColor: "bg-teal-600" },
      { label: "HSC", href: "/hsc", icon: FileSpreadsheet, description: "NCTB HSC English Version", iconColor: "bg-sky-600" },
      { label: "Past Papers", href: "/past-papers", icon: FileText, description: "Official links & split PDFs", iconColor: "bg-slate-600" },
    ],
  },
  {
    label: "Courses & Practice",
    items: [
      { label: "IELTS Courses", href: "/ielts", icon: BookOpen, description: "Mocks, AI skills & live teachers", iconColor: "bg-teal-600" },
      { label: "IELTS Speaking", href: "/ielts-speaking", icon: Mic, description: "Voice coach & AI feedback", iconColor: "bg-rose-500" },
      { label: "SAT Courses", href: "/sat", icon: Target, description: "Digital SAT, AI drills & teachers", iconColor: "bg-indigo-600" },
      { label: "Tech Courses", href: "/courses?type=TECH", icon: Cpu, description: "Robo Kids & PDF handbooks", iconColor: "bg-slate-600" },
      { label: "Study Material", href: "/study-materials", icon: FolderOpen, description: "Guides, notes & flashcards", iconColor: "bg-emerald-600" },
    ],
  },
  {
    label: "Progress & Community",
    items: [
      { label: "Classroom", href: "/classrooms", icon: Users, description: "Batches, live chat & streaks", iconColor: "bg-blue-500" },
      { label: "Focus Studio", href: "/tutor", icon: Timer, description: "Deep work timer & shield", iconColor: "bg-indigo-600" },
      { label: "Study Planner", href: "/planner", icon: CalendarDays, description: "Revision schedule & goals", iconColor: "bg-orange-500" },
      { label: "Performance", href: "/progress", icon: TrendingUp, description: "Analytics & weak topics", iconColor: "bg-cyan-500" },
      { label: "Premium", href: "/premium", icon: Crown, description: "Plans & member benefits", iconColor: "bg-amber-500" },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((s) => s.items);
