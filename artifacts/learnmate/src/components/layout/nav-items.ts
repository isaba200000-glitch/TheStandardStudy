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
  Target,
  Crown,
  Sparkles,
  Presentation,
  Languages,
  FileText,
  CheckSquare,
  ClipboardCheck,
  UserCog,
  Headphones,
  FileCheck2,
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

/* Streamlined TheStandardStudy academic navigation.
   Zero duplicate planners, zero repeated test entries.
   Past Papers & Mock Exams sit prominently in their own Practice & Papers section.
   Presentations sits in Workspace. Courses stays strictly Courses. */
export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Workspace",
    items: [
      { label: "Home", href: "/dashboard", icon: Home, description: "Your daily study hub", iconColor: "bg-indigo-500" },
      { label: "AI Tutor", href: "/assistant", icon: Sparkles, description: "Plain-English syllabus tutor", iconColor: "bg-violet-500" },
      { label: "Presentations", href: "/presentations", icon: Presentation, description: "Build visual study slide decks", iconColor: "bg-amber-500" },
      { label: "Language Learning", href: "/languages", icon: Languages, description: "CEFR A1–C2 & IELTS practice", iconColor: "bg-emerald-500" },
    ],
  },
  {
    label: "Examinations",
    items: [
      { label: "IGCSE", href: "/igcse", icon: GraduationCap, description: "Cambridge & Edexcel Int. GCSE", iconColor: "bg-emerald-600" },
      { label: "GCSE", href: "/gcse", icon: GraduationCap, description: "AQA, Edexcel, OCR & Eduqas", iconColor: "bg-indigo-600" },
      { label: "A-Level", href: "/alevel", icon: Award, description: "A-Level & IAL learning centre", iconColor: "bg-purple-600" },
      { label: "SSC", href: "/ssc", icon: BookOpen, description: "NCTB SSC English Version", iconColor: "bg-teal-600" },
      { label: "HSC", href: "/hsc", icon: FileSpreadsheet, description: "NCTB HSC English Version", iconColor: "bg-sky-600" },
      { label: "IELTS", href: "/ielts", icon: Headphones, description: "Speaking, Writing, Reading & Listening", iconColor: "bg-teal-600" },
      { label: "SAT", href: "/sat", icon: Target, description: "Digital SAT drills & strategy", iconColor: "bg-indigo-600" },
    ],
  },
  {
    label: "Practice & Papers",
    items: [
      { label: "Past Papers", href: "/past-papers", icon: FileText, description: "Verified board papers & mark schemes", iconColor: "bg-slate-600" },
      { label: "Mock Exams", href: "/mock-exams", icon: FileCheck2, description: "27+ IELTS, 27+ SAT & board mocks", iconColor: "bg-rose-600" },
      { label: "Chapter Mastery", href: "/chapter-mastery", icon: ClipboardCheck, description: "Topic checklists & past-paper drills", iconColor: "bg-emerald-600" },
      { label: "Question Solver", href: "/question-solver", icon: CheckSquare, description: "Attempt-first step-by-step solver", iconColor: "bg-amber-600" },
    ],
  },
  {
    label: "Study Tools",
    items: [
      { label: "Courses", href: "/courses", icon: BookOpen, description: "Enrolled & live teacher courses", iconColor: "bg-teal-600" },
      { label: "Study Planner", href: "/planner", icon: CalendarDays, description: "Your weekly study schedule", iconColor: "bg-orange-500" },
      { label: "Study Resources", href: "/study-materials", icon: FolderOpen, description: "65+ guides, flashcards & AI builder", iconColor: "bg-emerald-600" },
    ],
  },
  {
    label: "Progress & Community",
    items: [
      { label: "Performance", href: "/progress", icon: TrendingUp, description: "Band trajectory, weak spots & PDF report", iconColor: "bg-cyan-500" },
      { label: "Classroom", href: "/classrooms", icon: Users, description: "Batches, live chat & streaks", iconColor: "bg-blue-500" },
      { label: "Focus Studio", href: "/tutor", icon: Timer, description: "Free Pomodoro timer & blocker", iconColor: "bg-indigo-600" },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Premium", href: "/premium", icon: Crown, description: "Plans & credit wallet benefits", iconColor: "bg-amber-500" },
      { label: "Profile & Settings", href: "/profile", icon: UserCog, description: "Student ID, board & preferences", iconColor: "bg-slate-500" },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((s) => s.items);
