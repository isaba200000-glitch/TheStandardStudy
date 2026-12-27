import type { RoadmapPhase } from "@/components/shared/roadmap-checklist";

export interface StudyProject {
  id: string;
  subject: string;
  title: string;
  duration: string;
  goal: string;
  steps: string[];
  outcome: string;
  aiPrompt: string;
}

export const SSC_ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: "ssc-w1-2",
    tag: "Weeks 1 – 2",
    title: "Build Strong Textbook Basics",
    goal: "Read NCTB English Version chapters clearly and list every formula & definition.",
    milestones: [
      { id: "ssc-m1", label: "Finish Physics (136) Ch. 1–4 notes & SI units sheet", xp: 40, tip: "Write formula, symbol meaning, and unit on one page." },
      { id: "ssc-m2", label: "Complete General Math (109) Algebra & Geometry theorem cards", xp: 40, tip: "Redraw every geometry proof once without looking." },
      { id: "ssc-m3", label: "Master Chemistry (137) Mole Concept & Chemical Bonding basics", xp: 40, tip: "Practice 10 balanced equations daily." },
      { id: "ssc-m4", label: "Summarize Biology (138) Cell Structure & Cell Division diagrams", xp: 35, tip: "Label diagrams cleanly — easy Creative Question marks." },
    ],
  },
  {
    id: "ssc-w3-4",
    tag: "Weeks 3 – 4",
    title: "Master Creative Questions (CQ)",
    goal: "Learn the exact (a) Knowledge, (b) Comprehension, (c) Application, (d) Higher-Order structure.",
    milestones: [
      { id: "ssc-m5", label: "Write 5 Physics CQs showing Given → Formula → Substitution → Unit", xp: 50, tip: "Never skip writing the SI unit in (c) and (d)." },
      { id: "ssc-m6", label: "Practice 10 English 1st Paper unseen comprehension & summary sets", xp: 35, tip: "Keep summaries to one-third of the passage length." },
      { id: "ssc-m7", label: "Solve 30 MCQ questions each from Math, Physics, and Chemistry", xp: 45, tip: "Circle the exact reason why you missed any MCQ." },
      { id: "ssc-m8", label: "Complete one SSC study-based project below and review with AI teacher", xp: 60 },
    ],
  },
  {
    id: "ssc-w5-6",
    tag: "Weeks 5 – 6",
    title: "Timed Board Paper Practice",
    goal: "Build speed and calm focus under real SSC exam timing.",
    milestones: [
      { id: "ssc-m9", label: "Sit 2 timed Physics (136) mock CQ + MCQ papers", xp: 55, tip: "Spend max 22 minutes per CQ." },
      { id: "ssc-m10", label: "Sit 2 timed General Math (109) full papers", xp: 55, tip: "Show rough working cleanly on the margin." },
      { id: "ssc-m11", label: "Revise ICT (154) Number Systems, Logic Gates & HTML tags", xp: 40, tip: "Snap a photo of any confusing truth table for AI explanation." },
      { id: "ssc-m12", label: "Fix your top 3 weak chapters using the Paper-Sheet Solver", xp: 50 },
    ],
  },
  {
    id: "ssc-w7-8",
    tag: "Weeks 7 – 8",
    title: "Final Polish & Exam Confidence",
    goal: "Light revision, practical notebooks, and steady sleep before board exams.",
    milestones: [
      { id: "ssc-m13", label: "Complete Physics, Chemistry & Biology practical records", xp: 45 },
      { id: "ssc-m14", label: "Do a full formula & diagram speed recall across all subjects", xp: 50 },
      { id: "ssc-m15", label: "Review every past mistake notebook page once", xp: 40 },
      { id: "ssc-m16", label: "Finish 2 calm full-syllabus dress-rehearsal days", xp: 75 },
    ],
  },
];

export const HSC_ROADMAP_PHASES: RoadmapPhase[] = [
  {
    id: "hsc-w1-2",
    tag: "Weeks 1 – 2",
    title: "Core Derivations & Foundations",
    goal: "Understand concepts deeply — not just rote memorization.",
    milestones: [
      { id: "hsc-m1", label: "Physics 1st Paper (174): Vectors, Dynamics & Work-Energy notes", xp: 45, tip: "Draw free-body diagrams on every mechanics problem." },
      { id: "hsc-m2", label: "Higher Math 1st Paper (265): Matrices, Straight Lines & Differentiation", xp: 45, tip: "Check signs and limits carefully at every line." },
      { id: "hsc-m3", label: "Chemistry 1st Paper (176): Qualitative Chemistry & Periodic Trends", xp: 45, tip: "Link quantum numbers directly to orbital shapes." },
      { id: "hsc-m4", label: "ICT (275): Number Systems, Boolean Algebra & C Programming basics", xp: 40, tip: "Write and trace at least 3 small C loops by hand." },
    ],
  },
  {
    id: "hsc-w3-4",
    tag: "Weeks 3 – 4",
    title: "CQ Problem-Solving & Multi-Step Math",
    goal: "Connect theory directly to stem-based HSC Creative Questions.",
    milestones: [
      { id: "hsc-m5", label: "Solve 6 HSC Physics stem problems with neat diagram + SI check", xp: 55 },
      { id: "hsc-m6", label: "Practice 20 Higher Math calculus & trigonometry problems", xp: 55 },
      { id: "hsc-m7", label: "Write clean balanced equations for Chemistry Energetics & Equilibrium", xp: 45 },
      { id: "hsc-m8", label: "Complete one HSC study-based project below with clear findings", xp: 65 },
    ],
  },
  {
    id: "hsc-w5-6",
    tag: "Weeks 5 – 6",
    title: "2nd Paper Mastery & Timed Drills",
    goal: "Balance 1st and 2nd paper speed for both board exams and university prep.",
    milestones: [
      { id: "hsc-m9", label: "Sit 2 timed Physics 1st/2nd Paper CQ sets", xp: 60 },
      { id: "hsc-m10", label: "Sit 2 timed Higher Math CQ + 25-MCQ drills", xp: 60 },
      { id: "hsc-m11", label: "Practice Chemistry Organic Reaction Roadmaps (no peeking)", xp: 50 },
      { id: "hsc-m12", label: "Snap photos of tough class notes and build AI summary flashcards", xp: 45 },
    ],
  },
  {
    id: "hsc-w7-8",
    tag: "Weeks 7 – 8",
    title: "Board Readiness & Admission Bridge",
    goal: "Lock in full accuracy, calm pacing, and strong conceptual recall.",
    milestones: [
      { id: "hsc-m13", label: "Final practical lab viva preparation (all science papers)", xp: 45 },
      { id: "hsc-m14", label: "One-page master formula sheet for Physics, Math & Chemistry", xp: 55 },
      { id: "hsc-m15", label: "Solve one full English 1st & 2nd Paper timed revision", xp: 45 },
      { id: "hsc-m16", label: "Complete final mistake-log sweep before exam week", xp: 75 },
    ],
  },
];

export const SSC_PROJECTS: StudyProject[] = [
  {
    id: "ssc-proj-phys",
    subject: "Physics (136)",
    title: "Home Ramp Friction & Speed Lab",
    duration: "1–2 hours",
    goal: "Measure how ramp angle changes the speed and acceleration of a rolling bottle or toy car.",
    steps: [
      "Prop a smooth wooden board or hardcover book at 3 different heights (e.g., 10 cm, 15 cm, 20 cm).",
      "Time how long an object takes to travel 1 meter using your phone stopwatch (3 trials per height).",
      "Calculate average speed (v = s / t) and plot Height vs Speed in your notebook.",
    ],
    outcome: "You will see potential energy turning into kinetic energy (mgh = ½mv²) with real data.",
    aiPrompt:
      "I am an SSC English Version student doing a simple Physics ramp project (mgh = 1/2 mv^2). Help me make a clean observation table, calculate average speed, and write a short conclusion.",
  },
  {
    id: "ssc-proj-chem",
    subject: "Chemistry (137)",
    title: "Natural pH Indicator with Red Cabbage or Turmeric",
    duration: "1 hour",
    goal: "Test everyday household liquids (lemon juice, baking soda water, soap, vinegar) for acidity.",
    steps: [
      "Mix turmeric powder with a little warm water and brush it onto small paper strips (or boil red cabbage water).",
      "Dip one strip into lemon juice, vinegar, plain water, soap water, and baking soda solution.",
      "Record the color change in a table and classify each as acidic, neutral, or basic.",
    ],
    outcome: "A clear, hands-on memory of acids, bases, and neutral solutions for CQ & MCQ exams.",
    aiPrompt:
      "Help me write a clean SSC Chemistry (English Version) project report for testing acids and bases using turmeric paper. Include a simple table, reaction idea, and safety note.",
  },
  {
    id: "ssc-proj-ict",
    subject: "ICT (154)",
    title: "Build Your First 1-Page Study Website in HTML",
    duration: "1–2 hours",
    goal: "Practice real HTML headings, lists, links, and tables from the SSC ICT syllabus.",
    steps: [
      "Create a plain text file named study.html on a computer (or write it in your notebook first).",
      "Add your exam timetable using an HTML <table> and a bulleted list of your favorite subjects.",
      "Open the file in a browser and check how each tag renders on screen.",
    ],
    outcome: "Exam HTML tag questions become effortless because you actually built one.",
    aiPrompt:
      "I am an SSC English Version student learning HTML for ICT (154). Show me a super simple, clean 1-page study timetable HTML example and explain each tag in plain English.",
  },
  {
    id: "ssc-proj-bio",
    subject: "Biology (138)",
    title: "Leaf Transpiration & Sunlight Observation",
    duration: "1 afternoon",
    goal: "Observe water vapor released by a green plant leaf and connect it to stomata.",
    steps: [
      "Gently tie a clean clear polythene bag around one leafy branch of a potted plant in sunlight.",
      "Do the same on a second branch kept in shade as a simple comparison.",
      "After 2–3 hours, compare water droplets inside both bags and note the difference.",
    ],
    outcome: "Direct visual proof of how sunlight and stomata drive transpiration.",
    aiPrompt:
      "Help me explain an SSC Biology transpiration leaf experiment in plain English, including what stomata do and how to answer a Creative Question (c) and (d) about it.",
  },
];

export const HSC_PROJECTS: StudyProject[] = [
  {
    id: "hsc-proj-phys",
    subject: "Physics 1st Paper (174)",
    title: "Simple Pendulum Gravity (g) Estimator",
    duration: "2 hours",
    goal: "Measure local acceleration due to gravity g using string, a small weight, and your phone timer.",
    steps: [
      "Tie a small key or coin to a string and test 4 lengths: 0.4 m, 0.6 m, 0.8 m, and 1.0 m.",
      "Time 10 full swings for each length and divide by 10 to find time period T.",
      "Plot L against T² and calculate g using T = 2π√(L/g).",
    ],
    outcome: "A classic HSC Physics practical mastered before lab viva day, including percentage error.",
    aiPrompt:
      "I am an HSC English Version student measuring gravity (g) with a simple pendulum. Walk me through plotting L vs T^2, finding the slope, and calculating percentage error in easy English.",
  },
  {
    id: "hsc-proj-math",
    subject: "Higher Math (265)",
    title: "Real-Life Optimization: Best Box Volume",
    duration: "1–2 hours",
    goal: "Use differentiation (dV/dx = 0) to build the largest open-top box from one A4 sheet of paper.",
    steps: [
      "Measure an A4 sheet (length L, width W) and write volume V(x) = x(L − 2x)(W − 2x).",
      "Differentiate V(x) to find the exact cut size x that maximizes volume.",
      "Cut, fold, and verify your math prediction against a smaller and larger cut.",
    ],
    outcome: "Calculus stops feeling abstract — you see maxima and minima work in your own hands.",
    aiPrompt:
      "Explain step by step how to find the maximum open-box volume from a 21 cm x 30 cm A4 sheet using HSC Higher Math differentiation. Keep it super clear.",
  },
  {
    id: "hsc-proj-chem",
    subject: "Chemistry (176/177)",
    title: "Organic Functional Group Flash-Poster",
    duration: "1.5 hours",
    goal: "Build a single wall map connecting alkane, alkene, alcohol, aldehyde, ketone, and carboxylic acid.",
    steps: [
      "Draw 6 clean boxes on one poster sheet — one for each major functional group.",
      "Connect them with arrows labeled with the reagent and temperature condition.",
      "Test yourself by covering one box and recalling how to convert into it.",
    ],
    outcome: "Rapid visual recall for HSC Organic Chemistry conversion stems.",
    aiPrompt:
      "Give me a clean, easy-to-draw conversion map between Alkane, Alkene, Alcohol, Aldehyde, and Carboxylic Acid for HSC Chemistry (English Version), with exact reagents.",
  },
  {
    id: "hsc-proj-ict",
    subject: "ICT (275)",
    title: "C Program: Exam Grade & GPA Calculator",
    duration: "1.5 hours",
    goal: "Combine C input/output, if-else conditions, and loops into a useful student tool.",
    steps: [
      "Write a short C program that takes marks for 5 subjects.",
      "Use if-else ladders to print each subject's letter grade and GPA point (A+ = 5.0 down to F = 0.0).",
      "Add a loop to compute the total average GPA and handle invalid marks (<0 or >100).",
    ],
    outcome: "Confidence with the exact C programming patterns tested in HSC ICT CQ questions.",
    aiPrompt:
      "Write a simple, student-friendly C program for HSC ICT (275) that inputs 5 subject marks and prints the GPA using if-else. Explain every line in simple English.",
  },
];
