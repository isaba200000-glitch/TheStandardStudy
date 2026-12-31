import { useEffect, useState } from "react";

/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Unified Client Store (persisted in localStorage)
 * Real business data only:
 *   - Owner / Super Admin: isaba200000@gmail.com (ONLY account with Admin + lifetime Premium)
 *   - Real Owner Contact: +880 1711-388418 (WhatsApp & Call)
 *   - Zero fabricated teacher phone numbers
 *   - Verified official Cambridge CAIE, Pearson Edexcel & NCTB links (Link Only)
 *     plus owner-uploaded licensed PDFs
 * ────────────────────────────────────────────────────────────────────────── */

export const OWNER_EMAIL = "isaba200000@gmail.com";
export const OWNER_EMAILS: ReadonlySet<string> = new Set([
  "isaba200000@gmail.com",
  "monakkanasim@gmail.com",
]);
export const OWNER_NAME = "TheStandardStudy Team";
export const OWNER_WHATSAPP = "+8801711388418";
export const OWNER_WHATSAPP_DISPLAY = "01711388418";
export const OWNER_WA_LINK = "https://wa.me/8801711388418";
export const OWNER_CALL_LINK = "tel:+8801711388418";
export const OWNER_INSTAGRAM =
  "https://www.instagram.com/robo_kids_academy?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==";
export const OWNER_FACEBOOK =
  "https://www.facebook.com/profile.php?id=61584793285272";

export function isOwnerAccount(email?: string | null): boolean {
  return typeof email === "string" && OWNER_EMAILS.has(email.trim().toLowerCase());
}

export type Qualification = "GCSE" | "IGCSE" | "A-Level" | "ICSE" | "SSC" | "HSC" | "SAT" | "IELTS";
export type ExamBoard =
  | "Cambridge CAIE"
  | "Edexcel"
  | "AQA"
  | "OCR"
  | "WJEC Eduqas"
  | "CISCE"
  | "NCTB"
  | "College Board"
  | "British Council / IDP";
export type PaperResourceType =
  | "Question Paper"
  | "Mark Scheme"
  | "Examiner Report"
  | "Specimen Paper"
  | "Revision Notes"
  | "Worked Examples";
export type LicenseStatus = "Authorized" | "Pending Review" | "Link Only" | "Takedown";
export type ListingStatus = "Draft" | "Published" | "Paused" | "Archived";
export type GradeGroup = "Lower Grades" | "Grade 7–9" | "Grade 10–12";

export interface StudentAcademicProfile {
  name: string;
  email: string;
  studentId?: string;
  country: string;
  gradeGroup: GradeGroup;
  gradeYear: string;
  qualification: Qualification;
  examBoard: ExamBoard;
  academicYear: string;
  subjects: string[];
  xp: number;
  streak: number;
  longestStreak?: number;
  lastStudyDate?: string;
  studyHistoryDates?: string[];
  level: number;
  overallProgress: number;
  /** Default is Free for all students; Premium is unlocked only by purchase or owner account. */
  plan: "Free" | "Premium";
  dailyChallengeDone: boolean;
  bookmarkedPaperIds: string[];
  completedPaperIds: string[];
  subjectMastery: { subject: string; percent: number; color: string }[];
  leaderboardOptIn: boolean;
}

export interface PastPaperRecord {
  id: string;
  title: string;
  qualification: Qualification;
  board: ExamBoard;
  syllabusCode: string;
  subject: string;
  session: "Feb/Mar" | "May/Jun" | "Oct/Nov" | "Annual";
  year: number;
  paper: string;
  variant: string;
  resourceType: PaperResourceType;
  tier: "Core" | "Extended" | "Standard" | "Higher" | "Foundation";
  topicMapping: string[];
  pages: number;
  fileSize: string;
  /** Direct local PDF URL or owner-uploaded licensed PDF data URL */
  pdfUrl?: string;
  /** Optional paired Mark Scheme or Question Paper PDF URL for split-screen view */
  matchingPdfUrl?: string;
  /** Optional label for the paired document */
  matchingLabel?: string;
  /** Suggested exam duration in minutes for built-in viewer timer */
  durationMinutes?: number;
  /** Official exam board portal URL for optional external verification */
  officialUrl?: string;
  /** Inline study overview shown in preview modal when no PDF is hosted */
  previewContent: {
    heading: string;
    instructions: string;
    sections: { title: string; body: string; marks?: number }[];
  };
  /** Copyright & permissions tracking */
  source: string;
  licenseStatus: LicenseStatus;
  allowedUse: string;
  attribution: string;
  isTeacherReviewed: boolean;
  uploadedAt: string;
}

export interface RevisionTopic {
  id: string;
  qualification: Qualification;
  board: ExamBoard;
  syllabusCode: string;
  subject: string;
  chapter: string;
  topicTitle: string;
  difficulty: "Beginner" | "Standard" | "Challenging";
  readMinutes: number;
  summary: string;
  keyPoints: string[];
  formulas?: string[];
  derivation?: string[];
  cqBreakdown?: { a: string; b: string; c: string; d: string };
  commonPitfalls?: string[];
  workedExample: {
    question: string;
    steps: string[];
    answer: string;
  };
  examTip: string;
  isTeacherReviewed: boolean;
}

export interface TeacherCourseListing {
  id: string;
  teacherName: string;
  qualifications: string;
  bio: string;
  courseType: "SAT" | "IELTS";
  title: string;
  description: string;
  level: string;
  deliveryMode: "Live Online" | "Hybrid" | "In-Person";
  schedule: string;
  duration: string;
  nextSessionDate: string;
  nextSessionMonth: string;
  nextSessionDay: string;
  enrolmentFee: number;
  currency: string;
  feeNotes: string;
  whatsappNumber: string;
  callNumber: string;
  status: ListingStatus;
  lastVerified: string;
}

export interface SyllabusFlashcard {
  id: string;
  front: string;
  back: string;
  topic: string;
  hint?: string;
}

export interface SyllabusFlashcardDeck {
  id: string;
  title: string;
  qualification: string;
  subject: string;
  syllabusCode: string;
  description: string;
  cards: SyllabusFlashcard[];
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface AdminAiSettings {
  aiTutorEnabled: boolean;
  questionSolverEnabled: boolean;
  voiceModeEnabled: boolean;
  syllabusGroundingStrict: boolean;
  activeModel: string;
  freeDailyAiLimit: number;
  showAiDisclaimer: boolean;
  maintenanceNotice: string;
  adminDiscord: string;
  ownerEmail: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
  href?: string;
}

export interface FocusShieldSettings {
  blockedSites: string[];
  alarmSoundEnabled: boolean;
  distractionMode: boolean;
}

export interface SyllabusQuizAttempt {
  id: string;
  board: string;
  qualification: string;
  syllabusCode: string;
  subject: string;
  difficulty: "Standard" | "Extended" | "Hard";
  totalQuestions: number;
  correctAnswers: number;
  scorePercent: number;
  xpEarned: number;
  missedTopics: string[];
  completedAt: string;
}

export interface StudyFriend {
  id: string;
  name: string;
  email: string;
  friendCode: string;
  xp: number;
  streak: number;
  papersDone: number;
  avgQuizScore: number;
  addedAt: string;
}

export interface ClassroomMember {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Student";
  xp: number;
  streak: number;
  papersDone: number;
  avgQuizScore: number;
  isCurrentUser?: boolean;
}

export interface ClassroomBatch {
  id: string;
  name: string;
  qualification: string;
  subject: string;
  batchCode: string;
  description: string;
  createdBy: string;
  createdAt: string;
  members: ClassroomMember[];
}

export interface PaidTechCourse {
  id: string;
  title: string;
  track: "Robotics" | "Electronics" | "Python" | "C++";
  format: "PDF Handbook" | "Written Course + PDF";
  level: "Beginner Friendly" | "Beginner → Pro" | "Intermediate → Pro" | "Pro Mastery";
  priceBdt: number;
  priceUsd: number;
  pages: number;
  pdfUrl: string;
  chapters: string[];
  summary: string;
  sampleExcerpt: string;
  highlights: string[];
}

export interface LearnovaState {
  profile: StudentAcademicProfile;
  papers: PastPaperRecord[];
  revisionTopics: RevisionTopic[];
  teacherListings: TeacherCourseListing[];
  techCourses: PaidTechCourse[];
  purchasedCourseIds: string[];
  flashcardDecks: SyllabusFlashcardDeck[];
  masteredCardIds: string[];
  masteredNoteIds: string[];
  quizHistory: SyllabusQuizAttempt[];
  friends: StudyFriend[];
  classrooms: ClassroomBatch[];
  focusShield: FocusShieldSettings;
  auditLogs: AuditLogEntry[];
  aiSettings: AdminAiSettings;
  notifications: AppNotification[];
  isAdminUnlocked: boolean;
}

const STORAGE_KEY = "learnova_ai_unified_store_v5";

export const DEFAULT_PAID_TECH_COURSES: PaidTechCourse[] = [
  {
    id: "tech-pdf-robotics",
    title: "Beginner Robotics Engineering Handbook (34 Pages)",
    track: "Robotics",
    format: "Written Course + PDF",
    level: "Beginner Friendly",
    priceBdt: 490,
    priceUsd: 5,
    pages: 34,
    pdfUrl: "/courses/robotics-beginner-course.pdf",
    summary:
      "A gentle, zero-experience guide explaining Sense → Think → Act, motors, batteries, chassis balance, beginner Arduino code, ultrasonic & IR sensors, and simple robot builds. Ready for advanced bots? Continue at Robo Kids Academy!",
    chapters: [
      "Module 1 — Meet Robotics: Everyday Bots, Safety Habits & Starter Kit",
      "Module 2 — Bodies, Geared Motors, Differential Drive, Servos & Drivers",
      "Module 3 — Robot Brains & Simple Arduino Code (setup, loop, if/else, PWM)",
      "Module 4 — Sensors: Ultrasonic, IR Line Followers, LDR, Buttons & LEDs",
      "Module 5 — 3 Beginner Build Plans, Quiz (10 Qs) & Robo Kids Academy Next Level",
    ],
    sampleExcerpt:
      "Sense → Think → Act: Every robot senses its world (ultrasonic eyes / IR sensors), thinks with a controller (Arduino), and acts with motors or servos. Tip: Lift wheels off the table on your very first power-up test!",
    highlights: [
      "34-page printable beginner PDF delivered instantly after purchase",
      "Plain-English analogies, wiring maps & Arduino mini-snippets",
      "Includes 10-question quiz + Robo Kids Academy Pro upgrade path",
    ],
  },
  {
    id: "tech-pdf-electronics",
    title: "Beginner Electronics & Circuits Handbook (32 Pages)",
    track: "Electronics",
    format: "PDF Handbook",
    level: "Beginner Friendly",
    priceBdt: 390,
    priceUsd: 4,
    pages: 32,
    pdfUrl: "/courses/electronics-beginner-course.pdf",
    summary:
      "Learn voltage, current, resistance, Ohm's Law without scary math, breadboards, LEDs, switches, diodes, capacitors, transistors, multimeters, and 3 beginner circuits. Advance to PCB design & ESP32 IoT at Robo Kids Academy!",
    chapters: [
      "Module 1 — Electricity Made Simple: Loops, Voltage, Current, Resistance & Safety",
      "Module 2 — Breadboards & Core Parts: LEDs, Buttons, Pots, Diodes & Transistors",
      "Module 3 — Reading Basic Schematics, Digital Multimeter & Color-Coding",
      "Module 4 — 3 Hands-On Builds, Soldering Preview, Quiz (10 Qs) & Troubleshooting",
      "Graduation — Pathway to ESP32 IoT & PCB Design at Robo Kids Academy",
    ],
    sampleExcerpt:
      "Ohm's Law Made Easy: V = I × R. To protect a standard red LED (2 V, 15 mA) on a 5 V supply: R = (5 − 2) / 0.015 = 200 Ω → pick the standard 220 Ω resistor!",
    highlights: [
      "32-page easy beginner PDF unlocked automatically on checkout",
      "3 safe breadboard circuits + troubleshooting chart",
      "Direct pathway to Robo Kids Academy electronics & PCB labs",
    ],
  },
  {
    id: "tech-pdf-python",
    title: "Beginner Python Programming Handbook (34 Pages)",
    track: "Python",
    format: "Written Course + PDF",
    level: "Beginner Friendly",
    priceBdt: 490,
    priceUsd: 5,
    pages: 34,
    pdfUrl: "/courses/python-beginner-course.pdf",
    summary:
      "Start coding from zero with clear, plain-English Python lessons: print, variables, input, if/else, loops, lists, dictionaries, functions, files, mini-games, and simple debugging. Ready for advanced coding? Continue at Robo Kids Academy!",
    chapters: [
      "Module 1 — Hello Python: Setup, print(), Variables, Data Types & Input",
      "Module 2 — Thinking in Logic: Comparisons, if/elif/else & While/For Loops",
      "Module 3 — Organising Data: Lists, Tuples, Dictionaries & Strings",
      "Module 4 — Clean Code: Functions, Modules, Files & Safe Error Handling",
      "Graduation — 3 Beginner Mini-Projects, 10-Q Quiz & Robo Kids Academy Pro Track",
    ],
    sampleExcerpt:
      "name = input('What is your name? ')\nprint('Welcome to Python,', name)\n# Tip: Keep lines inside if/for indented by 4 spaces so Python knows what belongs together!",
    highlights: [
      "34-page beginner-friendly PDF delivered automatically after purchase",
      "Copy-ready code blocks, plain analogies & 3 mini-projects",
      "Includes 10-question quiz + Robo Kids Academy Pro upgrade path",
    ],
  },
  {
    id: "tech-pdf-cpp",
    title: "Beginner C++ Programming Handbook (33 Pages)",
    track: "C++",
    format: "Written Course + PDF",
    level: "Beginner Friendly",
    priceBdt: 520,
    priceUsd: 5,
    pages: 33,
    pdfUrl: "/courses/cpp-beginner-course.pdf",
    summary:
      "A gentle, zero-confusion introduction to C++: cout/cin, data types, conditions, loops, arrays, functions, strings, pointers explained simply, structs, and problem-solving for competitions & Arduino robotics. Advance at Robo Kids Academy!",
    chapters: [
      "Module 1 — First C++ Program: #include, main(), cout, cin & Variables",
      "Module 2 — Decisions & Repetition: if/else, switch, for, while & Nested Loops",
      "Module 3 — Data Containers: Arrays, Strings, Vectors & Simple Sorting",
      "Module 4 — Building Blocks: Functions, References, Pointers & Structs",
      "Graduation — 3 Starter Projects, 10-Q Quiz & Robo Kids Academy Competitive Track",
    ],
    sampleExcerpt:
      "#include <iostream>\nusing namespace std;\nint main() {\n  cout << \"Hello, C++!\" << endl;\n  return 0;\n}",
    highlights: [
      "33-page easy beginner PDF unlocked automatically on checkout",
      "Great foundation for Robotics (Arduino), CS exams & olympiads",
      "Direct pathway to advanced mentorship at Robo Kids Academy",
    ],
  },
];

export function generateBatchCode(prefix = "LRN"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

export const DEFAULT_BLOCKED_SITES = [
  "instagram.com",
  "youtube.com",
  "facebook.com",
  "tiktok.com",
  "snapchat.com",
  "x.com",
];

export const DEFAULT_FLASHCARD_DECKS: SyllabusFlashcardDeck[] = [
  {
    id: "deck-igcse-0625-physics",
    title: "IGCSE Physics — Forces & Electricity",
    qualification: "IGCSE",
    subject: "Physics",
    syllabusCode: "0625",
    description: "High-yield syllabus definitions, equations, and exact mark-scheme phrases.",
    cards: [
      {
        id: "p0625-1",
        topic: "Forces & Motion",
        front: "State Newton's Second Law equation and define each symbol with SI units.",
        back: "F = m × a\n• F: resultant force in newtons (N)\n• m: mass in kilograms (kg)\n• a: acceleration in m/s²",
        hint: "Force equals mass times...",
      },
      {
        id: "p0625-2",
        topic: "Terminal Velocity",
        front: "Why does a skydiver reach terminal velocity before opening the parachute?",
        back: "As speed increases, air resistance (drag) increases. Eventually upward drag equals downward weight, so resultant force is zero and acceleration becomes zero (constant speed).",
        hint: "Compare drag and weight.",
      },
      {
        id: "p0625-3",
        topic: "Electricity",
        front: "Give the combined resistance formula for two resistors R₁ and R₂ in parallel.",
        back: "1/R_total = 1/R₁ + 1/R₂  (or R_total = (R₁ × R₂) / (R₁ + R₂)).\nCombined resistance is always smaller than the smallest branch resistor.",
      },
      {
        id: "p0625-4",
        topic: "Energy Transfer",
        front: "Write the equation linking electrical energy, voltage, current, and time.",
        back: "E = V × I × t\nRemember: convert time from minutes to seconds before substituting!",
      },
      {
        id: "p0625-5",
        topic: "Waves",
        front: "State Snell's Law and the critical angle equation.",
        back: "n = sin(i) / sin(r)\nsin(c) = 1 / n  (for light going from a denser medium into air).",
      },
    ],
  },
  {
    id: "deck-igcse-0580-maths",
    title: "IGCSE Mathematics — Algebra & Geometry",
    qualification: "IGCSE",
    subject: "Mathematics",
    syllabusCode: "0580",
    description: "Core formulas to recall instantly for Paper 2 and Paper 4.",
    cards: [
      {
        id: "m0580-1",
        topic: "Quadratics",
        front: "State the Quadratic Formula for ax² + bx + c = 0.",
        back: "x = (−b ± √(b² − 4ac)) / (2a)\nAlways write the unsimplified substitution first to secure method marks (M1).",
      },
      {
        id: "m0580-2",
        topic: "Trigonometry",
        front: "State the Cosine Rule to find an unknown side a.",
        back: "a² = b² + c² − 2bc cos(A)\nUse when you know two sides and the included angle (SAS).",
      },
      {
        id: "m0580-3",
        topic: "Trigonometry",
        front: "State the Sine Rule.",
        back: "a / sin(A) = b / sin(B) = c / sin(C)\nUse when you know a matching side-angle pair.",
      },
      {
        id: "m0580-4",
        topic: "Mensuration",
        front: "What is the volume of a sphere and a cone?",
        back: "• Sphere: V = (4/3)πr³\n• Cone: V = (1/3)πr²h",
      },
    ],
  },
  {
    id: "deck-igcse-0620-chem",
    title: "IGCSE Chemistry — Stoichiometry & Organic",
    qualification: "IGCSE",
    subject: "Chemistry",
    syllabusCode: "0620",
    description: "Essential mole triangles and functional group tests.",
    cards: [
      {
        id: "c0620-1",
        topic: "Moles",
        front: "Give the three essential mole formulas for solids, solutions, and gases (at r.t.p.).",
        back: "• Solids: n = mass / Mr\n• Solutions: n = c × V (with V in dm³ = cm³ / 1000)\n• Gases at r.t.p.: n = V / 24 dm³",
      },
      {
        id: "c0620-2",
        topic: "Organic Chemistry",
        front: "How do you test for an alkene (C=C double bond)?",
        back: "Shake with aqueous bromine water. Alkenes decolourise bromine water from orange-brown to colourless; alkanes show no colour change.",
      },
      {
        id: "c0620-3",
        topic: "Electrolysis",
        front: "Which electrode is positive and what happens there?",
        back: "The ANODE is positive (+). Negative ions (anions) move to the anode and lose electrons (Oxidation — OIL).",
      },
    ],
  },
  {
    id: "deck-alevel-9702",
    title: "A-Level Physics — Kinematics & Circuits",
    qualification: "A-Level",
    subject: "Physics",
    syllabusCode: "9702",
    description: "Rapid-recall definitions and derivations for AS Paper 2.",
    cards: [
      {
        id: "a9702-1",
        topic: "Kinematics",
        front: "State all 4 SUVAT equations for constant acceleration.",
        back: "1. v = u + at\n2. s = ut + ½at²\n3. s = ½(u + v)t\n4. v² = u² + 2as",
      },
      {
        id: "a9702-2",
        topic: "Electricity",
        front: "Define electromotive force (e.m.f.) vs potential difference (p.d.).",
        back: "• e.m.f.: energy transferred from chemical/other to electrical per unit charge (W/Q).\n• p.d.: energy transferred from electrical to other forms per unit charge.",
      },
      {
        id: "a9702-3",
        topic: "Kirchhoff's Laws",
        front: "State Kirchhoff's First and Second Laws.",
        back: "• 1st Law: Sum of currents entering a junction = sum leaving (conservation of charge).\n• 2nd Law: In any closed loop, sum of e.m.f.s = sum of p.d.s (conservation of energy).",
      },
    ],
  },
  {
    id: "deck-robokids-stem",
    title: "Robo Kids — Robotics, Electronics & ML",
    qualification: "STEM",
    subject: "Robotics & AI",
    syllabusCode: "RKA-PRO",
    description: "Core concepts from Beginner to Pro tracks at Robo Kids Academy.",
    cards: [
      {
        id: "rka-1",
        topic: "Electronics",
        front: "State Ohm's Law and how to choose a resistor for an LED on a 5V Arduino pin.",
        back: "V = I × R. For a 2V LED at 15mA: R = (5 − 2) / 0.015 = 200 Ω (use 220 Ω standard).",
      },
      {
        id: "rka-2",
        topic: "Robotics",
        front: "How does an ultrasonic sensor (HC-SR04) measure distance?",
        back: "Distance = (speed of sound × echo pulse time) / 2. Divided by 2 because the sound wave travels to the object and back.",
      },
      {
        id: "rka-3",
        topic: "Python",
        front: "In Python, what is the difference between a list and a dictionary?",
        back: "• List: ordered items accessed by number index (e.g., scores[0]).\n• Dictionary: key-value pairs accessed by name (e.g., student['age']).",
      },
      {
        id: "rka-4",
        topic: "C++",
        front: "Why does every standard C++ program start inside int main()?",
        back: "main() is the entry point where execution begins. Returning 0 tells the operating system the program finished cleanly without errors.",
      },
    ],
  },
];

export const DEFAULT_STATE: LearnovaState = {
  profile: {
    name: "Student",
    email: "",
    country: "Bangladesh",
    gradeGroup: "Grade 10–12",
    gradeYear: "Grade 11",
    qualification: "IGCSE",
    examBoard: "Cambridge CAIE",
    academicYear: "2026–2027",
    subjects: ["Mathematics", "Physics", "Chemistry", "Biology", "English", "Computer Science"],
    xp: 0,
    streak: 0,
    longestStreak: 0,
    studyHistoryDates: [],
    level: 1,
    overallProgress: 0,
    plan: "Free",
    dailyChallengeDone: false,
    bookmarkedPaperIds: [],
    completedPaperIds: [],
    subjectMastery: [
      { subject: "Mathematics", percent: 0, color: "#3b82f6" },
      { subject: "English", percent: 0, color: "#0ea5e9" },
      { subject: "Science", percent: 0, color: "#8b5cf6" },
      { subject: "History", percent: 0, color: "#f59e0b" },
    ],
    leaderboardOptIn: true,
  },
  papers: [
    /* ── Embedded Multi-Page Exam-Format PDFs: Cambridge IGCSE (QP + MS paired) ── */
    {
      id: "pdf-igcse-0625-p4-qp",
      title: "IGCSE Physics (0625) — Paper 4 Extended Theory (Question Paper)",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0625",
      subject: "Physics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 4",
      variant: "41 (Practice)",
      resourceType: "Question Paper",
      tier: "Extended",
      topicMapping: [
        "Kinematics & Momentum",
        "Thermal Physics & Latent Heat",
        "Snell's Law & TIR",
        "Potential Dividers",
        "Transformers",
        "Half-Life",
      ],
      pages: 2,
      fileSize: "11.0 KB",
      pdfUrl: "/papers/igcse-physics-0625-p4-qp.pdf",
      matchingPdfUrl: "/papers/igcse-physics-0625-p4-ms.pdf",
      matchingLabel: "Paper 4 Mark Scheme",
      durationMinutes: 75,
      officialUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-physics-0625/",
      source: "TheStandardStudy Exam-Format Practice PDF (0625 syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split QP/MS view, and student download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, 0625 syllabus-aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "IGCSE Physics (0625) — Paper 4 Structured",
        instructions: "Open directly inside the PDF viewer or switch to Split View to compare with the paired Mark Scheme.",
        sections: [
          {
            title: "Question Coverage (80 Marks)",
            body: "Q1 Kinematics & Terminal Velocity · Q2 Thermal & Latent Heat · Q3 Waves & TIR · Q4 Electricity & Dividers · Q5 Transformers · Q6 Radioactivity",
            marks: 80,
          },
        ],
      },
    },
    {
      id: "pdf-igcse-0625-p4-ms",
      title: "IGCSE Physics (0625) — Paper 4 Mark Scheme [M1]/[A1]/[B1]",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0625",
      subject: "Physics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 4",
      variant: "41 MS",
      resourceType: "Mark Scheme",
      tier: "Extended",
      topicMapping: ["Marking Points", "Kinematics", "Thermal Physics", "Optics", "Electricity"],
      pages: 2,
      fileSize: "8.7 KB",
      pdfUrl: "/papers/igcse-physics-0625-p4-ms.pdf",
      matchingPdfUrl: "/papers/igcse-physics-0625-p4-qp.pdf",
      matchingLabel: "Paper 4 Question Paper",
      durationMinutes: 45,
      source: "TheStandardStudy Exam-Format Mark Scheme (0625 syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "IGCSE Physics (0625) — Paper 4 Mark Scheme",
        instructions: "Every numerical step shows explicit [M1] method, [A1] accuracy, and [B1] independent marks.",
        sections: [
          {
            title: "Complete Worked Marking Points",
            body: "Covers Q1 through Q6 with examiner traps and SI unit reminders.",
            marks: 80,
          },
        ],
      },
    },
    {
      id: "pdf-igcse-0580-p4-qp",
      title: "IGCSE Mathematics (0580) — Paper 4 Extended (Question Paper)",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0580",
      subject: "Mathematics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 4",
      variant: "42 (Practice)",
      resourceType: "Question Paper",
      tier: "Extended",
      topicMapping: [
        "Quadratics & Fractions",
        "Sine/Cosine Rule & 3D",
        "Vector Proofs",
        "Differentiation & Turning Points",
        "Probability & Mensuration",
      ],
      pages: 2,
      fileSize: "7.8 KB",
      pdfUrl: "/papers/igcse-math-0580-p4-qp.pdf",
      matchingPdfUrl: "/papers/igcse-math-0580-p4-ms.pdf",
      matchingLabel: "Paper 4 Mark Scheme",
      durationMinutes: 150,
      officialUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-mathematics-0580/",
      source: "TheStandardStudy Exam-Format Practice PDF (0580 syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and student download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, 0580 syllabus-aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "IGCSE Mathematics (0580) — Paper 4 Extended",
        instructions: "Electronic calculator permitted. Show all algebraic working for method marks.",
        sections: [
          {
            title: "Full Extended Paper (80 Marks)",
            body: "Q1 Algebra · Q2 3D Trigonometry & Bearings · Q3 Vectors · Q4 Calculus · Q5 Probability & Mensuration",
            marks: 80,
          },
        ],
      },
    },
    {
      id: "pdf-igcse-0580-p4-ms",
      title: "IGCSE Mathematics (0580) — Paper 4 Worked Mark Scheme",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0580",
      subject: "Mathematics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 4",
      variant: "42 MS",
      resourceType: "Mark Scheme",
      tier: "Extended",
      topicMapping: ["Algebra", "Trigonometry", "Vectors", "Calculus", "Probability"],
      pages: 1,
      fileSize: "6.2 KB",
      pdfUrl: "/papers/igcse-math-0580-p4-ms.pdf",
      matchingPdfUrl: "/papers/igcse-math-0580-p4-qp.pdf",
      matchingLabel: "Paper 4 Question Paper",
      durationMinutes: 45,
      source: "TheStandardStudy Exam-Format Mark Scheme (0580 syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "IGCSE Mathematics (0580) — Paper 4 Mark Scheme",
        instructions: "Includes exact [M1]/[A1] marking lines and common sign errors.",
        sections: [{ title: "Q1–Q5 Full Solutions", body: "Complete step-by-step Extended solutions.", marks: 80 }],
      },
    },
    {
      id: "pdf-igcse-0620-p4-qp",
      title: "IGCSE Chemistry (0620) — Paper 4 Extended Theory (Question Paper)",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0620",
      subject: "Chemistry",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 4",
      variant: "41 (Practice)",
      resourceType: "Question Paper",
      tier: "Extended",
      topicMapping: ["Titration & Moles", "Electrolysis Half-Equations", "Haber Process", "Organic Polymerisation"],
      pages: 2,
      fileSize: "7.2 KB",
      pdfUrl: "/papers/igcse-chem-0620-p4-qp.pdf",
      matchingPdfUrl: "/papers/igcse-chem-0620-p4-ms.pdf",
      matchingLabel: "Paper 4 Mark Scheme",
      durationMinutes: 75,
      officialUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-chemistry-0620/",
      source: "TheStandardStudy Exam-Format Practice PDF (0620 syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, 0620 syllabus-aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "IGCSE Chemistry (0620) — Paper 4 Structured",
        instructions: "Use Ar values stated inside the paper. Include state symbols where requested.",
        sections: [{ title: "Full Theory Paper (60 Marks)", body: "Stoichiometry · Electrolysis · Energetics & Equilibria · Organic", marks: 60 }],
      },
    },
    {
      id: "pdf-igcse-0620-p4-ms",
      title: "IGCSE Chemistry (0620) — Paper 4 Mark Scheme & Equations",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0620",
      subject: "Chemistry",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 4",
      variant: "41 MS",
      resourceType: "Mark Scheme",
      tier: "Extended",
      topicMapping: ["Balanced Equations", "Moles", "Half-Equations", "Organic Chemistry"],
      pages: 1,
      fileSize: "5.4 KB",
      pdfUrl: "/papers/igcse-chem-0620-p4-ms.pdf",
      matchingPdfUrl: "/papers/igcse-chem-0620-p4-qp.pdf",
      matchingLabel: "Paper 4 Question Paper",
      durationMinutes: 40,
      source: "TheStandardStudy Exam-Format Mark Scheme (0620 syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "IGCSE Chemistry (0620) — Paper 4 Mark Scheme",
        instructions: "Check every ionic half-equation charge balance carefully.",
        sections: [{ title: "Q1–Q4 Marking Key", body: "Includes mole conversions and equilibrium explanations.", marks: 60 }],
      },
    },

    /* ── Embedded Multi-Page Exam-Format PDFs: Pearson Edexcel IGCSE (9–1) ── */
    {
      id: "pdf-edexcel-4ph1-1p-qp",
      title: "Edexcel IGCSE Physics (4PH1) — Paper 1P (Question Paper)",
      qualification: "IGCSE",
      board: "Edexcel",
      syllabusCode: "4PH1",
      subject: "Physics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 1P",
      variant: "Higher (Practice)",
      resourceType: "Question Paper",
      tier: "Higher",
      topicMapping: [
        "Stopping Distance & Momentum",
        "Mains Electricity & Charge",
        "Refraction & Radioactivity",
        "Astrophysics & Orbital Speed",
      ],
      pages: 2,
      fileSize: "8.3 KB",
      pdfUrl: "/papers/edexcel-igcse-4ph1-1p-qp.pdf",
      matchingPdfUrl: "/papers/edexcel-igcse-4ph1-1p-ms.pdf",
      matchingLabel: "Edexcel 4PH1 Mark Scheme",
      durationMinutes: 120,
      officialUrl:
        "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
      source: "TheStandardStudy Exam-Format Practice PDF (Edexcel 4PH1 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split QP/MS view, and student download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, 4PH1 syllabus-aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "Edexcel IGCSE Physics (4PH1) — Paper 1P",
        instructions: "Open directly inside the PDF viewer or switch to Split View for the paired Mark Scheme.",
        sections: [{ title: "Full 4PH1 Format Paper", body: "Forces · Electricity · Waves & Nuclear · Astrophysics", marks: 60 }],
      },
    },
    {
      id: "pdf-edexcel-4ph1-1p-ms",
      title: "Edexcel IGCSE Physics (4PH1) — Paper 1P Mark Scheme",
      qualification: "IGCSE",
      board: "Edexcel",
      syllabusCode: "4PH1",
      subject: "Physics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 1P",
      variant: "1P MS",
      resourceType: "Mark Scheme",
      tier: "Higher",
      topicMapping: ["Marking Points", "Stopping Distance", "Circuits", "Nuclear Decay", "Orbital Speed"],
      pages: 1,
      fileSize: "6.3 KB",
      pdfUrl: "/papers/edexcel-igcse-4ph1-1p-ms.pdf",
      matchingPdfUrl: "/papers/edexcel-igcse-4ph1-1p-qp.pdf",
      matchingLabel: "Edexcel 4PH1 Question Paper",
      durationMinutes: 45,
      source: "TheStandardStudy Exam-Format Mark Scheme (Edexcel 4PH1 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "Edexcel IGCSE Physics (4PH1) — Paper 1P MS",
        instructions: "Complete worked marking points with [M1]/[A1]/[B1].",
        sections: [{ title: "Q1–Q4 Marking Points", body: "Full numerical & theory solutions.", marks: 60 }],
      },
    },
    {
      id: "pdf-edexcel-4ma1-2h-qp",
      title: "Edexcel IGCSE Mathematics A (4MA1) — Paper 2H Higher (QP)",
      qualification: "IGCSE",
      board: "Edexcel",
      syllabusCode: "4MA1",
      subject: "Mathematics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 2H",
      variant: "Higher (Practice)",
      resourceType: "Question Paper",
      tier: "Higher",
      topicMapping: [
        "Algebraic Fractions & Surds",
        "Kinematics Differentiation",
        "Circle Theorems & Cosine Rule",
        "Probability & Vectors",
      ],
      pages: 1,
      fileSize: "6.2 KB",
      pdfUrl: "/papers/edexcel-igcse-4ma1-2h-qp.pdf",
      matchingPdfUrl: "/papers/edexcel-igcse-4ma1-2h-ms.pdf",
      matchingLabel: "Edexcel 4MA1 Mark Scheme",
      durationMinutes: 120,
      officialUrl:
        "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
      source: "TheStandardStudy Exam-Format Practice PDF (Edexcel 4MA1 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split QP/MS view, and student download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, 4MA1 syllabus-aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "Edexcel IGCSE Mathematics A (4MA1) — Paper 2H",
        instructions: "Higher tier calculator paper with full algebraic proof requirements.",
        sections: [{ title: "Full 4MA1 Higher Paper", body: "Algebra · Kinematics Calculus · Geometry · Vectors", marks: 70 }],
      },
    },
    {
      id: "pdf-edexcel-4ma1-2h-ms",
      title: "Edexcel IGCSE Mathematics A (4MA1) — Paper 2H Mark Scheme",
      qualification: "IGCSE",
      board: "Edexcel",
      syllabusCode: "4MA1",
      subject: "Mathematics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 2H",
      variant: "2H MS",
      resourceType: "Mark Scheme",
      tier: "Higher",
      topicMapping: ["Surds", "Differentiation", "Circle Theorems", "Vectors"],
      pages: 1,
      fileSize: "5.6 KB",
      pdfUrl: "/papers/edexcel-igcse-4ma1-2h-ms.pdf",
      matchingPdfUrl: "/papers/edexcel-igcse-4ma1-2h-qp.pdf",
      matchingLabel: "Edexcel 4MA1 Question Paper",
      durationMinutes: 45,
      source: "TheStandardStudy Exam-Format Mark Scheme (Edexcel 4MA1 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "Edexcel IGCSE Mathematics A (4MA1) — Paper 2H MS",
        instructions: "Full step-by-step Higher Tier marking key.",
        sections: [{ title: "Q1–Q4 Worked Solutions", body: "Complete vector proofs and turning-point distance math.", marks: 70 }],
      },
    },
    {
      id: "pdf-edexcel-4ch1-1c-qp",
      title: "Edexcel IGCSE Chemistry (4CH1) — Paper 1C Theory (QP)",
      qualification: "IGCSE",
      board: "Edexcel",
      syllabusCode: "4CH1",
      subject: "Chemistry",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 1C",
      variant: "1C (Practice)",
      resourceType: "Question Paper",
      tier: "Higher",
      topicMapping: ["Ionic & Covalent Bonding", "Empirical Formula & Moles", "Bond Energies & Rates", "Organic Tests"],
      pages: 1,
      fileSize: "4.9 KB",
      pdfUrl: "/papers/edexcel-igcse-4ch1-1c-qp.pdf",
      matchingPdfUrl: "/papers/edexcel-igcse-4ch1-1c-ms.pdf",
      matchingLabel: "Edexcel 4CH1 Mark Scheme",
      durationMinutes: 120,
      officialUrl:
        "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
      source: "TheStandardStudy Exam-Format Practice PDF (Edexcel 4CH1 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, 4CH1 syllabus-aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "Edexcel IGCSE Chemistry (4CH1) — Paper 1C",
        instructions: "Show all mole ratios and enthalpy sign conventions.",
        sections: [{ title: "Full 4CH1 Paper", body: "Bonding · Stoichiometry · Energetics · Organic Chemistry", marks: 50 }],
      },
    },
    {
      id: "pdf-edexcel-4ch1-1c-ms",
      title: "Edexcel IGCSE Chemistry (4CH1) — Paper 1C Mark Scheme",
      qualification: "IGCSE",
      board: "Edexcel",
      syllabusCode: "4CH1",
      subject: "Chemistry",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 1C",
      variant: "1C MS",
      resourceType: "Mark Scheme",
      tier: "Higher",
      topicMapping: ["Dot-Cross Bonding", "Moles", "Delta H Bond Energies", "Alkene Test"],
      pages: 1,
      fileSize: "4.7 KB",
      pdfUrl: "/papers/edexcel-igcse-4ch1-1c-ms.pdf",
      matchingPdfUrl: "/papers/edexcel-igcse-4ch1-1c-qp.pdf",
      matchingLabel: "Edexcel 4CH1 Question Paper",
      durationMinutes: 40,
      source: "TheStandardStudy Exam-Format Mark Scheme (Edexcel 4CH1 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "Edexcel IGCSE Chemistry (4CH1) — Paper 1C MS",
        instructions: "Complete marking points and balanced equations.",
        sections: [{ title: "Q1–Q3 Marking Points", body: "Bonding, stoichiometry, and energetics derivations.", marks: 50 }],
      },
    },

    /* ── Embedded Exam-Format PDFs: GCSE (9-1) Higher Tier ── */
    {
      id: "pdf-gcse-1ma1-2h-qp",
      title: "GCSE Mathematics (1MA1) — Higher Paper 2 Calculator (QP)",
      qualification: "GCSE",
      board: "Edexcel",
      syllabusCode: "1MA1",
      subject: "Mathematics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 2H",
      variant: "Higher Calc",
      resourceType: "Question Paper",
      tier: "Higher",
      topicMapping: ["Algebraic Fractions", "Surds", "Circle Theorems", "3D Trigonometry", "Bounds", "Vectors"],
      pages: 1,
      fileSize: "5.2 KB",
      pdfUrl: "/papers/gcse-math-1ma1-2h-qp.pdf",
      matchingPdfUrl: "/papers/gcse-math-1ma1-2h-ms.pdf",
      matchingLabel: "GCSE 1MA1-2H Mark Scheme",
      durationMinutes: 90,
      officialUrl:
        "https://qualifications.pearson.com/en/qualifications/edexcel-gcses/mathematics-2015.html",
      source: "TheStandardStudy Exam-Format Practice PDF (GCSE 1MA1 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, GCSE 1MA1 aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "GCSE Mathematics (1MA1) — Higher Paper 2",
        instructions: "Calculator permitted. Show every algebraic step and geometric justification.",
        sections: [{ title: "Full 80-Mark Paper", body: "Algebra · Circle Theorems · 3D Trig · Bounds · Vectors", marks: 80 }],
      },
    },
    {
      id: "pdf-gcse-1ma1-2h-ms",
      title: "GCSE Mathematics (1MA1) — Higher Paper 2 Mark Scheme",
      qualification: "GCSE",
      board: "Edexcel",
      syllabusCode: "1MA1",
      subject: "Mathematics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 2H",
      variant: "2H MS",
      resourceType: "Mark Scheme",
      tier: "Higher",
      topicMapping: ["Worked Marking Points", "Method Marks [M1]", "Geometric Reasons [B1]"],
      pages: 1,
      fileSize: "4.3 KB",
      pdfUrl: "/papers/gcse-math-1ma1-2h-ms.pdf",
      matchingPdfUrl: "/papers/gcse-math-1ma1-2h-qp.pdf",
      matchingLabel: "GCSE 1MA1-2H Question Paper",
      durationMinutes: 45,
      source: "TheStandardStudy Exam-Format Mark Scheme (GCSE 1MA1 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "GCSE Mathematics (1MA1) — Higher Paper 2 MS",
        instructions: "Full step-by-step [M1]/[A1]/[B1] mark breakdown.",
        sections: [{ title: "Q1–Q4 Solutions", body: "Algebra, circle theorems, bounds, and vector proofs.", marks: 80 }],
      },
    },
    {
      id: "pdf-gcse-8463-1h-qp",
      title: "GCSE Physics (8463) — Higher Paper 1 (QP)",
      qualification: "GCSE",
      board: "AQA",
      syllabusCode: "8463",
      subject: "Physics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 1H",
      variant: "Higher Separate",
      resourceType: "Question Paper",
      tier: "Higher",
      topicMapping: ["Specific Heat Capacity", "National Grid", "I-V Graphs", "Latent Heat", "Nuclear Decay"],
      pages: 1,
      fileSize: "5.7 KB",
      pdfUrl: "/papers/gcse-physics-8463-1h-qp.pdf",
      matchingPdfUrl: "/papers/gcse-physics-8463-1h-ms.pdf",
      matchingLabel: "GCSE 8463-1H Mark Scheme",
      durationMinutes: 105,
      officialUrl:
        "https://www.aqa.org.uk/subjects/science/gcse/physics-8463",
      source: "TheStandardStudy Exam-Format Practice PDF (GCSE 8463 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, GCSE 8463 aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "GCSE Physics (8463) — Higher Paper 1",
        instructions: "Convert kW, minutes, and cm to SI units before substitution.",
        sections: [{ title: "Full 80-Mark Paper", body: "Energy · Electricity · Particle Model · Atomic Structure", marks: 80 }],
      },
    },
    {
      id: "pdf-gcse-8463-1h-ms",
      title: "GCSE Physics (8463) — Higher Paper 1 Mark Scheme",
      qualification: "GCSE",
      board: "AQA",
      syllabusCode: "8463",
      subject: "Physics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 1H",
      variant: "1H MS",
      resourceType: "Mark Scheme",
      tier: "Higher",
      topicMapping: ["SI Unit Checks", "Half-Life", "Power Loss P=I²R"],
      pages: 1,
      fileSize: "3.8 KB",
      pdfUrl: "/papers/gcse-physics-8463-1h-ms.pdf",
      matchingPdfUrl: "/papers/gcse-physics-8463-1h-qp.pdf",
      matchingLabel: "GCSE 8463-1H Question Paper",
      durationMinutes: 45,
      source: "TheStandardStudy Exam-Format Mark Scheme (GCSE 8463 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "GCSE Physics (8463) — Higher Paper 1 MS",
        instructions: "Full numerical working and balanced nuclear equations.",
        sections: [{ title: "Q1–Q4 Marking Points", body: "Energy, electricity, gas laws, and radioactivity.", marks: 80 }],
      },
    },

    /* ── Embedded Exam-Format PDFs: Pearson Edexcel International A-Level (IAL) ── */
    {
      id: "pdf-edexcel-ial-wph11-qp",
      title: "Edexcel IAL Physics (WPH11) — Unit 1 Mechanics & Materials (QP)",
      qualification: "A-Level",
      board: "Edexcel",
      syllabusCode: "WPH11",
      subject: "Physics",
      session: "May/Jun",
      year: 2026,
      paper: "Unit 1",
      variant: "WPH11/01",
      resourceType: "Question Paper",
      tier: "Higher",
      topicMapping: ["Inclined Planes", "2D Momentum", "Moments & Equilibrium", "Stokes' Law", "Young Modulus"],
      pages: 1,
      fileSize: "5.4 KB",
      pdfUrl: "/papers/edexcel-ial-wph11-qp.pdf",
      matchingPdfUrl: "/papers/edexcel-ial-wph11-ms.pdf",
      matchingLabel: "Edexcel WPH11 Mark Scheme",
      durationMinutes: 90,
      officialUrl:
        "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/physics-2018.html",
      source: "TheStandardStudy Exam-Format Practice PDF (Edexcel IAL WPH11 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, WPH11 aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "Edexcel IAL Physics (WPH11) — Unit 1",
        instructions: "Use g = 9.81 m/s². Resolve vectors clearly.",
        sections: [{ title: "Full 60-Mark Paper", body: "Mechanics · Momentum · Moments · Materials", marks: 60 }],
      },
    },
    {
      id: "pdf-edexcel-ial-wph11-ms",
      title: "Edexcel IAL Physics (WPH11) — Unit 1 Mark Scheme",
      qualification: "A-Level",
      board: "Edexcel",
      syllabusCode: "WPH11",
      subject: "Physics",
      session: "May/Jun",
      year: 2026,
      paper: "Unit 1",
      variant: "WPH11 MS",
      resourceType: "Mark Scheme",
      tier: "Higher",
      topicMapping: ["Work-Energy", "2D Momentum", "Tipping Analysis", "Young Modulus"],
      pages: 1,
      fileSize: "3.8 KB",
      pdfUrl: "/papers/edexcel-ial-wph11-ms.pdf",
      matchingPdfUrl: "/papers/edexcel-ial-wph11-qp.pdf",
      matchingLabel: "Edexcel WPH11 Question Paper",
      durationMinutes: 45,
      source: "TheStandardStudy Exam-Format Mark Scheme (Edexcel IAL WPH11 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "Edexcel IAL Physics (WPH11) — Unit 1 MS",
        instructions: "Includes exact derivations and unit checks.",
        sections: [{ title: "Q1–Q4 Derivations", body: "Mechanics and materials mark scheme.", marks: 60 }],
      },
    },
    {
      id: "pdf-edexcel-ial-wma11-qp",
      title: "Edexcel IAL Pure Mathematics 1 (WMA11) — Unit P1 (QP)",
      qualification: "A-Level",
      board: "Edexcel",
      syllabusCode: "WMA11",
      subject: "Mathematics",
      session: "May/Jun",
      year: 2026,
      paper: "Unit P1",
      variant: "WMA11/01",
      resourceType: "Question Paper",
      tier: "Higher",
      topicMapping: ["Indices & Surds", "Discriminant", "Perpendicular Bisectors", "Differentiation", "Radians", "Integration"],
      pages: 1,
      fileSize: "4.7 KB",
      pdfUrl: "/papers/edexcel-ial-wma11-qp.pdf",
      matchingPdfUrl: "/papers/edexcel-ial-wma11-ms.pdf",
      matchingLabel: "Edexcel WMA11 Mark Scheme",
      durationMinutes: 90,
      officialUrl:
        "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/mathematics-2018.html",
      source: "TheStandardStudy Exam-Format Practice PDF (Edexcel IAL WMA11 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, WMA11 aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "Edexcel IAL Pure Math 1 (WMA11) — Unit P1",
        instructions: "Give exact surd, fraction, and pi answers wherever possible.",
        sections: [{ title: "Full 60-Mark Paper", body: "Algebra · Coordinate Geometry · Calculus · Radians", marks: 60 }],
      },
    },
    {
      id: "pdf-edexcel-ial-wma11-ms",
      title: "Edexcel IAL Pure Mathematics 1 (WMA11) — Unit P1 Mark Scheme",
      qualification: "A-Level",
      board: "Edexcel",
      syllabusCode: "WMA11",
      subject: "Mathematics",
      session: "May/Jun",
      year: 2026,
      paper: "Unit P1",
      variant: "WMA11 MS",
      resourceType: "Mark Scheme",
      tier: "Higher",
      topicMapping: ["Exact Calculus Proofs", "Tangent & Normal", "Integration + c"],
      pages: 1,
      fileSize: "3.9 KB",
      pdfUrl: "/papers/edexcel-ial-wma11-ms.pdf",
      matchingPdfUrl: "/papers/edexcel-ial-wma11-qp.pdf",
      matchingLabel: "Edexcel WMA11 Question Paper",
      durationMinutes: 45,
      source: "TheStandardStudy Exam-Format Mark Scheme (Edexcel IAL WMA11 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "Edexcel IAL Pure Math 1 (WMA11) — Unit P1 MS",
        instructions: "Step-by-step exact solutions with mark allocations.",
        sections: [{ title: "Q1–Q4 Marking Points", body: "Indices, discriminants, normals, and integration.", marks: 60 }],
      },
    },

    /* ── Embedded Multi-Page Exam-Format PDFs: Cambridge AS & A-Level ── */
    {
      id: "pdf-alevel-9702-p2-qp",
      title: "AS & A-Level Physics (9702) — Paper 2 Structured Theory (QP)",
      qualification: "A-Level",
      board: "Cambridge CAIE",
      syllabusCode: "9702",
      subject: "Physics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 2",
      variant: "22 (Practice)",
      resourceType: "Question Paper",
      tier: "Higher",
      topicMapping: ["Projectile Motion", "Young Modulus", "Double-Slit Interference", "Kirchhoff's Laws"],
      pages: 1,
      fileSize: "6.6 KB",
      pdfUrl: "/papers/alevel-physics-9702-p2-qp.pdf",
      matchingPdfUrl: "/papers/alevel-physics-9702-p2-ms.pdf",
      matchingLabel: "Paper 2 Mark Scheme",
      durationMinutes: 75,
      officialUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/",
      source: "TheStandardStudy Exam-Format Practice PDF (9702 syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, 9702 syllabus-aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "AS & A-Level Physics (9702) — Paper 2",
        instructions: "Take g = 9.81 m/s². Show vector resolution and exact algebra before numerical rounding.",
        sections: [{ title: "AS Theory Paper (60 Marks)", body: "Projectiles · Materials · Superposition · DC Circuits", marks: 60 }],
      },
    },
    {
      id: "pdf-alevel-9702-p2-ms",
      title: "AS & A-Level Physics (9702) — Paper 2 Derivations & Mark Scheme",
      qualification: "A-Level",
      board: "Cambridge CAIE",
      syllabusCode: "9702",
      subject: "Physics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 2",
      variant: "22 MS",
      resourceType: "Mark Scheme",
      tier: "Higher",
      topicMapping: ["Derivations", "Young Modulus", "Interference", "Internal Resistance"],
      pages: 1,
      fileSize: "5.2 KB",
      pdfUrl: "/papers/alevel-physics-9702-p2-ms.pdf",
      matchingPdfUrl: "/papers/alevel-physics-9702-p2-qp.pdf",
      matchingLabel: "Paper 2 Question Paper",
      durationMinutes: 40,
      source: "TheStandardStudy Exam-Format Mark Scheme (9702 syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "AS & A-Level Physics (9702) — Paper 2 MS",
        instructions: "Includes complete derivations and precision checks.",
        sections: [{ title: "Q1–Q4 Marking Points", body: "Full AS derivation marks.", marks: 60 }],
      },
    },
    {
      id: "pdf-alevel-9709-p1-qp",
      title: "AS & A-Level Mathematics (9709) — Pure Math 1 (Question Paper)",
      qualification: "A-Level",
      board: "Cambridge CAIE",
      syllabusCode: "9709",
      subject: "Mathematics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 1",
      variant: "12 (Practice)",
      resourceType: "Question Paper",
      tier: "Higher",
      topicMapping: ["Discriminant & Functions", "Circular Measure", "Differentiation & Rates", "Volume of Revolution"],
      pages: 1,
      fileSize: "5.4 KB",
      pdfUrl: "/papers/alevel-math-9709-p1-qp.pdf",
      matchingPdfUrl: "/papers/alevel-math-9709-p1-ms.pdf",
      matchingLabel: "Pure Math 1 Mark Scheme",
      durationMinutes: 110,
      officialUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-mathematics-9709/",
      source: "TheStandardStudy Exam-Format Practice PDF (9709 syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, 9709 syllabus-aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "AS & A-Level Mathematics (9709) — Pure Math 1",
        instructions: "Give exact values (surds, π) wherever non-decimal accuracy is requested.",
        sections: [{ title: "Pure Math 1 (60 Marks)", body: "Quadratics · Trigonometry · Differentiation · Integration & Volume", marks: 60 }],
      },
    },
    {
      id: "pdf-alevel-9709-p1-ms",
      title: "AS & A-Level Mathematics (9709) — Pure Math 1 Worked MS",
      qualification: "A-Level",
      board: "Cambridge CAIE",
      syllabusCode: "9709",
      subject: "Mathematics",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 1",
      variant: "12 MS",
      resourceType: "Mark Scheme",
      tier: "Higher",
      topicMapping: ["Functions", "Radians", "Chain Rule", "Definite Integrals"],
      pages: 1,
      fileSize: "4.5 KB",
      pdfUrl: "/papers/alevel-math-9709-p1-ms.pdf",
      matchingPdfUrl: "/papers/alevel-math-9709-p1-qp.pdf",
      matchingLabel: "Pure Math 1 Question Paper",
      durationMinutes: 45,
      source: "TheStandardStudy Exam-Format Mark Scheme (9709 syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "AS & A-Level Mathematics (9709) — Pure Math 1 MS",
        instructions: "Full exact solutions with algebraic checkpoints.",
        sections: [{ title: "Q1–Q4 Worked Solutions", body: "Includes constant of integration and limits checks.", marks: 60 }],
      },
    },

    /* ── Embedded Multi-Page Exam-Format PDFs: ICSE Class 10 (CISCE) ── */
    {
      id: "pdf-icse-10-physics-qp",
      title: "ICSE Class 10 Physics — Full Board-Format Paper (Sections A, B & C)",
      qualification: "ICSE",
      board: "CISCE",
      syllabusCode: "ICSE-PHY-10",
      subject: "Physics",
      session: "Annual",
      year: 2026,
      paper: "Science Paper 1",
      variant: "Full Paper",
      resourceType: "Question Paper",
      tier: "Standard",
      topicMapping: ["Moments & Work-Energy", "Calorimetry", "Lenses & Refraction", "Current Electricity", "Radioactivity"],
      pages: 1,
      fileSize: "5.5 KB",
      pdfUrl: "/papers/icse-physics-10-qp.pdf",
      matchingPdfUrl: "/papers/icse-physics-10-ms.pdf",
      matchingLabel: "ICSE Solutions & Key",
      durationMinutes: 120,
      officialUrl: "https://cisce.org",
      source: "TheStandardStudy Exam-Format Practice PDF (ICSE Class 10 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split view, and download.",
      attribution: "Original TheStandardStudy practice paper (non-official copy, CISCE syllabus-aligned)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "ICSE Class 10 Physics — Board-Format Paper",
        instructions: "Take g = 10 m/s². Use exact lens sign conventions and show heat-loss = heat-gain equations.",
        sections: [{ title: "Full 80-Mark Paper", body: "Section A Compulsory · Section B Calorimetry/Optics/Electricity · Section C Sound/EM/Nuclear", marks: 80 }],
      },
    },
    {
      id: "pdf-icse-10-physics-ms",
      title: "ICSE Class 10 Physics — Solutions & Marking Key",
      qualification: "ICSE",
      board: "CISCE",
      syllabusCode: "ICSE-PHY-10",
      subject: "Physics",
      session: "Annual",
      year: 2026,
      paper: "Science Paper 1",
      variant: "Solutions",
      resourceType: "Mark Scheme",
      tier: "Standard",
      topicMapping: ["Calorimetry", "Refraction", "Power & Ohm's Law", "Nuclear Decay"],
      pages: 1,
      fileSize: "4.2 KB",
      pdfUrl: "/papers/icse-physics-10-ms.pdf",
      matchingPdfUrl: "/papers/icse-physics-10-qp.pdf",
      matchingLabel: "ICSE Question Paper",
      durationMinutes: 45,
      source: "TheStandardStudy Exam-Format Mark Scheme (ICSE Class 10 aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and download.",
      attribution: "Original TheStandardStudy marking key (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "ICSE Class 10 Physics — Solutions & Marking Key",
        instructions: "Step-by-step derivations matching ICSE board marking standards.",
        sections: [{ title: "Sections A, B & C Key", body: "Complete numerical solutions.", marks: 80 }],
      },
    },

    /* ── Embedded Multi-Page Exam-Format PDFs: Bangladesh SSC & HSC English Version ── */
    {
      id: "pdf-ssc-physics-ev-cq",
      title: "SSC Physics (English Version) — Full Creative Questions (CQ a/b/c/d) + Solutions",
      qualification: "SSC",
      board: "NCTB",
      syllabusCode: "SSC-136-EV",
      subject: "Physics",
      session: "Annual",
      year: 2026,
      paper: "Creative Questions",
      variant: "EV Full + Sol",
      resourceType: "Worked Examples",
      tier: "Higher",
      topicMapping: ["Ch. 2 Motion & Kinematics", "Ch. 4 Work Power & Efficiency", "Ch. 11 Current Electricity & Billing"],
      pages: 2,
      fileSize: "7.5 KB",
      pdfUrl: "/papers/ssc-physics-ev-cq.pdf",
      durationMinutes: 90,
      officialUrl: "https://nctb.gov.bd",
      source: "TheStandardStudy SSC English Version Practice PDF (NCTB syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and student download.",
      attribution: "Original TheStandardStudy English Version CQ set (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "SSC Physics (English Version) — Board-Standard CQs",
        instructions: "Each CQ follows exact NCTB (a) Knowledge [1], (b) Comprehension [2], (c) Application [3], (d) Higher Order [4] structure.",
        sections: [{ title: "CQ 1, 2 & 3 + Complete Worked Answers", body: "Motion · Efficiency · Circuits & monthly electricity bill calculations.", marks: 30 }],
      },
    },
    {
      id: "pdf-hsc-physics-ev-cq",
      title: "HSC Physics 1st Paper (English Version) — Advanced CQ & Solutions",
      qualification: "HSC",
      board: "NCTB",
      syllabusCode: "HSC-174-EV",
      subject: "Physics",
      session: "Annual",
      year: 2026,
      paper: "1st Paper CQ",
      variant: "EV Full + Sol",
      resourceType: "Worked Examples",
      tier: "Higher",
      topicMapping: ["Ch. 2 Vector Calculus & River Crossing", "Ch. 4 Banking of Roads & Rotational Mechanics"],
      pages: 1,
      fileSize: "5.6 KB",
      pdfUrl: "/papers/hsc-physics-ev-cq.pdf",
      durationMinutes: 75,
      officialUrl: "https://nctb.gov.bd",
      source: "TheStandardStudy HSC English Version Practice PDF (NCTB syllabus-aligned)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer and student download.",
      attribution: "Original TheStandardStudy HSC EV CQ set (non-official copy)",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-26",
      previewContent: {
        heading: "HSC Physics 1st Paper (EV) — Advanced CQs",
        instructions: "Includes exact unit-vector proof, minimum-time vs shortest-path river crossing, and safe banking angle calculations.",
        sections: [{ title: "CQ 1 & CQ 2 + Full Solutions", body: "Vectors · Banking of Roads · Rotational Dynamics", marks: 20 }],
      },
    },
    /* ── Embedded Multi-Page Exam-Format PDFs: Pearson Edexcel IGCSE English Language B (4EB1/01) ── */
    {
      id: "pdf-edexcel-4eb1-01-qp",
      title: "Edexcel IGCSE English Language B (4EB1/01) — Full 3-Hour Practice Paper (Sections A, B & C)",
      qualification: "IGCSE",
      board: "Edexcel",
      syllabusCode: "4EB1",
      subject: "English Language B",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 1 (4EB1/01)",
      variant: "Full 100m",
      resourceType: "Question Paper",
      tier: "Higher",
      topicMapping: [
        "Section A: Reading & Comparison (40 marks)",
        "Section B: Directed Writing — Magazine Article (30 marks)",
        "Section C: Imaginative / Discursive Writing (30 marks)",
      ],
      pages: 2,
      fileSize: "11.2 KB",
      pdfUrl: "/papers/edexcel-igcse-4eb1-01-qp.pdf",
      durationMinutes: 180,
      officialUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/english-language-b-2016.html",
      source: "TheStandardStudy 4EB1-Format Practice PDF (original source booklet & tasks)",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split QP/MS mode, and student download.",
      attribution: "Original TheStandardStudy 4EB1-format practice paper (official past papers hosted on Pearson Edexcel).",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-31",
      previewContent: {
        heading: "Edexcel International GCSE English Language B (4EB1/01)",
        instructions: "Time: 3 hours · Total: 100 marks · Answer all questions in Sections A & B, and one question in Section C.",
        sections: [
          { title: "Section A — Reading (40 marks)", body: "Q1–Q7 on two unseen non-fiction extracts (retrieval, inference, language analysis & comparison).", marks: 40 },
          { title: "Section B — Directed Writing (30 marks)", body: "Q8 Magazine article synthesising ideas from BOTH source texts for students and parents.", marks: 30 },
          { title: "Section C — Writing (30 marks)", body: "Choose 1 of 3 prompts: discursive essay, narrative story, or descriptive scene.", marks: 30 },
        ],
      },
    },
    {
      id: "pdf-edexcel-4eb1-01-ms",
      title: "Edexcel IGCSE English Language B (4EB1/01) — Mark Scheme & Band Descriptors",
      qualification: "IGCSE",
      board: "Edexcel",
      syllabusCode: "4EB1",
      subject: "English Language B",
      session: "May/Jun",
      year: 2026,
      paper: "Paper 1 (4EB1/01)",
      variant: "Full 100m",
      resourceType: "Mark Scheme",
      tier: "Higher",
      topicMapping: [
        "AO1 Retrieval & Synthesis",
        "AO2 Language & Structure Analysis",
        "AO3 Cross-Text Comparison",
        "AO4/AO5 Writing Craft & SPaG",
      ],
      pages: 2,
      fileSize: "9.0 KB",
      pdfUrl: "/papers/edexcel-igcse-4eb1-01-ms.pdf",
      durationMinutes: 180,
      officialUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/english-language-b-2016.html",
      source: "TheStandardStudy 4EB1-Format Mark Scheme",
      licenseStatus: "Authorized",
      allowedUse: "Direct in-app PDF viewer, split QP/MS mode, and student download.",
      attribution: "Original examiner-style band descriptors aligned to Pearson 4EB1 assessment objectives.",
      isTeacherReviewed: true,
      uploadedAt: "2026-12-31",
      previewContent: {
        heading: "Edexcel 4EB1/01 — Complete Mark Scheme & Grade Guidance",
        instructions: "Includes indicative level descriptors for Sections A, B, and C plus indicative grade thresholds.",
        sections: [
          { title: "Sections A, B & C Marking Criteria", body: "Model points for Q1–Q7, Level 3–5 bands for Q8, and AO4/AO5 rubrics for Q9–Q11.", marks: 100 },
        ],
      },
    },
  ],
  revisionTopics: [
    {
      id: "rev-0625-forces",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0625",
      subject: "Physics",
      chapter: "1. Motion, Forces & Momentum",
      topicTitle: "Newton's Second Law, Impulse & Terminal Velocity",
      difficulty: "Challenging",
      readMinutes: 9,
      summary: "Connect F = Δp/Δt, impulse-momentum theorem, and drag-force equilibrium for 6–8 mark Extended structured questions.",
      keyPoints: [
        "State momentum as a vector (p = mv, kg m/s); opposite directions must carry opposite signs before summing.",
        "Newton's 2nd Law in momentum form: F = (mv − mu)/t explains why crumple zones and airbags reduce peak impact force by extending Δt.",
        "Terminal velocity occurs in two phases: initially weight > drag (accelerating, gradient of v-t graph decreases); finally drag = weight (F_net = 0, a = 0, constant speed).",
        "When a parachute opens, upward drag abruptly exceeds downward weight, creating an upward resultant force (deceleration) until drag falls back to equal weight at a lower terminal speed.",
      ],
      formulas: [
        "F_net = m × a = Δp / Δt  [N]",
        "Impulse J = F × Δt = m(v − u)  [N s]",
        "m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂",
      ],
      derivation: [
        "Start from acceleration definition: a = (v − u) / t.",
        "Substitute into F = m × a → F = m(v − u) / t = (mv − mu) / t.",
        "Therefore F × t = mv − mu = change in momentum (Impulse).",
      ],
      commonPitfalls: [
        "Writing 'drag equals gravity' instead of 'air resistance equals weight' — loses [B1] mark.",
        "Forgetting to flip sign for rebound collisions (e.g., ball hits wall at +8 m/s, rebounds at −6 m/s → Δv = −14 m/s, not 2 m/s).",
        "Using grams instead of kg or km/h instead of m/s (divide km/h by 3.6).",
      ],
      workedExample: {
        question: "A 0.15 kg cricket ball moving at +24 m/s is struck back at −18 m/s. Contact time is 0.012 s. Calculate the average force exerted by the bat.",
        steps: [
          "Assign positive direction as initial travel: u = +24 m/s, v = −18 m/s [B1].",
          "Change in momentum: Δp = m(v − u) = 0.15 × (−18 − 24) = 0.15 × (−42) = −6.3 kg m/s [M1].",
          "Average force: F = Δp / Δt = −6.3 / 0.012 = −525 N [M1][A1] (525 N opposite to initial motion).",
        ],
        answer: "525 N opposite to initial direction",
      },
      examTip: "In terminal velocity graphs, always quote gradient = acceleration and state 'gradient decreases to zero' for full description marks.",
      isTeacherReviewed: true,
    },
    {
      id: "rev-0625-circuits",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0625",
      subject: "Physics",
      chapter: "4. Electricity & Magnetism",
      topicTitle: "Potential Dividers, Combined Networks & Power Loss",
      difficulty: "Challenging",
      readMinutes: 10,
      summary: "Solve mixed series-parallel networks, LDR/thermistor potential dividers, and I²R power dissipation problems accurately.",
      keyPoints: [
        "In a potential divider, V_out = V_in × R₂ / (R₁ + R₂). Increasing R₂ takes a larger fraction of supply voltage.",
        "NTC thermistor: resistance drops exponentially as temperature rises. LDR: resistance drops as light intensity increases.",
        "For mixed networks, collapse parallel branches into R_p first, then add series resistors.",
        "Step-up transformers reduce I²R transmission loss: P_loss = I²R drops by a factor of 100 when current drops by 10×.",
      ],
      formulas: [
        "1/R_p = 1/R₁ + 1/R₂  [Ω]",
        "V_out = V_in × R₂ / (R₁ + R₂)  [V]",
        "P = V I = I² R = V² / R  [W]",
        "E = V I t  [J]   (t in seconds!)",
      ],
      derivation: [
        "Series current through divider: I = V_in / (R₁ + R₂).",
        "Voltage across lower resistor R₂: V_out = I × R₂ = V_in × R₂ / (R₁ + R₂).",
      ],
      commonPitfalls: [
        "Substituting minutes directly into E = VIt without multiplying by 60.",
        "Calculating 1/R_p = 5/12 and forgetting to invert to get R_p = 2.4 Ω.",
        "Saying 'voltage goes up so power loss decreases' without citing P = VI (constant power → lower I) and P_loss = I²R.",
      ],
      workedExample: {
        question: "A 12 V supply feeds a 2.0 Ω series resistor connected to a parallel pair of 6.0 Ω and 3.0 Ω resistors. Find the total current and power in the 2.0 Ω resistor.",
        steps: [
          "Parallel pair: 1/R_p = 1/6 + 1/3 = 3/6 → R_p = 2.0 Ω [M1].",
          "Total resistance: R_total = 2.0 + 2.0 = 4.0 Ω [M1].",
          "Total current: I = 12 / 4.0 = 3.0 A [A1].",
          "Power in 2.0 Ω series resistor: P = I²R = 3.0² × 2.0 = 18 W [M1][A1].",
        ],
        answer: "I = 3.0 A, P = 18 W",
      },
      examTip: "Always check total parallel resistance is strictly smaller than the smallest single resistor in that branch.",
      isTeacherReviewed: true,
    },
    {
      id: "rev-0580-quadratics",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0580",
      subject: "Mathematics",
      chapter: "2. Algebra, Quadratics & Calculus",
      topicTitle: "Quadratic Formula, Discriminant & Stationary Points",
      difficulty: "Challenging",
      readMinutes: 10,
      summary: "Dominate Paper 4 algebra by combining completing the square, discriminant reasoning, and first/second derivative tests.",
      keyPoints: [
        "When the question asks for decimal places or 'show that', avoid guessing factors — go straight to the quadratic formula and display full substitution.",
        "Discriminant Δ = b² − 4ac determines real roots: Δ > 0 (two distinct), Δ = 0 (tangent / repeated root), Δ < 0 (no real roots).",
        "At any stationary (turning) point, dy/dx = 0. Nature test: d²y/dx² > 0 ⇒ minimum; d²y/dx² < 0 ⇒ maximum.",
        "In context problems (lengths, times, speeds), always explicitly reject impossible negative roots.",
      ],
      formulas: [
        "x = (−b ± √(b² − 4ac)) / (2a)",
        "Δ = b² − 4ac",
        "d/dx (axⁿ) = n·a·xⁿ⁻¹",
      ],
      commonPitfalls: [
        "Dropping the minus sign on (−b) when b is already negative, or evaluating −b² instead of (−b)².",
        "Forgetting to find the y-coordinate when asked for the 'coordinates of the turning point'.",
        "Rounding intermediate square-root values too early and losing the final [A1] mark.",
      ],
      workedExample: {
        question: "Find the coordinates and nature of all stationary points of y = 2x³ − 9x² + 12x − 1.",
        steps: [
          "Differentiate: dy/dx = 6x² − 18x + 12 [M1].",
          "Set dy/dx = 0 → 6(x² − 3x + 2) = 0 → (x − 1)(x − 2) = 0 → x = 1, 2 [M1][A1].",
          "Second derivative: d²y/dx² = 12x − 18 [M1].",
          "At x = 1: d²y/dx² = −6 < 0 (Max), y = 4 → (1, 4) [A1].",
          "At x = 2: d²y/dx² = +6 > 0 (Min), y = 3 → (2, 3) [A1].",
        ],
        answer: "Local maximum (1, 4); local minimum (2, 3)",
      },
      examTip: "Always quote the numerical value of d²y/dx² before concluding 'maximum' or 'minimum' to earn full justification credit.",
      isTeacherReviewed: true,
    },
    {
      id: "rev-0620-moles",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0620",
      subject: "Chemistry",
      chapter: "3. Stoichiometry & Equilibria",
      topicTitle: "Limiting Reagents, Titrations & Yield Calculations",
      difficulty: "Challenging",
      readMinutes: 9,
      summary: "Execute multi-step titration back-calculations, limiting reagent checks, percentage purity, and Haber equilibrium arguments.",
      keyPoints: [
        "Always convert cm³ → dm³ by dividing by 1000 before using n = c × V.",
        "Limiting reagent: divide each reactant's moles by its stoichiometric coefficient — the smaller value limits product moles.",
        "Percentage yield = (actual yield / theoretical yield) × 100%. Never exceed 100%.",
        "Le Chatelier's Principle: state (1) disturbance, (2) shift direction, (3) mole count or exo/endo reason.",
      ],
      formulas: [
        "n = m / M_r  [mol]",
        "n = c × V  (V in dm³)",
        "n_gas = V / 24 dm³  (r.t.p.)",
        "% Yield = (actual / theoretical) × 100",
      ],
      commonPitfalls: [
        "Multiplying moles by molar ratio backwards (e.g., 2 mol HCl : 1 mol Na₂CO₃ → divide HCl moles by 2 to get Na₂CO₃ moles!).",
        "Using wrong M_r for diatomic gases like O₂ (32, not 16) or Cl₂ (71, not 35.5).",
      ],
      workedExample: {
        question: "25.0 cm³ of 0.120 mol/dm³ H₂SO₄ exactly neutralises 30.0 cm³ of NaOH. Find the concentration of NaOH.",
        steps: [
          "Balanced equation: H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O [B1].",
          "n(H₂SO₄) = 0.120 × (25.0/1000) = 0.00300 mol [M1].",
          "Mole ratio 1 : 2 → n(NaOH) = 2 × 0.00300 = 0.00600 mol [M1].",
          "c(NaOH) = 0.00600 / (30.0/1000) = 0.200 mol/dm³ [A1].",
        ],
        answer: "0.200 mol/dm³",
      },
      examTip: "Always write the balanced chemical equation at the top of titration problems before touching your calculator.",
      isTeacherReviewed: true,
    },
    {
      id: "rev-0610-enzymes",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0610",
      subject: "Biology",
      chapter: "5. Enzymes & Cellular Transport",
      topicTitle: "Active Site Specificity, Denaturation & Osmosis Proofs",
      difficulty: "Standard",
      readMinutes: 7,
      summary: "Hit every mandatory Cambridge Biology keyword in extended 4–6 mark explanation questions.",
      keyPoints: [
        "Enzymes are biological catalysts with a specific 3D active site complementary in shape to only one substrate.",
        "Above optimum temperature, bonds maintaining the tertiary shape break → active site changes shape (denatured) → substrate can no longer fit to form enzyme-substrate complexes.",
        "Osmosis: net movement of water molecules from a region of higher water potential (dilute) to lower water potential (concentrated) through a partially permeable membrane.",
      ],
      commonPitfalls: [
        "Saying 'enzymes are killed by high temperature' — enzymes are proteins, NEVER alive!",
        "Writing 'semi-permeable' instead of the syllabus-preferred 'partially permeable membrane'.",
        "Confusing 'complementary shape' with 'same shape'.",
      ],
      workedExample: {
        question: "Explain why amylase activity drops to zero when heated from 37°C to 80°C. [4 marks]",
        steps: [
          "Higher temperature gives molecules more kinetic energy, breaking weak bonds holding the enzyme's shape [B1].",
          "The enzyme becomes denatured [B1].",
          "The shape of the active site changes so it is no longer complementary to starch [B1].",
          "Fewer / zero enzyme-substrate complexes can form, stopping catalysis [B1].",
        ],
        answer: "4-point mark-scheme explanation (no 'killed' language).",
      },
      examTip: "In graph questions, cite two paired data coordinates (temperature + rate) to lock in quantitative credit.",
      isTeacherReviewed: true,
    },
    {
      id: "rev-0478-twos-comp",
      qualification: "IGCSE",
      board: "Cambridge CAIE",
      syllabusCode: "0478",
      subject: "Computer Science",
      chapter: "1. Data Representation & Logic",
      topicTitle: "Two's Complement, Overflow & Trace Tables",
      difficulty: "Challenging",
      readMinutes: 8,
      summary: "Handle signed 8-bit arithmetic, binary shifts, hexadecimal conversion, and Paper 2 dry-run trace tables cleanly.",
      keyPoints: [
        "8-bit two's complement MSB carries weight −128 (range: −128 to +127).",
        "To negate a value: flip all bits (1's complement), then add 1.",
        "Overflow occurs when the sum exceeds 255 (unsigned) or exits −128..+127 (signed), producing a carry out of MSB or wrong sign bit.",
        "Left logical shift by n places multiplies by 2ⁿ (if no overflow); right shift divides by 2ⁿ (truncates).",
      ],
      workedExample: {
        question: "Convert −37 into 8-bit two's complement binary.",
        steps: [
          "+37 in 8-bit binary: 00100101 (32 + 4 + 1) [B1].",
          "Flip every bit: 11011010 [M1].",
          "Add 1: 11011011 [A1]. Check: −128+64+16+8+2+1 = −37.",
        ],
        answer: "11011011",
      },
      examTip: "Always sum the weighted place values (−128, 64, 32, 16, 8, 4, 2, 1) to verify negative results in 5 seconds.",
      isTeacherReviewed: true,
    },
    {
      id: "rev-9702-projectiles",
      qualification: "A-Level",
      board: "Cambridge CAIE",
      syllabusCode: "9702",
      subject: "Physics",
      chapter: "2. Kinematics & Mechanics",
      topicTitle: "Projectile Motion, Young Modulus & Energy",
      difficulty: "Challenging",
      readMinutes: 11,
      summary: "Separate orthogonal motion components with g = 9.81 m/s² and derive elastic potential energy from force-extension graphs.",
      keyPoints: [
        "Horizontal velocity u_x = u cos θ stays constant (ignoring air drag); vertical velocity follows v_y = u sin θ − gt.",
        "At peak height: v_y = 0, total speed equals u_x (NOT zero!).",
        "Elastic potential energy E_e = ½Fe = ½ke² equals the area beneath the linear Hooke's law graph.",
        "Young modulus E = stress / strain = (F L) / (A ΔL) [Pa or N/m²].",
      ],
      formulas: [
        "x = (u cos θ) t",
        "y = (u sin θ) t − ½ g t²",
        "E = (F L) / (A ΔL)  [Pa]",
        "E_e = ½ F e = ½ k e²  [J]",
      ],
      derivation: [
        "Time to apex: 0 = u sin θ − gt_peak → t_peak = (u sin θ) / g.",
        "Total flight time (level ground): T = 2 u sin θ / g.",
        "Range R = (u cos θ) T = (u² sin 2θ) / g → maximised at θ = 45°.",
      ],
      commonPitfalls: [
        "Using g = 9.8 or 10 m/s² on Cambridge 9702 — always use g = 9.81 m/s²!",
        "Forgetting to square the wire diameter when calculating A = πd²/4, or mixing mm with m.",
      ],
      workedExample: {
        question: "A projectile launches at 28 m/s at 35° above horizontal over level ground. Find its range (g = 9.81 m/s²).",
        steps: [
          "u_x = 28 cos 35° = 22.94 m/s; u_y = 28 sin 35° = 16.06 m/s [M1].",
          "Flight time T = 2 u_y / g = 2(16.06) / 9.81 = 3.274 s [M1].",
          "Range R = u_x × T = 22.94 × 3.274 = 75.1 m (3 s.f.) [A1].",
        ],
        answer: "75.1 m",
      },
      examTip: "Store full calculator precision for u_x, u_y, and T; round only the final range answer.",
      isTeacherReviewed: true,
    },
    {
      id: "rev-9709-calculus",
      qualification: "A-Level",
      board: "Cambridge CAIE",
      syllabusCode: "9709",
      subject: "Mathematics",
      chapter: "Pure 1 · Calculus & Revolution",
      topicTitle: "Chain Rule, Connected Rates & Volumes of Revolution",
      difficulty: "Challenging",
      readMinutes: 10,
      summary: "Master Pure Mathematics 1 calculus chains, exact surd/π integrals, and rotation around the x- or y-axis.",
      keyPoints: [
        "Chain rule for connected rates: dV/dt = (dV/dr) × (dr/dt).",
        "Volume rotated 360° about the x-axis: V = π ∫ y² dx (remember to SQUARE y before integrating!).",
        "Always check whether limits are for x (when integrating dx) or y (when integrating dy).",
      ],
      formulas: [
        "d/dx [ (ax + b)ⁿ ] = n a (ax + b)ⁿ⁻¹",
        "V_x = π ∫_a^b y² dx",
        "A = ∫_a^b (y_upper − y_lower) dx",
      ],
      commonPitfalls: [
        "Integrating y instead of y² inside the volume of revolution formula — costs 4+ marks immediately!",
        "Forgetting to multiply by π at the end or leaving off '+ C' in indefinite integrals.",
      ],
      workedExample: {
        question: "Find the exact volume when y = 2x + 1 between x = 0 and x = 2 rotates 360° about the x-axis.",
        steps: [
          "Square y: y² = (2x + 1)² = 4x² + 4x + 1 [M1].",
          "Integrate: ∫(4x² + 4x + 1) dx = (4/3)x³ + 2x² + x [M1].",
          "Evaluate [0, 2]: (32/3) + 8 + 2 = 62/3 [M1].",
          "Multiply by π: V = (62π / 3) units³ [A1].",
        ],
        answer: "62π / 3 units³",
      },
      examTip: "If the curve is bounded by two graphs, compute π ∫ (y_top² − y_bottom²) dx — never π ∫ (y_top − y_bottom)² dx!",
      isTeacherReviewed: true,
    },
    {
      id: "rev-icse-calorimetry",
      qualification: "ICSE",
      board: "CISCE",
      syllabusCode: "ICSE-PHY-10",
      subject: "Physics",
      chapter: "Heat · Calorimetry & Optics",
      topicTitle: "Principle of Mixtures, Latent Heat & Lens Formula",
      difficulty: "Challenging",
      readMinutes: 9,
      summary: "Master ICSE Class 10 high-weightage numericals on heat exchange with phase change and Cartesian lens sign conventions.",
      keyPoints: [
        "Principle of Calorimetry: Heat lost by hot bodies = Heat gained by cold bodies (assuming zero loss to surroundings).",
        "Ice at 0°C → water at T°C requires TWO terms: m L_ice + m c_water (T − 0).",
        "Lens convention: object distance u is always negative; convex focal length f is positive, concave f is negative.",
      ],
      formulas: [
        "Q = m c Δθ  [J]",
        "Q = m L  [J]",
        "1/f = 1/v − 1/u   and   m = v / u",
      ],
      commonPitfalls: [
        "Mixing J/g°C with kg — convert mass to grams or c to J/kg°C consistently!",
        "Writing 1/f = 1/v + 1/u (that's the MIRROR formula, not the lens formula!).",
      ],
      workedExample: {
        question: "50 g of ice at 0°C melts completely into 200 g of water at 40°C (L = 336 J/g, c = 4.2 J/g°C). Find final temperature T.",
        steps: [
          "Heat gained by ice: Q_gain = (50)(336) + (50)(4.2)(T − 0) = 16800 + 210T [M1].",
          "Heat lost by warm water: Q_loss = (200)(4.2)(40 − T) = 33600 − 840T [M1].",
          "Equate: 16800 + 210T = 33600 − 840T → 1050T = 16800 → T = 16°C [A1].",
        ],
        answer: "16.0°C",
      },
      examTip: "Always write 'Assuming no heat loss to surroundings' as line 1 of every ICSE calorimetry derivation.",
      isTeacherReviewed: true,
    },
    {
      id: "rev-ssc-hsc-ev-cq",
      qualification: "HSC",
      board: "NCTB",
      syllabusCode: "SSC-136 / HSC-174",
      subject: "Physics",
      chapter: "English Version CQ Mastery (a/b/c/d)",
      topicTitle: "SSC Efficiency/Billing & HSC Vector/Banking Creative Questions",
      difficulty: "Challenging",
      readMinutes: 10,
      summary: "Complete NCTB English Version Board-standard CQ structure (1+2+3+4 = 10 marks) with rigorous step-by-step mathematical derivations.",
      keyPoints: [
        "Part (a) Knowledge [1]: Crisp 1-sentence textbook definition with exact units.",
        "Part (b) Comprehension [2]: Principle + short equation/reason linking cause to effect.",
        "Part (c) Application [3]: Extract Given data (SI units), formula, substitution, final answer.",
        "Part (d) Higher Order [4]: Multi-step comparison + explicit mathematical justification concluding YES/NO.",
      ],
      formulas: [
        "Efficiency η = (P_out / P_in) × 100%",
        "Energy (kWh) = (P_watt × t_hour) / 1000",
        "tan θ = v² / (r g)  (Banking of roads)",
        "t_min = d / v_boat  (River crossing straight across)",
      ],
      cqBreakdown: {
        a: "Define banking of roads [1]: Raising the outer edge of a curved road slightly above the inner edge to provide horizontal centripetal force safely without relying purely on friction.",
        b: "Why is a cyclist inclined inward on a curved turn? [2]: Normal reaction R splits into R cos θ (balances weight mg) and R sin θ (supplies centripetal force mv²/r). Dividing gives tan θ = v²/(rg).",
        c: "Calculate max safe speed on a r = 120 m curve banked at θ = 12° (g = 9.8 m/s²) [3]: v = √(r g tan θ) = √(120 × 9.8 × tan 12°) = √(249.97) = 15.81 m/s (56.9 km/h).",
        d: "Evaluate whether a car travelling at 72 km/h (20 m/s) can safely negotiate the curve without skidding [4]: Required banking angle θ_req = arctan(20² / (120 × 9.8)) = arctan(0.340) = 18.8° > 12°. Conclusion: Unsafe — vehicle will skid outward unless sufficient static friction compensates.",
      },
      workedExample: {
        question: "SSC EV Motor CQ: A 2 kW motor lifts 300 kg water 15 m up in 30 s (g = 9.8 m/s²). Find efficiency and compare with a 65% motor.",
        steps: [
          "Useful work W_out = mgh = 300 × 9.8 × 15 = 44,100 J [M1].",
          "Output power P_out = 44,100 / 30 = 1,470 W [M1].",
          "Efficiency η = (1,470 / 2,000) × 100% = 73.5% [A1].",
          "Comparison: 73.5% > 65%, saving (2000 − 1470) = 530 W loss vs 700 W loss — more efficient [B1].",
        ],
        answer: "73.5% (8.5 percentage points more efficient)",
      },
      examTip: "In Bangladesh English Version Board exams, never skip the 'Given:' block with SI conversions — examiners award step marks directly from it.",
      isTeacherReviewed: true,
    },
  ],
  /* Real owner contact ONLY — zero fake teacher names or fabricated phone numbers.
     The Super Admin (isaba200000@gmail.com) can edit/add verified teacher details & numbers directly in /admin. */
  teacherListings: [
    {
      id: "t-ielts-enquiry",
      teacherName: "TheStandardStudy Verified IELTS Desk",
      qualifications: "Teacher profile & credentials updated by owner before batch start",
      bio: "Message us directly on WhatsApp to confirm the current IELTS teacher, live schedule, batch size, and enrolment fee. No fake phone numbers — this connects directly to the TheStandardStudy founder desk.",
      courseType: "IELTS",
      title: "IELTS Preparation Batch (Speaking, Writing, Reading & Listening)",
      description: "Live guided preparation with timed speaking interviews, Writing Task 1 & 2 feedback, and reading/listening accuracy drills.",
      level: "Target Band 6.5–8.0",
      deliveryMode: "Live Online",
      schedule: "Confirm batch time via WhatsApp",
      duration: "8 weeks",
      nextSessionDate: "Enrolling now",
      nextSessionMonth: "OPEN",
      nextSessionDay: "NEW",
      enrolmentFee: 0,
      currency: "BDT",
      feeNotes: "Contact 01711-388418 on WhatsApp to confirm current fee and teacher batch.",
      whatsappNumber: OWNER_WHATSAPP,
      callNumber: OWNER_WHATSAPP,
      status: "Published",
      lastVerified: "2026-12-25",
    },
    {
      id: "t-sat-enquiry",
      teacherName: "TheStandardStudy Verified SAT Desk",
      qualifications: "Teacher profile & credentials updated by owner before batch start",
      bio: "Reach out directly on WhatsApp to confirm the assigned Digital SAT Math & Verbal teacher, verified schedule, and enrolment fee.",
      courseType: "SAT",
      title: "Digital SAT Preparation (Math + Reading & Writing)",
      description: "Complete Digital SAT Algebra, Advanced Math, Desmos speed strategies, and Reading & Writing passage coaching.",
      level: "Target 1350–1550",
      deliveryMode: "Live Online",
      schedule: "Confirm batch time via WhatsApp",
      duration: "10 weeks",
      nextSessionDate: "Enrolling now",
      nextSessionMonth: "OPEN",
      nextSessionDay: "NEW",
      enrolmentFee: 0,
      currency: "USD",
      feeNotes: "Contact 01711-388418 on WhatsApp to confirm current fee and teacher batch.",
      whatsappNumber: OWNER_WHATSAPP,
      callNumber: OWNER_WHATSAPP,
      status: "Published",
      lastVerified: "2026-12-25",
    },
  ],
  techCourses: DEFAULT_PAID_TECH_COURSES,
  purchasedCourseIds: [],
  flashcardDecks: DEFAULT_FLASHCARD_DECKS,
  masteredCardIds: [],
  masteredNoteIds: [],
  quizHistory: [],
  friends: [],
  classrooms: [],
  focusShield: {
    blockedSites: DEFAULT_BLOCKED_SITES,
    alarmSoundEnabled: true,
    distractionMode: true,
  },
  auditLogs: [
    {
      id: "log-init-1",
      actor: OWNER_EMAIL,
      action: "Configured Super Admin ownership & lifetime Premium",
      target: OWNER_EMAIL,
      timestamp: "2026-12-25 16:00",
    },
    {
      id: "log-init-2",
      actor: OWNER_EMAIL,
      action: "Linked verified official Cambridge, Edexcel & NCTB portals",
      target: "13 official exam board links (Link Only)",
      timestamp: "2026-12-25 16:00",
    },
  ],
  aiSettings: {
    aiTutorEnabled: true,
    questionSolverEnabled: true,
    voiceModeEnabled: true,
    syllabusGroundingStrict: true,
    activeModel: "TheStandardStudy Syllabus Tutor",
    freeDailyAiLimit: 15,
    showAiDisclaimer: true,
    maintenanceNotice: "",
    adminDiscord: "",
    ownerEmail: OWNER_EMAIL,
  },
  notifications: [
    {
      id: "n-1",
      title: "28 Full Exam PDFs & Mark Schemes Live (incl. GCSE & Edexcel IAL)",
      body: "Open GCSE (1MA1/8463), Cambridge IGCSE, Edexcel IGCSE & IAL (WPH11/WMA11), A-Level, ICSE, SSC EV & HSC EV papers side-by-side inside the Split PDF viewer.",
      time: "Just now",
      read: false,
      href: "/past-papers",
    },
    {
      id: "n-2",
      title: "Robo Kids Academy (Beginner → Pro)",
      body: "Explore Robotics, Electronics, Python & C++ tracks. Enquire on WhatsApp: 01711-388418.",
      time: "Today",
      read: false,
      href: "/courses?type=TECH",
    },
    {
      id: "n-3",
      title: "New IELTS Speaking Voice Coach",
      body: "Practise Part 1, 2 & 3 speaking out loud with live speech transcription and band-boosting tips.",
      time: "Today",
      read: false,
      href: "/ielts?tab=speaking",
    },
  ],
  isAdminUnlocked: false,
};

function loadInitialState(): LearnovaState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LearnovaState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile || {}) },
      aiSettings: {
        ...DEFAULT_STATE.aiSettings,
        ...(parsed.aiSettings || {}),
        ownerEmail: OWNER_EMAIL,
      },
      focusShield: {
        ...DEFAULT_STATE.focusShield,
        ...(parsed.focusShield || {}),
      },
      techCourses: DEFAULT_PAID_TECH_COURSES,
      purchasedCourseIds: Array.isArray(parsed.purchasedCourseIds)
        ? parsed.purchasedCourseIds
        : [],
      flashcardDecks:
        Array.isArray(parsed.flashcardDecks) && parsed.flashcardDecks.length > 0
          ? parsed.flashcardDecks
          : DEFAULT_FLASHCARD_DECKS,
      masteredCardIds: Array.isArray(parsed.masteredCardIds)
        ? parsed.masteredCardIds
        : [],
      masteredNoteIds: Array.isArray(parsed.masteredNoteIds)
        ? parsed.masteredNoteIds
        : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      friends: Array.isArray(parsed.friends) ? parsed.friends : [],
      classrooms: Array.isArray(parsed.classrooms) ? parsed.classrooms : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

let memoryState: LearnovaState = loadInitialState();
const listeners = new Set<() => void>();

function notify() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
  } catch {
    // ignore quota errors
  }
  listeners.forEach((fn) => fn());
}

export function updateLearnovaStore(updater: (prev: LearnovaState) => LearnovaState) {
  memoryState = updater(memoryState);
  notify();
}

export function resetLearnovaStore() {
  memoryState = {
    ...DEFAULT_STATE,
    profile: { ...DEFAULT_STATE.profile },
    aiSettings: { ...DEFAULT_STATE.aiSettings, ownerEmail: OWNER_EMAIL },
    focusShield: { ...DEFAULT_STATE.focusShield },
    isAdminUnlocked: false,
  };
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  listeners.forEach((fn) => fn());
}

export function appendAuditLog(action: string, target: string, actor = OWNER_EMAIL) {
  const now = new Date();
  const timestamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes(),
  ).padStart(2, "0")}`;
  updateLearnovaStore((prev) => ({
    ...prev,
    auditLogs: [
      { id: `log-${Date.now()}`, actor, action, target, timestamp },
      ...prev.auditLogs.slice(0, 49),
    ],
  }));
}

export function useLearnovaStore(): LearnovaState {
  const [state, setState] = useState<LearnovaState>(memoryState);

  useEffect(() => {
    const listener = () => setState(memoryState);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return state;
}

export function buildWhatsAppUrl(phone: string, courseTitle: string, teacherName: string): string {
  const digits = phone.replace(/[^\d]/g, "") || "8801711388418";
  const message = encodeURIComponent(
    `Hello ${teacherName}, I saw "${courseTitle}" on TheStandardStudy and would like to confirm schedule, availability, fee, and enrolment details.`,
  );
  return `https://wa.me/${digits}?text=${message}`;
}

export function buildCallUrl(phone: string): string {
  const sanitized = phone.replace(/[^\d+]/g, "") || OWNER_WHATSAPP;
  return `tel:${sanitized}`;
}

export function formatFee(amount: number, currency: string): string {
  if (!amount || amount <= 0) return "Ask on WhatsApp";
  if (currency.toUpperCase() === "BDT") return `৳${amount.toLocaleString()}`;
  if (currency.toUpperCase() === "USD") return `$${amount.toLocaleString()}`;
  if (currency.toUpperCase() === "GBP") return `£${amount.toLocaleString()}`;
  return `${currency} ${amount.toLocaleString()}`;
}

/**
 * Download an authorized past paper or open its official exam board portal.
 */
export function downloadPaperFile(paper: PastPaperRecord): void {
  if (paper.licenseStatus === "Takedown") return;

  if (paper.pdfUrl) {
    const a = document.createElement("a");
    a.href = paper.pdfUrl;
    a.download = `${paper.syllabusCode}-${paper.year}-${paper.paper.replace(/\s+/g, "_")}.pdf`;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }

  if (paper.officialUrl) {
    const a = document.createElement("a");
    a.href = paper.officialUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
}
