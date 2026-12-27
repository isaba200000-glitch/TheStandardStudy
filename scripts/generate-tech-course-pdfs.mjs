import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve("artifacts/learnmate/public/courses");
fs.mkdirSync(OUT_DIR, { recursive: true });

/* Zero-dependency valid PDF 1.4 multi-page handbook generator
 * Fonts: F1 = Helvetica, F2 = Helvetica-Bold, F3 = Courier
 * Page size: A4 (595.28 x 841.89 pt)
 */
function pdfEscape(str) {
  return String(str)
    .replace(/[^\x20-\x7E]/g, (ch) => {
      const map = {
        "×": "x", "÷": "/", "−": "-", "–": "-", "—": "--",
        "°": " deg", "²": "^2", "³": "^3", "½": "1/2", "¼": "1/4",
        "Ω": "ohm", "μ": "u", "Δ": "Delta ", "π": "pi", "θ": "theta",
        "α": "alpha", "β": "beta", "λ": "lambda", "η": "eta",
        "√": "sqrt", "→": "->", "←": "<-", "≥": ">=", "≤": "<=",
        "≈": "~=", "±": "+/-", "₁": "1", "₂": "2", "₃": "3", "₄": "4",
        "•": "-", "‘": "'", "’": "'", "“": '"', "”": '"', "…": "...",
        "৳": "BDT ", "✓": "[OK]", "✗": "[X]", "★": "*",
      };
      return map[ch] ?? "";
    })
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text, maxChars) {
  const out = [];
  for (const para of String(text).split("\n")) {
    const trimmed = para.trimEnd();
    if (!trimmed) {
      out.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let line = "";
    for (const w of words) {
      if ((line ? line + " " + w : w).length <= maxChars) {
        line = line ? line + " " + w : w;
      } else {
        if (line) out.push(line);
        line = w.length > maxChars ? w.slice(0, maxChars) : w;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

function buildPdf(pagesContent, meta) {
  const W = 595.28;
  const H = 841.89;
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const f1 = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const f2 = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const f3 = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>");

  const pageIds = [];
  const totalPages = pagesContent.length;

  pagesContent.forEach((cmds, idx) => {
    const pageNum = idx + 1;
    const parts = [...cmds];

    // Subtle footer on every non-cover page
    if (pageNum > 1) {
      parts.push("0.82 0.85 0.90 RG 0.6 w 48 44 m 547 44 l S");
      parts.push(
        `BT /F1 8 Tf 0.40 0.45 0.55 rg 48 30 Td (${pdfEscape(
          `${meta.shortTitle}  |  Beginner Handbook  |  Advanced Track: Robo Kids Academy`,
        )}) Tj ET`,
      );
      parts.push(
        `BT /F2 8 Tf 0.25 0.30 0.45 rg 492 30 Td (${pdfEscape(
          `Page ${pageNum} / ${totalPages}`,
        )}) Tj ET`,
      );
    }

    const stream = parts.join("\n");
    const contentId = addObj(
      `<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`,
    );
    const pageId = addObj(
      `<< /Type /Page /Parent PAGES_REF /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    pageIds.push(pageId);
  });

  const kids = pageIds.map((id) => `${id} 0 R`).join(" ");
  const pagesId = addObj(`<< /Type /Pages /Kids [ ${kids} ] /Count ${pageIds.length} >>`);

  for (let i = 0; i < objects.length; i++) {
    objects[i] = objects[i].replace("PAGES_REF", `${pagesId} 0 R`);
  }

  const infoId = addObj(
    `<< /Title (${pdfEscape(meta.title)}) /Author (Learnova AI & Robo Kids Academy) /Subject (Beginner Self-Paced Technology Course) >>`,
  );
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

function drawText(x, y, text, font = "F1", size = 10.5, rgb = [0.12, 0.15, 0.22]) {
  return `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg ${x} ${y} Td (${pdfEscape(text)}) Tj ET`;
}

function drawBox(x, y, w, h, fillRgb, strokeRgb = null) {
  let cmd = "";
  if (fillRgb) cmd += `${fillRgb[0]} ${fillRgb[1]} ${fillRgb[2]} rg ${x} ${y} ${w} ${h} re f\n`;
  if (strokeRgb) cmd += `${strokeRgb[0]} ${strokeRgb[1]} ${strokeRgb[2]} RG 0.8 w ${x} ${y} ${w} ${h} re S`;
  return cmd.trim();
}

function coverPage(course) {
  const [r, g, b] = course.accentRgb;
  const cmds = [
    // Deep navy cover background
    drawBox(0, 0, 595.28, 841.89, [0.06, 0.08, 0.18]),
    // Accent side bar
    drawBox(0, 0, 18, 841.89, [r, g, b]),
    // Top badge box
    drawBox(52, 725, 250, 26, [r, g, b]),
    drawText(64, 734, "LEARNOVA AI  |  BEGINNER HANDBOOK", "F2", 9, [1, 1, 1]),
    // Subtitle tag
    drawText(52, 668, `SELF-PACED ${course.track.toUpperCase()} COURSE  (${course.targetPages} PAGES)`, "F2", 11, [0.65, 0.78, 0.98]),
  ];

  // Title wrapped
  let y = 620;
  for (const line of wrapText(course.title, 26)) {
    cmds.push(drawText(52, y, line, "F2", 28, [1, 1, 1]));
    y -= 36;
  }

  // Summary paragraph
  y -= 18;
  for (const line of wrapText(course.tagline, 62)) {
    cmds.push(drawText(52, y, line, "F1", 12, [0.80, 0.85, 0.95]));
    y -= 19;
  }

  // What you will build card
  cmds.push(drawBox(52, 240, 492, 165, [0.11, 0.14, 0.28], [r, g, b]));
  cmds.push(drawText(72, 378, "WHAT YOU WILL LEARN INSIDE", "F2", 10, [0.65, 0.88, 0.98]));
  let ly = 352;
  for (const bullet of course.coverBullets) {
    cmds.push(drawText(72, ly, `- ${bullet}`, "F1", 10.5, [0.92, 0.95, 1]));
    ly -= 21;
  }

  // Robo Kids Academy callout box at bottom
  cmds.push(drawBox(52, 86, 492, 118, [0.09, 0.22, 0.24], [0.20, 0.78, 0.65]));
  cmds.push(drawText(72, 176, "READY FOR ADVANCED LEARNING?", "F2", 10, [0.45, 0.95, 0.80]));
  cmds.push(drawText(72, 152, "Continue from Beginner to Pro at Robo Kids Academy", "F2", 13, [1, 1, 1]));
  cmds.push(drawText(72, 129, "Co-Founded & Led by Mohammed Isaba Islam  |  Live Mentorship & Labs", "F1", 9.5, [0.82, 0.93, 0.92]));
  cmds.push(drawText(72, 108, "WhatsApp / Call: +880 1711-388418   |   IG: @robo_kids_academy", "F2", 9.5, [0.60, 0.98, 0.85]));

  return cmds;
}

function tocPage(course, lessons) {
  const [r, g, b] = course.accentRgb;
  const cmds = [
    drawBox(0, 770, 595.28, 72, [0.08, 0.11, 0.24]),
    drawText(48, 800, "TABLE OF CONTENTS & HOW TO USE THIS HANDBOOK", "F2", 14, [1, 1, 1]),
    drawText(48, 783, `${course.title}  |  Zero Prior Experience Needed`, "F1", 9.5, [0.75, 0.82, 0.96]),
  ];

  let y = 735;
  cmds.push(drawBox(48, y - 48, 499, 54, [0.94, 0.96, 1], [r, g, b]));
  cmds.push(drawText(62, y - 16, "HOW TO STUDY:", "F2", 9.5, [r, g, b]));
  cmds.push(drawText(62, y - 34, "Read 2-3 pages per day. Complete every mini-activity and check your answers honestly.", "F1", 9.5, [0.15, 0.18, 0.25]));

  y -= 78;
  cmds.push(drawText(48, y, "COURSE ROADMAP", "F2", 10, [0.35, 0.40, 0.52]));
  y -= 18;

  // Group into two clean columns if many items
  let colX = 48;
  const startY = y;
  lessons.forEach((item, idx) => {
    const label = `${idx + 1}. ${item.heading}`;
    const shortLabel = label.length > 34 ? label.slice(0, 31) + "..." : label;
    cmds.push(drawText(colX, y, shortLabel, "F1", 8.7, [0.14, 0.17, 0.24]));
    cmds.push(drawText(colX + 206, y, `p.${item.page}`, "F2", 8.7, [r, g, b]));
    y -= 19;
    if (idx === Math.floor(lessons.length / 2) - 1 && colX === 48) {
      colX = 305;
      y = startY;
    }
  });

  // Final box
  cmds.push(drawBox(48, 72, 499, 64, [0.93, 0.98, 0.96], [0.12, 0.65, 0.50]));
  cmds.push(drawText(62, 114, "YOUR NEXT STEP AFTER COMPLETING THIS PDF", "F2", 9.5, [0.06, 0.45, 0.35]));
  cmds.push(drawText(62, 95, "Move from beginner basics to real hardware, competitions, and advanced AI at Robo Kids Academy.", "F1", 9.2, [0.12, 0.25, 0.22]));
  cmds.push(drawText(62, 81, "Enquire via WhatsApp: 01711-388418   |   Instagram: @robo_kids_academy", "F2", 9, [0.08, 0.40, 0.32]));

  return cmds;
}

function lessonPage(course, unitNum, unitTitle, lesson) {
  const [r, g, b] = course.accentRgb;
  const cmds = [
    // Header strip
    drawBox(0, 772, 595.28, 70, [0.96, 0.97, 0.99]),
    drawBox(0, 772, 595.28, 3, [r, g, b]),
    drawText(48, 815, `MODULE ${unitNum}: ${unitTitle.toUpperCase()}`, "F2", 8.5, [r, g, b]),
    drawText(48, 792, lesson.heading, "F2", 15, [0.08, 0.11, 0.22]),
  ];

  let y = 744;

  // Big Idea Summary
  cmds.push(drawBox(48, y - 46, 499, 54, [0.94, 0.96, 1], [0.78, 0.83, 0.95]));
  cmds.push(drawText(62, y - 13, "BIG IDEA (PLAIN ENGLISH)", "F2", 8.5, [r, g, b]));
  let by = y - 29;
  for (const line of wrapText(lesson.bigIdea, 84).slice(0, 2)) {
    cmds.push(drawText(62, by, line, "F1", 9.5, [0.12, 0.16, 0.24]));
    by -= 13;
  }
  y -= 74;

  // Key Concepts
  cmds.push(drawText(48, y, "KEY CONCEPTS EXPLAINED SIMPLY", "F2", 9.5, [0.22, 0.26, 0.38]));
  y -= 18;
  for (const point of lesson.points) {
    const wrapped = wrapText(`- ${point}`, 86);
    for (const line of wrapped) {
      cmds.push(drawText(54, y, line, "F1", 9.8, [0.14, 0.17, 0.24]));
      y -= 14.5;
    }
    y -= 4;
  }

  // Analogy box
  y -= 8;
  const analogyLines = wrapText(lesson.analogy, 82).slice(0, 4);
  const analogyH = Math.max(54, 28 + analogyLines.length * 14);
  cmds.push(drawBox(48, y - analogyH + 10, 499, analogyH, [1, 0.97, 0.90], [0.85, 0.62, 0.18]));
  cmds.push(drawText(62, y - 6, "EVERYDAY ANALOGY", "F2", 8.5, [0.68, 0.44, 0.05]));
  let ay = y - 21;
  for (const line of analogyLines) {
    cmds.push(drawText(62, ay, line, "F1", 9.5, [0.25, 0.18, 0.06]));
    ay -= 13.5;
  }
  y -= analogyH + 10;

  // Code / Example / Checklist box
  if (lesson.exampleTitle && lesson.exampleLines?.length) {
    const exLines = lesson.exampleLines.slice(0, 10);
    const exH = 30 + exLines.length * 13.5;
    cmds.push(drawBox(48, y - exH + 10, 499, exH, [0.08, 0.10, 0.18]));
    cmds.push(drawText(62, y - 6, lesson.exampleTitle.toUpperCase(), "F2", 8.5, [0.55, 0.85, 1]));
    let ey = y - 22;
    for (const line of exLines) {
      cmds.push(drawText(62, ey, line.slice(0, 74), "F3", 8.8, [0.88, 0.93, 1]));
      ey -= 13;
    }
    y -= exH + 10;
  }

  // Try It Yourself mini-activity
  const taskLines = wrapText(lesson.activity, 82).slice(0, 4);
  const taskH = Math.max(58, 30 + taskLines.length * 14);
  cmds.push(drawBox(48, y - taskH + 10, 499, taskH, [0.93, 0.98, 0.95], [0.15, 0.65, 0.45]));
  cmds.push(drawText(62, y - 6, "TRY IT YOURSELF (5-MINUTE BEGINNER PRACTICE)", "F2", 8.5, [0.06, 0.46, 0.30]));
  let ty = y - 22;
  for (const line of taskLines) {
    cmds.push(drawText(62, ty, line, "F1", 9.4, [0.10, 0.25, 0.18]));
    ty -= 13.5;
  }
  y -= taskH + 12;

  // Quick Check Q&A
  cmds.push(drawText(48, y, "QUICK CHECK QUESTION", "F2", 9, [0.22, 0.26, 0.38]));
  y -= 15;
  for (const line of wrapText(lesson.checkQ, 86).slice(0, 2)) {
    cmds.push(drawText(48, y, line, "F2", 9.5, [0.10, 0.12, 0.20]));
    y -= 14;
  }
  cmds.push(drawText(48, Math.max(y - 2, 118), `Hint: ${lesson.checkHint}`.slice(0, 88), "F1", 8.7, [0.38, 0.42, 0.52]));

  // Subtle answer box pinned cleanly near footer
  cmds.push(drawBox(48, 62, 499, 44, [0.96, 0.97, 0.99], [0.82, 0.85, 0.90]));
  cmds.push(drawText(62, 91, "MODEL ANSWER", "F2", 8, [r, g, b]));
  const ansLine = wrapText(lesson.checkA, 84)[0] ?? "";
  cmds.push(drawText(62, 75, ansLine, "F1", 8.8, [0.15, 0.18, 0.25]));

  return cmds;
}

function roboKidsGraduationPage(course) {
  const [r, g, b] = course.accentRgb;
  const cmds = [
    drawBox(0, 0, 595.28, 841.89, [0.06, 0.08, 0.18]),
    drawBox(0, 0, 595.28, 12, [0.15, 0.82, 0.65]),
    drawBox(52, 732, 235, 24, [r, g, b]),
    drawText(64, 740, "CONGRATULATIONS  |  GRADUATION", "F2", 9, [1, 1, 1]),
    drawText(52, 682, "You Finished the Beginner Handbook!", "F2", 24, [1, 1, 1]),
    drawText(52, 650, `Next Level: Intermediate & Pro Mastery at Robo Kids Academy`, "F1", 12.5, [0.65, 0.95, 0.85]),
    drawBox(52, 440, 492, 180, [0.10, 0.14, 0.26], [0.20, 0.78, 0.65]),
    drawText(72, 594, "WHAT YOU UNLOCK IN ADVANCED ROBO KIDS ACADEMY TRACKS", "F2", 10, [0.45, 0.95, 0.80]),
    drawText(72, 566, "- Robotics: Autonomous PID bots, IMU fusion, ROS & competitions", "F1", 10.5, [0.92, 0.95, 1]),
    drawText(72, 540, "- Electronics: MOSFET drivers, KiCad 2-layer PCB design & ESP32 IoT", "F1", 10.5, [0.92, 0.95, 1]),
    drawText(72, 514, "- Machine Learning: Real datasets, scikit-learn, CNN image classifiers", "F1", 10.5, [0.92, 0.95, 1]),
    drawText(72, 488, "- AI & Innovation: Edge vision, prototypes & BYSIS medalist pitching", "F1", 10.5, [0.92, 0.95, 1]),
    drawText(72, 460, "- Direct mentorship led by Co-Founder & CEO Mohammed Isaba Islam", "F1", 10.5, [0.92, 0.95, 1]),
    drawBox(52, 230, 492, 175, [0.11, 0.13, 0.25], [r, g, b]),
    drawText(72, 376, "HOW TO JOIN ADVANCED LEARNING", "F2", 11, [0.75, 0.85, 1]),
    drawText(72, 344, "1. Message us on WhatsApp:  +880 1711-388418 (01711-388418)", "F2", 10.5, [1, 1, 1]),
    drawText(72, 318, `2. Mention: "I completed ${course.shortTitle} Beginner PDF"`, "F1", 10.5, [0.85, 0.90, 0.98]),
    drawText(72, 292, "3. Instagram:  @robo_kids_academy", "F1", 10.5, [0.85, 0.90, 0.98]),
    drawText(72, 266, "4. Learn more inside Learnova AI -> Technology Courses", "F1", 10.5, [0.85, 0.90, 0.98]),
    drawText(52, 152, "CERTIFICATE OF COMPLETION (SELF-PACED CHECKLIST)", "F2", 10, [0.65, 0.78, 0.98]),
    drawText(52, 124, "Student Name: ____________________________________   Date: ______________", "F1", 10.5, [0.85, 0.88, 0.95]),
    drawText(52, 92, `Completed all ${course.targetPages} pages of ${course.shortTitle}  |  Learnova AI x Robo Kids Academy`, "F1", 9, [0.65, 0.72, 0.86]),
  ];
  return cmds;
}

/* Helper to build concise, friendly beginner lessons */
function mk(heading, bigIdea, points, analogy, exampleTitle, exampleLines, activity, checkQ, checkHint, checkA) {
  return { heading, bigIdea, points, analogy, exampleTitle, exampleLines, activity, checkQ, checkHint, checkA };
}

const COURSES = [
  /* ───────────────── 1. ROBOTICS (34 pages total: Cover + TOC + 31 Lessons + Grad) ───────────────── */
  {
    file: "robotics-beginner-course.pdf",
    shortTitle: "Beginner Robotics",
    title: "Beginner Robotics Engineering Handbook",
    track: "Robotics",
    tagline: "A gentle, zero-experience guide to how robots sense, think, and move — with simple builds, safety habits, and beginner Arduino code.",
    accentRgb: [0.18, 0.45, 0.92],
    targetPages: 34,
    coverBullets: [
      "Understand Sense -> Think -> Act — the core loop of every robot",
      "Meet motors, batteries, wheels, chassis, sensors, and microcontrollers",
      "Read simple wiring maps and beginner Arduino sketches without stress",
      "Build your first obstacle-avoider and line-follower blueprint",
      "Upgrade smoothly into Pro Robotics at Robo Kids Academy",
    ],
    modules: [
      {
        title: "Meet Robotics",
        lessons: [
          mk("What Makes a Machine a Robot?", "A robot senses its surroundings, makes a decision with a brain, and moves or acts.",
            ["A toaster follows a timer only — it cannot sense if bread burns.", "A robot uses the 3-step loop: SENSE -> THINK -> ACT.", "Examples: robot vacuum, Mars rover, factory arm, line-follower car."],
            "Think of yourself crossing a road: eyes SENSE cars, brain THINKS when safe, legs ACT by walking.",
            "3-PART ROBOT CHECK", ["SENSE  -> Sensors (ultrasonic eyes, light sensors)", "THINK  -> Controller (Arduino, ESP32, Raspberry Pi)", "ACT    -> Actuators (DC motors, servos, buzzers, LEDs)"],
            "List 3 machines in your home and circle which ones have all three parts: Sense, Think, and Act.",
            "Is a simple desk fan a robot?", "Does it sense room temperature by itself?", "No — a plain fan has no sensor or decision-making brain."),
          mk("Everyday Robots Around Us", "Robots are already helping hospitals, farms, warehouses, and homes every day.",
            ["Service robots clean floors, deliver parcels, and mow lawns.", "Industrial arms weld cars with millimeter repeatability.", "Educational robots let students learn science with their hands."],
            "A robot is like a super-patient helper that never gets bored doing the exact same step 10,000 times.",
            "ROBOT FAMILIES", ["1. Wheeled bots   (rovers, line followers)", "2. Arm bots       (pick-and-place grippers)", "3. Flying drones  (quadcopters for cameras)", "4. Legged bots    (walking research robots)"],
            "Pick one job you dislike (tidying desk, watering plants) and sketch one sensor + one motor that could automate it.",
            "Which robot family is easiest for beginners?", "Look for fewer moving joints.", "Wheeled robots — they are stable, affordable, and easy to program."),
          mk("Safe Builder Habits & Workspace", "Good safety habits protect both your fingers and your electronics.",
            ["Always unplug the battery before changing wires on a robot.", "Keep metal tools and loose screws away from open battery terminals.", "Wear safety glasses when cutting plastic, zip ties, or soldering."],
            "Working with live battery wires is like repairing a bicycle chain while someone keeps pedaling.",
            "5-POINT PRE-POWER CHECK", ["[ ] Battery unplugged during wiring?", "[ ] Red (+) and Black (-) wires verified?", "[ ] No bare wire tips touching?", "[ ] Wheels lifted off table for first test?", "[ ] Fire-safe flat wooden/mat surface?"],
            "Tidy one small corner of your desk into a 'robot corner' with a cup for tiny screws and a notebook.",
            "Why lift wheels off the table on first test?", "What if motor code runs backwards?", "So your robot doesn't unexpectedly shoot off the desk and break."),
          mk("Your First Beginner Parts Kit", "You only need 6 affordable parts to build your first real robot.",
            ["Chassis (base plate), 2 geared DC motors, and 2 rubber wheels.", "1 free-spinning caster wheel so the bot stays balanced.", "Arduino Uno board, motor driver (L298N), battery pack, jumper wires."],
            "Think of the parts kit like LEGO: each block has one clear job and snaps cleanly together.",
            "STARTER SHOPPING CHECKLIST", ["1. 2WD Robot Chassis + 2 BO Geared Motors", "2. Arduino Uno + USB Cable", "3. L298N or TB6612 Motor Driver", "4. HC-SR04 Ultrasonic Sensor", "5. 4xAA or 2x18650 Battery Holder + Switch", "6. Male-to-Female & Male-to-Male Jumper Wires"],
            "Look up each item above online and note its approximate price in your notebook (do not buy yet).",
            "Why does a 2-wheel robot need a caster wheel?", "Think of a tricycle.", "A caster wheel adds a 3rd contact point so the chassis doesn't tip over."),
        ],
      },
      {
        title: "Bodies, Wheels & Movement",
        lessons: [
          mk("Chassis Shapes & Balance", "Where you place heavy parts like batteries decides whether your robot drives straight or wobbles.",
            ["Keep the heavy battery pack low and centered near the drive wheels.", "Wide wheelbases turn smoothly without tipping on corners.", "Cardboard, acrylic, and wood all make great beginner robot bases."],
            "Imagine carrying a heavy backpack high on one shoulder versus low and centered — balance feels totally different.",
            "CENTER OF GRAVITY RULE", ["Low + Centered battery  -> Stable turns", "High + Front battery    -> Tips forward when stopping", "Rear-heavy battery      -> Wheels slip when accelerating"],
            "Place a ruler on one finger to find its balance point. Tape a coin near one end and watch the balance point shift!",
            "Where should the heaviest battery pack sit?", "High or low?", "Low and near the center between the wheels for stability."),
          mk("DC Motors & Geared Motors", "Tiny fast motors spin quickly with weak force; gears trade speed for pulling strength.",
            ["Plain toy motors spin at 10,000 RPM but stall easily with fingers.", "Geared BO motors slow speed down to ~200 RPM with much higher torque.", "Reversing the + and - battery wires reverses spin direction."],
            "Low gear on a bicycle makes pedaling up a steep hill effortless — that is exactly what a gearbox gives a robot.",
            "SPEED vs TORQUE", ["High Speed + Low Torque   = Fast fan blade", "Low Speed  + High Torque  = Strong climbing robot wheel", "Tip: Always match left & right motor RPM ratings!"],
            "Test a spare battery + plain motor (briefly): gently touch the shaft to feel torque vs a geared motor.",
            "How do you reverse a DC motor's direction?", "Swap two wires.", "Swap the positive (+) and negative (-) wires connected to the motor."),
          mk("Differential Drive Steering", "Two wheels spinning at different speeds can drive forward, reverse, curve, or spin in place!",
            ["Both forward = straight ahead.", "Left forward, Right backward = spins clockwise on the spot.", "Left slow, Right fast = gentle curve to the left."],
            "Imagine pushing a shopping cart — push only the right side and the cart turns left.",
            "STEERING TRUTH TABLE", ["Action        | Left Motor | Right Motor", "Forward       | FORWARD    | FORWARD", "Reverse       | BACKWARD   | BACKWARD", "Spin Right    | FORWARD    | BACKWARD", "Turn Left     | STOP       | FORWARD"],
            "Put two coins on a desk representing wheels and act out all 5 rows of the steering truth table.",
            "How do you spin a 2WD robot in place?", "Opposite directions.", "Run the left wheel forward and right wheel backward at equal speed."),
          mk("Servo Motors for Arms & Heads", "Unlike DC motors that spin forever, a servo moves to an exact angle like 0° to 180°.",
            ["Great for robot grippers, radar-style sensor necks, and sorting gates.", "Uses 3 wires: Power (red), Ground (brown/black), Signal (orange/yellow).", "Standard SG90 micro servo runs safely on 5 V for light loads."],
            "A servo is like a clock hand that listens to your command: 'Point straight to 90 degrees and hold there!'",
            "ARDUINO SERVO SNIPPET", ["#include <Servo.h>", "Servo neck;", "void setup() { neck.attach(9); }", "void loop() {", "  neck.write(90); delay(1000); // look center", "  neck.write(30); delay(1000); // look right", "}"],
            "Draw a half-circle protractor labeled 0°, 90°, 180° and mark where a robot head should look left vs right.",
            "Which motor holds an exact 90-degree angle?", "DC or Servo?", "A servo motor — it has an internal angle sensor and gearbox."),
          mk("Batteries & Power Basics", "Motors love current, while tiny robot brains hate messy voltage drops.",
            ["AA alkaline packs (4xAA = 6 V) are safe and easy for first builds.", "Rechargeable NiMH or Li-Ion packs last much longer for testing.", "Never mix old and new batteries inside the same holder."],
            "Voltage is like water pressure in a hose; current (amps) is how much water flows each second.",
            "SIMPLE POWER MAP", ["Battery Pack (+6V to +9V) ---> Motor Driver Power IN", "Battery Ground (-)        ---> Common GND (ALL boards!)", "USB or 5V Regulated       ---> Arduino Brain Power"],
            "Check 3 devices at home (remote, toy, phone charger) and write down their voltage (V) numbers.",
            "Why must all GND (negative) wires connect together?", "Reference point.", "So the brain and motor driver share the exact same 0 V reference."),
          mk("Why We Need a Motor Driver", "An Arduino pin gives only tiny current — plugging a motor straight in can damage the board!",
            ["A motor driver (like L298N or TB6612FNG) acts as a power switch.", "Arduino sends tiny 'command signals'; the driver sends strong battery power.", "It also lets code flip motor direction cleanly without rewiring."],
            "You lightly tap the accelerator pedal (Arduino signal); the car engine (motor driver + battery) pushes the wheels.",
            "L298N PIN ROLES", ["IN1, IN2  -> Direction for Left Motor", "IN3, IN4  -> Direction for Right Motor", "ENA, ENB  -> Speed control (PWM 0 to 255)", "OUT1-OUT4 -> Connected to the two DC motors"],
            "Draw 4 boxes: Arduino, Motor Driver, Battery, and Left/Right Motors. Draw arrows showing power vs signals.",
            "Should you plug a DC motor directly into an Arduino pin?", "Remember current limits.", "No! Always connect DC motors through a motor driver board."),
        ],
      },
      {
        title: "Robot Brains & Beginner Code",
        lessons: [
          mk("Meet the Arduino Microcontroller", "A microcontroller is a tiny computer that runs one program over and over reliably.",
            ["Digital pins read ON/OFF (buttons, sensors) or turn LEDs ON/OFF.", "Analog pins (A0-A5) measure smooth values like light levels.", "GND pins are 0 V return paths; 5V pins supply small sensors."],
            "If a laptop is a Swiss Army knife, an Arduino is a laser-focused chef who cooks one recipe perfectly forever.",
            "MAIN ARDUINO ZONES", ["USB Port       -> Upload code from computer", "Digital 0-13   -> Buttons, LEDs, ultrasonic, drivers", "Analog A0-A5   -> Light, soil, temperature sensors", "Power 5V / GND -> Clean low-power supply"],
            "Print or sketch an Arduino Uno outline and label USB, GND, 5V, Digital 13, and Analog A0.",
            "Which pin type reads smooth light brightness?", "Digital or Analog?", "Analog pins (A0–A5) measure changing voltages smoothly."),
          mk("How Every Arduino Program Works", "Every Arduino sketch has just two main boxes: setup() and loop().",
            ["setup() runs ONCE right after power turns on (set pin modes).", "loop() repeats forever hundreds or thousands of times per second.", "Comments starting with // are human notes ignored by the chip."],
            "setup() is tying your shoelaces once before a race; loop() is taking step after step until you finish.",
            "MINIMAL SKETCH TEMPLATE", ["void setup() {", "  pinMode(13, OUTPUT); // run once", "}", "void loop() {", "  digitalWrite(13, HIGH); // turn LED ON", "  delay(500);             // wait 0.5 sec", "  digitalWrite(13, LOW);  // turn LED OFF", "  delay(500);", "}"],
            "Trace the sketch above on paper: if delay(500) changes to delay(100), does the LED blink faster or slower?",
            "How many times does setup() run on power-up?", "Once or forever?", "Exactly once each time the board powers on or resets."),
          mk("Variables: Robot Memory Boxes", "Variables let a robot remember numbers like distance, speed, or score.",
            ["int holds whole numbers (e.g. int speed = 150;).", "bool holds true/false (e.g. bool obstacleAhead = true;).", "Give variables clear names so your code reads like English."],
            "Think of a variable like a labeled jar: the label stays 'distance', and the number inside updates constantly.",
            "VARIABLE EXAMPLES", ["int motorSpeed = 180;     // 0 to 255", "int distanceCm = 24;      // sensor reading", "bool seeWall = false;     // true or false", "motorSpeed = motorSpeed - 30; // slow down!"],
            "Write 3 variable names you would create for a plant-watering robot (example: soilMoisture).",
            "Which type stores true or false?", "int or bool?", "bool (boolean) stores only true or false values."),
          mk("If / Else: Making Decisions", "if/else statements turn raw sensor numbers into smart robot choices.",
            ["Use < (less than), > (greater than), == (equals).", "Put the most urgent safety rule FIRST (like stopping before a wall).", "Indent lines inside { } so mistakes jump right out."],
            "If it is raining, grab an umbrella; else wear sunglasses — you use if/else logic every morning!",
            "OBSTACLE DECISION", ["if (distanceCm < 15) {", "  stopMotors();", "  turnRight();", "} else {", "  driveForward();", "}"],
            "Write an if/else rule in plain English for a night-light robot using a light sensor.",
            "What symbol checks if two numbers are equal in C++?", "One = or two ==?", "Two equals signs (==). One = assigns a value."),
          mk("PWM: Smooth Motor Speed", "PWM switches a pin ON and OFF super fast to control average speed or LED brightness.",
            ["analogWrite(pin, 0) = completely stopped (0%).", "analogWrite(pin, 128) = about half speed (50%).", "analogWrite(pin, 255) = full speed (100%)."],
            "Flipping a light switch very fast lets your room look half-bright — that is Pulse Width Modulation (PWM).",
            "SPEED CHECK", ["analogWrite(ENA, 255); // fast straightaway", "analogWrite(ENA, 160); // gentle corner speed", "analogWrite(ENA, 0);   // stopped completely"],
            "What percent speed is analogWrite(pin, 64)? Calculate 64 / 255 × 100%.",
            "What value gives full motor speed with analogWrite?", "0 to 255.", "255 gives 100% duty cycle (full speed)."),
          mk("Functions: Reusing Clean Code", "Functions bundle messy repeated steps into neat one-word commands.",
            ["Instead of typing 4 lines every turn, write one driveForward() function.", "Makes big robot programs short, readable, and easy to fix.", "You can test one function at a time before combining them."],
            "Calling a function is like pressing the 'Popcorn' button on a microwave instead of programming power and time manually.",
            "CLEAN ROBOT COMMANDS", ["void stopRobot() {", "  digitalWrite(IN1, LOW); digitalWrite(IN2, LOW);", "  digitalWrite(IN3, LOW); digitalWrite(IN4, LOW);", "}", "// Later inside loop():", "stopRobot();"],
            "Design 4 function names you'd want in a pet-feeder robot (e.g. openGate(), playChime()).",
            "Why do programmers group code into functions?", "Think readability.", "To reuse actions cleanly, avoid typos, and debug faster."),
          mk("Debugging With Serial Monitor", "The Serial Monitor lets your robot print messages straight to your laptop screen.",
            ["Call Serial.begin(9600); inside setup().", "Print sensor values using Serial.println(distanceCm);", "90% of 'broken' robots just have a flipped wire or unexpected sensor number."],
            "Serial Monitor is a walkie-talkie letting you ask the robot: 'What number are your eyes seeing right now?'",
            "SERIAL DEBUG EXAMPLE", ["Serial.begin(9600);", "// inside loop():", "Serial.print(\"Distance: \");", "Serial.print(distanceCm);", "Serial.println(\" cm\");"],
            "If your bot turns right even with no wall, what single value would you print first?",
            "Which line opens the Serial connection?", "Inside setup().", "Serial.begin(9600); inside setup()."),
        ],
      },
      {
        title: "Sensors: Robot Senses",
        lessons: [
          mk("Ultrasonic Distance Sensor (HC-SR04)", "Like bats and dolphins, ultrasonic sensors bounce silent sound waves to measure distance.",
            ["TRIG pin sends a short sound ping; ECHO pin listens for the echo.", "Time between ping and echo gives distance in centimeters.", "Works great from ~2 cm to 300 cm on hard flat walls."],
            "Shouting across a canyon and counting seconds until the echo returns tells you how far away the cliff is.",
            "DISTANCE FORMULA", ["distanceCm = (echoDuration * 0.0343) / 2;", "// Why divide by 2?", "// Sound goes TO the wall AND BACK!"],
            "If sound takes 0.002 seconds round-trip (speed = 34,300 cm/s), calculate how far the wall is.",
            "Why do we divide the echo travel time by 2?", "Round trip!", "Because the sound travels to the obstacle and back again."),
          mk("Infrared (IR) Line Sensors", "IR sensors shine invisible light down and measure how much bounces back from the floor.",
            ["White surfaces reflect lots of IR light back to the receiver.", "Black tape absorbs IR light, sending a different reading.", "Two IR sensors placed slightly apart let a robot track a track effortlessly."],
            "Like walking along a white hallway with a flashlight: dark puddles look noticeably dimmer than bright tiles.",
            "2-SENSOR LINE LOGIC", ["Left   | Right  | Robot Action", "WHITE  | WHITE  | Drive Forward", "BLACK  | WHITE  | Turn Left slightly", "WHITE  | BLACK  | Turn Right slightly", "BLACK  | BLACK  | Stop (T-junction/finish)"],
            "Draw a black curved track on paper and trace what the robot should do if only the right sensor sees black.",
            "Which absorbs more IR light: black tape or white paper?", "Black.", "Black tape absorbs more IR light; white paper reflects more."),
          mk("Light Sensors (LDR)", "A Light Dependent Resistor changes resistance depending on how bright the room is.",
            ["Dark room = high resistance; bright sunlight = low resistance.", "Used in automatic street lamps and sunlight-seeking robots.", "Always pair with a fixed resistor (10 k ohm) to read cleanly on A0."],
            "Think of an LDR as sunglasses that open wide in darkness and squint shut in bright sun.",
            "AUTO NIGHT LAMP LOGIC", ["int lightLevel = analogRead(A0);", "if (lightLevel < 300) {", "  digitalWrite(LED_PIN, HIGH); // room is dark", "} else {", "  digitalWrite(LED_PIN, LOW);  // room is bright", "}"],
            "Name two useful gadgets you could build with one LDR and one small LED.",
            "Which Arduino pin reads an LDR voltage divider?", "Analog pin.", "An analog input pin such as A0."),
          mk("Push Buttons & Bump Switches", "Physical bump switches let a robot know instantly if it gently tapped an object.",
            ["Great backup sensor if an ultrasonic wave misses a thin table leg.", "Use INPUT_PULLUP so you don't even need an extra resistor.", "LOW means pressed; HIGH means released with INPUT_PULLUP."],
            "Like a cat's whiskers alerting it the exact instant it brushes beside a chair leg.",
            "CLEAN BUTTON SETUP", ["pinMode(2, INPUT_PULLUP);", "if (digitalRead(2) == LOW) {", "  stopMotors(); // bumper hit!", "  driveBackward(400);", "}"],
            "Sketch where two tiny bump switches should sit on the front corners of a cleaning robot.",
            "With INPUT_PULLUP, does pressing a button read HIGH or LOW?", "Inverted!", "LOW — pressing connects the pin directly to GND."),
          mk("Buzzers & Status LEDs", "Lights and beeps turn your robot into a friendly communicator you can read instantly.",
            ["Green LED = Ready / Driving; Red LED = Obstacle stopped!", "Piezo buzzer plays short beep codes to confirm startup or low battery.", "Always use a 220 ohm resistor in series with every LED."],
            "Traffic lights keep drivers safe without words — tiny LEDs tell you exactly what mode your robot is in.",
            "SIMPLE BEEP PATTERN", ["tone(8, 880, 150);  // crisp 880 Hz beep", "delay(200);", "tone(8, 1200, 150); // happy rising chirp"],
            "Create a 3-LED status code legend for your dream robot (Power, Searching, Alert).",
            "What component always protects an LED from burning out?", "Limits current.", "A series resistor (commonly 220 ohm or 330 ohm)."),
          mk("Sensor Noise & Averaging", "Real sensors wobble slightly — taking 3 quick readings smooths out bumpy mistakes.",
            ["If ultrasonic reads 45, 44, 210, 45 — the 210 is a stray glitch.", "Average 3-5 readings before making a steering decision.", "Keep sensor wires short and tidy away from noisy motor leads."],
            "Checking the weather twice before leaving home saves you from one weird gust of wind.",
            "3-SAMPLE AVERAGE", ["int r1 = readDistance();", "int r2 = readDistance();", "int r3 = readDistance();", "int avg = (r1 + r2 + r3) / 3;"],
            "Compute the average of readings 22 cm, 24 cm, and 20 cm. Why is it steadier than one sample?",
            "Why should we average 3 sensor readings?", "Noise filtering.", "To smooth out random spikes or noisy single measurements."),
        ],
      },
      {
        title: "Beginner Builds & Next Steps",
        lessons: [
          mk("Project 1 Plan: Obstacle-Avoiding Car", "Put your motors, L298N driver, and ultrasonic sensor together into one classic build!",
            ["Mount HC-SR04 facing straight forward at bumper height.", "Set safe stopping threshold at 20 cm so momentum doesn't hit walls.", "On obstacle: stop -> beep -> back up 0.4 s -> turn right -> continue."],
            "It works just like a tiny robot explorer mapping your bedroom floor without bumping furniture.",
            "BUILD CHECKLIST", ["[ ] Chassis + motors + caster assembled", "[ ] L298N wired to OUT1-OUT4 & battery", "[ ] HC-SR04 wired to 5V, GND, TRIG, ECHO", "[ ] Upload distance test first before driving!"],
            "Write a short flowchart with 4 boxes showing what your car does from start to obstacle recovery.",
            "What should you test FIRST before letting the car drive?", "Sensor alone.", "Test ultrasonic readings on Serial Monitor with wheels lifted."),
          mk("Project 2 Plan: Line-Following Robot", "Use two IR sensors straddling black electrical tape on a bright poster board.",
            ["Tape width: 1.5 to 2 cm smooth matte black electrical tape.", "Keep corners gentle at first (large curve radius).", "Start slow (PWM ~130) so sensors have plenty of time to react."],
            "Like gently correcting a bicycle handlebar the moment your front tire drifts near the painted edge.",
            "TUNE SLOWLY TIP", ["1. Slow straight speed: PWM 130", "2. Adjust IR sensor potentiometer until LED flips cleanly", "3. Raise speed gradually once it finishes 3 full laps"],
            "Draw a simple oval track with one gentle S-curve where you'd test your line follower.",
            "Why use PWM ~130 instead of 255 on first test?", "Control.", "Slower speed lets sensors react in time without overshooting curves."),
          mk("Project 3 Plan: Smart Sorting Gate", "Combine an IR sensor and a servo arm to sort dark vs light blocks on a chute.",
            ["No wheels needed — great desktop robotics build!", "IR detects block arrival; servo tilts left or right to guide it.", "Add a simple counter variable to tally items sorted in Serial Monitor."],
            "This is the tiny beginner cousin of real parcel-sorting conveyor systems in modern warehouses.",
            "MINI LOGIC", ["if (sensorSeesBlock()) {", "  if (isLightColor()) gate.write(45);", "  else                gate.write(135);", "  delay(800); gate.write(90);", "}"],
            "Sketch a cardboard ramp tilted gently toward a servo arm flipper.",
            "Which actuator fits a tilting sorting gate best?", "Exact angles.", "A servo motor (moves smoothly to 45°, 90°, and 135°)."),
          mk("Troubleshooting Like a Calm Engineer", "When a robot acts weird, check ONE thing at a time instead of guessing wildly.",
            ["Rule 1: Check battery voltage first (weak batteries cause random resets).", "Rule 2: Check common GND wire connecting driver and Arduino.", "Rule 3: Swap test left/right motor wires if one wheel runs backwards."],
            "A doctor checks pulse and temperature before guessing — engineers follow a calm checklist too.",
            "FAST FIX TABLE", ["Symptom            | Most Likely Cause", "Nothing turns on   | Dead battery / loose switch", "One wheel backward | Swap that motor's 2 wires", "Random resets      | Weak battery or missing cap", "0 cm on HC-SR04    | TRIG/ECHO wires swapped"],
            "Add one tricky bug you've encountered before (or imagine) and write its 1-line fix.",
            "What is the #1 check when an Arduino keeps resetting?", "Power.", "Check battery charge / voltage drop when motors turn on."),
          mk("Simple Robotics Glossary (A–Z)", "Plain-English definitions of the 10 words every young builder should know.",
            ["Actuator: part that creates motion (motor, servo).", "Firmware: the program uploaded onto the microcontroller.", "PWM: rapid switching signal used to vary speed or brightness."],
            "Bookmark this page whenever a robotics blog uses fancy terms — you already know the core ideas!",
            "KEY TERMS", ["Chassis   -> Physical frame holding parts", "GND       -> 0 V common return wire", "IRQ/Pin   -> Electrical connection leg on a board", "Sensor    -> Measures light, sound, touch, distance", "Torque    -> Turning/twisting pushing strength"],
            "Quiz yourself by covering the right column above and explaining each word in your own voice.",
            "What is 'torque' in plain English?", "Twisting strength.", "Turning force — helps wheels climb ramps without stalling."),
          mk("Beginner Robotics Quiz (Part 1)", "Test what you've learned so far — no stress, check hints right below!",
            ["1. What is the 3-step loop of every robot?", "2. Which motor holds an exact 0°–180° angle?", "3. Why do we connect DC motors through an L298N driver?"],
            "Testing yourself lightly builds way stronger memory than just re-reading pages!",
            "MULTIPLE CHOICE CHECK", ["4. PWM value for ~50% speed:", "   A) 0   B) 64   C) 128   D) 255", "5. HC-SR04 measures distance using:", "   A) Magnets  B) Sound waves  C) Cameras  D) Smoke"],
            "Circle or write down your 5 answers before reading the answer key at the bottom.",
            "Ready to verify all 5?", "Count how many you nailed!", "1: Sense-Think-Act | 2: Servo | 3: Safe power | 4: C (128) | 5: B (Sound waves)."),
          mk("Beginner Robotics Quiz (Part 2)", "Five more quick checks before you celebrate finishing your beginner handbook.",
            ["6. True or False: Black tape reflects MORE IR light than white paper.", "7. Where should the heaviest battery sit on a wheeled bot?", "8. Which function runs only ONCE at power-up?"],
            "Even engineers double-check fundamentals before building complex autonomous bots!",
            "CODE CHECK", ["9. Which line prints to laptop screen?", "   A) Serial.println(x);   B) pinMode(x);", "10. Common GND connects:", "   A) Only motors   B) ALL power & logic boards"],
            "Score yourself out of 10 across Parts 1 & 2! Anything under 8? Re-read that short lesson.",
            "Check Part 2 answers!", "See bottom box.", "6: False | 7: Low & centered | 8: setup() | 9: A | 10: B (all boards)."),
          mk("Your 30-Day Beginner Build Roadmap", "A realistic, fun schedule spending just 30–40 minutes a day.",
            ["Week 1: Learn parts, safety rules, and blink your first LED.", "Week 2: Wire motors + L298N driver and test steering table.", "Week 3: Add HC-SR04 + IR sensors and verify Serial Monitor numbers."],
            "Small steady steps beat one giant stressful weekend every single time.",
            "WEEK 4 MILESTONE", ["Day 22-25: Assemble Obstacle-Avoiding Car", "Day 26-28: Test Line Follower on tape oval", "Day 29-30: Film a 30-sec demo for friends/family!", "Next step: Join Robo Kids Academy for Pro builds!"],
            "Write today's date + your personal 30-day goal right inside your notebook.",
            "What matters more: building fast or testing step by step?", "Steady wins!", "Testing one small part at a time makes building faster and calmer."),
        ],
      },
    ],
  },

  /* ───────────────── 2. ELECTRONICS (32 pages total: Cover + TOC + 29 Lessons + Grad) ───────────────── */
  {
    file: "electronics-beginner-course.pdf",
    shortTitle: "Beginner Electronics",
    title: "Beginner Electronics & Circuits Handbook",
    track: "Electronics",
    tagline: "Understand voltage, current, resistors, LEDs, breadboards, and safe switches from absolute zero — no scary university math required.",
    accentRgb: [0.06, 0.58, 0.52],
    targetPages: 32,
    coverBullets: [
      "See electricity clearly with simple water-pipe analogies",
      "Build solder-free circuits quickly on a standard breadboard",
      "Master Ohm's Law, LED resistors, switches, diodes & capacitors",
      "Use a beginner digital multimeter to test voltage & continuity",
      "Advance to PCB Design & ESP32 IoT at Robo Kids Academy",
    ],
    modules: [
      {
        title: "Electricity Made Simple",
        lessons: [
          mk("What Is an Electric Circuit?", "Electricity only flows when it has one complete closed loop back to where it started.",
            ["Open loop (broken wire or OFF switch) = zero flow.", "Closed loop (complete path) = current lights LEDs or spins motors.", "Every battery has two ends: Positive (+) and Negative (-)."],
            "Think of a circular running track — if a bridge is missing, runners stop until the path closes again.",
            "BASIC LOOP", ["[ + Battery ] ---> Switch ---> LED ---> Resistor ---> [ - Battery ]", "Break ANY single arrow -> LED turns OFF immediately!"],
            "Trace the loop in a flashlight: battery -> switch -> bulb -> metal spring -> back to battery.",
            "Does current flow in an open circuit?", "No closed path.", "No — current requires a complete closed loop."),
          mk("Voltage (V): Electrical Push", "Voltage measures how hard a battery pushes electric charges around a loop.",
            ["Measured in Volts (V): AA cell = 1.5 V, USB = 5 V, 9V block = 9 V.", "Higher voltage pushes stronger (too high can burn delicate LEDs!).", "Safety note: beginner batteries (3V–9V) are safe to touch carefully."],
            "Voltage is like water pressure inside a garden hose — high pressure blasts water farther.",
            "COMMON SAFE VOLTAGES", ["Single AA cell      : 1.5 V", "USB phone port      : 5.0 V", "9V rectangular cell : 9.0 V", "Mains wall outlet   : 220V (NEVER touch or experiment!)"],
            "Check 3 everyday battery-powered items and list each battery's voltage rating.",
            "What unit is electrical voltage measured in?", "Named after Volta.", "Volts (V)."),
          mk("Current (I): The Flow Rate", "Current tells you how many electric charges pass a spot every second.",
            ["Measured in Amperes (A) or milliamps (mA). 1 A = 1,000 mA.", "A tiny LED sips only ~15 mA; a robot motor drinks 300–1000 mA.", "A device only pulls the current it needs (unless shorted!)."],
            "If voltage is water pressure, current is how many liters of water rush through the pipe each second.",
            "TYPICAL CURRENTS", ["Small LED            : 10 - 20 mA", "Arduino Uno idle     : ~45 mA", "Hobby DC motor       : 200 - 800 mA", "Phone fast charger   : 2,000 - 3,000 mA (2-3 A)"],
            "Convert 0.25 A to milliamps (mA). Hint: multiply by 1,000!",
            "How many milliamps (mA) equal 1 Ampere (A)?", "milli = thousandth.", "1,000 mA = 1 A."),
          mk("Resistance (R): The Narrow Pipe", "Resistors slow down current gently so delicate parts stay cool and safe.",
            ["Measured in Ohms (ohm). 1 k ohm = 1,000 ohm.", "Every resistor has painted color bands indicating its value.", "Resistors work in EITHER direction — no + or - leg!"],
            "Pinching a garden hose slightly slows the jet down — that is exactly what a resistor does.",
            "BEGINNER RESISTOR SET", ["220 ohm   -> Protects LEDs on 5 V", "330 ohm   -> Protects LEDs on 5 V–9 V", "1 k ohm   -> General signal / transistor base", "10 k ohm  -> Pull-up / pull-down button pins"],
            "Take any resistor from a kit and notice how it has NO polarity stripe — it works either way round.",
            "Does a plain resistor care which way you plug it in?", "No +/- polarity.", "No — resistors are non-polarized."),
          mk("Ohm's Law Without Fear", "One tiny 3-letter formula links Voltage, Current, and Resistance forever: V = I × R.",
            ["Cover the letter you want in the triangle: V = I*R, I = V/R, R = V/I.", "Always use Volts, Amps (NOT mA!), and Ohms.", "Example: 6 V across 300 ohm -> I = 6 / 300 = 0.02 A (20 mA)."],
            "Higher push (V) boosts flow (I); tighter squeeze (R) lowers flow (I).",
            "OHM'S LAW TRIANGLE", ["        V", "      -----", "      I x R", "V = 5V, R = 1000 ohm  => I = 0.005 A = 5 mA"],
            "Calculate the current when a 9 V battery drives a 450 ohm resistor. Check your answer below!",
            "9 V across a 450 ohm resistor gives what current?", "I = V / R.", "9 / 450 = 0.02 A (20 mA)."),
          mk("Short Circuits & Safety Rules", "A short circuit gives electricity an easy zero-resistance shortcut — causing heat!",
            ["Connecting + straight to - with a bare wire makes wires HOT fast.", "Always include a load (LED+resistor, motor, buzzer) in every loop.", "Stay strictly under 12 V DC battery packs while learning."],
            "It is like opening a dam wall with nothing in the way — dangerous surge, zero useful work.",
            "GOLDEN SAFETY RULES", ["1. NEVER poke anything into mains wall sockets.", "2. Disconnect battery before rewiring.", "3. If a part smells hot, unplug IMMEDIATELY.", "4. Store Li-Po/9V cells safely so tips cannot touch metal."],
            "Inspect one power cable in your room (unplugged) to confirm the rubber insulation has zero cracks.",
            "Why do we never connect battery + directly to -?", "Short circuit!", "Zero resistance creates huge current, extreme heat, and damage."),
        ],
      },
      {
        title: "Breadboards & Core Components",
        lessons: [
          mk("How a Breadboard Works Inside", "Breadboards let you snap and rearrange circuits in seconds with zero soldering!",
            ["Top & bottom long rails (+ red / - blue) run HORIZONTALLY.", "Middle 5-hole rows (a–e and f–j) connect VERTICALLY inside.", "The center gap keeps left and right IC chip legs separated."],
            "Hidden metal clips underneath act like tiny underground jumper wires linking groups of 5 holes.",
            "CONNECTION MAP", ["(+) o o o o o o o o o   [connected left-to-right]", "(-) o o o o o o o o o   [connected left-to-right]", "1   a-b-c-d-e  | gap |  f-g-h-i-j  [each group of 5 linked]"],
            "Draw a tiny 5-row breadboard on paper and highlight which holes are wired together internally.",
            "Do holes a1 and f1 connect across the center gap?", "The canyon splits them.", "No — the center gap separates columns a–e from f–j."),
          mk("LEDs: Light Emitting Diodes", "LEDs glow brightly with tiny current — and act like one-way streets for electricity.",
            ["LONG leg = Anode (+ positive); SHORT leg / flat edge = Cathode (-).", "If plugged backwards, it simply won't light (usually safe!).", "ALWAYS put a 220–330 ohm resistor in series or the LED burns out."],
            "Think of an LED like a turnstile gate: current pushes smoothly through one direction only.",
            "LED RESISTOR RULE (5 V)", ["R = (V_supply - V_led) / I_led", "Red LED (~2 V, 15 mA): (5 - 2) / 0.015 = 200 ohm", "Pick next standard value -> 220 ohm!"],
            "Check an LED closely: list the two clues that identify the negative (-) side (short leg & flat rim).",
            "Which LED leg connects toward the positive (+) side?", "Long = positive.", "The longer leg (anode)."),
          mk("Switches & Push Buttons", "Switches simply open or close the metal bridge inside your circuit.",
            ["Momentary push button: ON only while your finger holds it down.", "Toggle / slide switch: stays locked ON or OFF until flipped.", "Connect across opposite corners on a 4-leg breadboard button to be safe."],
            "A drawbridge either drops down (closed = ON) or lifts up (open = OFF).",
            "SIMPLE SWITCH CIRCUIT", ["+5V ---> Push Button ---> 220 ohm ---> LED ---> GND", "Hold button = LED ON  |  Release = LED OFF"],
            "Find 3 different switch types in your home (rocker, slide, push button) and sketch their symbols.",
            "Why wire a 4-pin breadboard button diagonally?", "Avoid shorting.", "Diagonal corners guarantee switching regardless of orientation."),
          mk("Potentiometers: Dimmer Knobs", "A potentiometer is a twistable resistor that adjusts brightness, volume, or sensor thresholds.",
            ["3 pins: outer pins connect to 5 V and GND; middle pin outputs variable voltage.", "Turning the knob smoothly slides between 0 V and 5 V.", "Found inside volume dials, joysticks, and sensor sensitivity screws."],
            "Like sliding your finger up and down a guitar string to change pitch smoothly.",
            "POTENTIOMETER PINS", ["Pin 1 (left)   -> GND (0 V)", "Pin 2 (middle) -> Wiper Output (0–5 V)", "Pin 3 (right)  -> +5 V"],
            "Draw a volume knob circuit powering an LED dimmer using a potentiometer + safety resistor.",
            "Which pin outputs the changing voltage on a pot?", "Center leg.", "The middle pin (wiper)."),
          mk("Diodes: One-Way Safety Valves", "Diodes protect expensive boards if someone accidentally connects a battery backwards!",
            ["Silver stripe marks the cathode (negative exit side).", "Allows current to flow forward; blocks reverse current.", "Small voltage drop (~0.7 V for silicon 1N4007 diodes)."],
            "A diode works like a check valve in a water pump — water flows forward, never backward.",
            "COMMON BEGINNER DIODE", ["1N4007 : General reverse-polarity protection", "1N4148 : Fast small-signal switching", "Band side = exit arrow tip on schematic symbol"],
            "Sketch the triangle-and-bar diode symbol and mark which end has the silver stripe.",
            "What does the silver band on a diode show?", "Negative exit.", "The cathode (direction current exits toward GND)."),
          mk("Capacitors: Mini Energy Tanks", "Capacitors store tiny bursts of electrical charge and smooth out bumpy voltages.",
            ["Measured in microfarads (uF). Bigger number = bigger mini-tank.", "Electrolytic (can-shaped) capacitors HAVE + and - polarity (watch stripe!).", "Ceramic (tiny yellow discs) have NO polarity — insert either way."],
            "Imagine a small rooftop water tank that keeps taps steady whenever city pressure dips briefly.",
            "TWO MAIN TYPES", ["Ceramic disc (0.1 uF)     : No polarity, filters noise", "Electrolytic (100-1000 uF): Marked '-' stripe, smooths power", "Fun demo: LED fades slowly when battery is unplugged!"],
            "Look at any old circuit board photo online and spot 2 round electrolytic capacitors.",
            "Which capacitor type has a negative (-) stripe?", "Can-shaped.", "Electrolytic capacitors are polarized — watch the stripe!"),
          mk("Transistors: Tiny Electronic Switches", "Transistors let a whisper-small signal switch on a much larger motor, buzzer, or lamp.",
            ["Three legs on a BJT transistor: Base (B), Collector (C), Emitter (E).", "Tiny current into Base unlocks strong current from Collector to Emitter.", "Always put a 1 k ohm resistor on the Base leg."],
            "Think of tapping a light water valve handle (Base) that opens a huge fire hydrant (Collector -> Emitter).",
            "NPN SWITCH RULE (2N2222)", ["Base (small signal)  <- 1 k ohm <- Microcontroller pin", "Collector            <- Load (LED strip / buzzer / motor)", "Emitter              -> GND (0 V)"],
            "List one gadget where a weak light sensor switches on a brighter lamp using a transistor.",
            "What are the 3 legs of a BJT transistor called?", "B, C, E.", "Base, Collector, and Emitter."),
          mk("Relays: Switching Big Loads Safely", "A relay uses a tiny electromagnet to physically click a heavy switch ON and OFF.",
            ["Used in home automation (smart lights, pumps, fans).", "Completely isolates low-voltage control side from high-power side.", "Beginners should practice clicking relays with low-voltage DC lamps only!"],
            "It's like flipping a wall switch using a tiny motorized finger — click!",
            "RELAY MODULE PINS", ["Control side : VCC, GND, IN (5 V signal)", "Switch side  : COM (common), NO (normally open), NC"],
            "Listen closely to any microwave or fridge — that soft 'click' is often a relay switching on!",
            "Why do smart-home modules use relays?", "Isolation.", "They let tiny 5 V logic safely click higher-power circuits."),
          mk("Series vs Parallel Connections", "How you wire two parts together completely changes how voltage and current split.",
            ["Series (one chain): same current through all; voltage divides.", "Parallel (side-by-side): same voltage across all; current splits.", "Houses wire lamps in PARALLEL so one burnt bulb doesn't turn off the house!"],
            "Series is one narrow lane; parallel is multiple highway lanes open side by side.",
            "2 RESISTORS (100 ohm & 100 ohm)", ["Series   : R_total = 100 + 100 = 200 ohm", "Parallel : R_total = 100 / 2   =  50 ohm"],
            "Calculate total resistance of two 220 ohm resistors wired in series vs parallel.",
            "Are home room lights wired in series or parallel?", "Independent!", "Parallel — each light gets full voltage and works alone."),
        ],
      },
      {
        title: "Measuring, Testing & Schematics",
        lessons: [
          mk("Reading Basic Schematic Symbols", "A schematic is a neat map of connections — way clearer than a messy photo of wires.",
            ["Zigzag = Resistor; Long/short bars = Battery; Triangle+arrows = LED.", "Straight lines show wires; dots show wires actually joined together.", "Follow the map from + at the top down to GND at the bottom."],
            "Just like a subway map shows stations cleanly without drawing every curve of the road.",
            "SYMBOL QUICK GUIDE", ["--[ /\\/\\/ ]--  Resistor       --| |--  Capacitor", "--|>|--       Diode          --|>|-> LED", "--o/ o--      Switch         ===    GND (0 V)"],
            "Draw a neat schematic for: 9V battery -> switch -> 330 ohm resistor -> LED -> GND.",
            "What do little diagonal arrows leaving a diode mean?", "Light!", "It emits light — it is an LED."),
          mk("Meet the Digital Multimeter", "A multimeter is your electronic magnifying glass — it lets you SEE invisible voltage.",
            ["V with straight bar (V---) measures DC battery voltage.", "Continuity (beep icon) tests if two spots are electrically connected.", "Never measure resistance or continuity while power is plugged in!"],
            "Like a stethoscope for electronics — quick checks reveal dead batteries or broken wires in 2 seconds.",
            "3 BEGINNER DIAL SETTINGS", ["1. V DC (20V)   -> Check batteries (good AA ~ 1.5 V)", "2. Ohms (2k/20k)-> Verify resistor values", "3. Continuity   -> Beeps if wire is unbroken!"],
            "If an LED won't turn on, write the first 2 multimeter checks you would run.",
            "Which dial setting checks if a jumper wire is broken?", "Makes a beep.", "Continuity (buzzer/diode) mode with power OFF."),
          mk("Checking Battery Health", "A '9V' battery isn't always 9 V — measuring under load tells the true story.",
            ["Fresh alkaline 9V reads ~9.3 V; tired cell drops near 7 V or less.", "Fresh AA reads ~1.58 V; empty AA drops near 1.1 V.", "Always label dead batteries so they don't sneak back into your kit."],
            "Like checking tire air pressure before a long road trip instead of guessing by kicking the wheel.",
            "HEALTH CHART", ["AA cell   : 1.5+ V (Good) | < 1.2 V (Weak)", "9V block  : 8.8+ V (Good) | < 7.5 V (Replace)", "USB 5V    : 4.8-5.2 V (Healthy)"],
            "Sketch a tiny battery test log table with Date, Battery Label, and Measured Voltage.",
            "What voltage does a fresh AA alkaline battery read?", "Slightly over 1.5.", "Roughly 1.5 V to 1.6 V."),
          mk("Color-Coding Your Jumper Wires", "Tidy color rules cut wiring mistakes in half and make circuits look pro.",
            ["RED = Positive supply (+5 V, +9 V).", "BLACK (or Blue) = Ground (0 V / GND).", "YELLOW / GREEN / WHITE = Signals, sensors, buttons."],
            "Using random colors is like mixing salt and sugar into identical unlabeled jars.",
            "CLEAN WIRING HABITS", ["Keep wires flat against the breadboard", "Never cross signal wires directly over spinning fans", "Double-check Red & Black BEFORE connecting power"],
            "Pick your own wire color scheme for a 2-button game buzzer project.",
            "Which wire color conventionally means Ground (0 V)?", "Dark.", "Black (or blue on some breadboards)."),
          mk("Voltage Dividers Explained Simply", "Two resistors in series divide a high voltage down to a smaller safe fraction.",
            ["Two EQUAL resistors split 10 V cleanly into 5 V right in the middle!", "Sensors like LDRs use a voltage divider to talk to analog pins.", "Great for reading voltages gently — NOT for powering heavy motors!"],
            "Two identical steps down a staircase bring you exactly halfway to the floor.",
            "HALF-VOLTAGE EXAMPLE", ["+6 V --[ 10 k ohm ]--+--[ 10 k ohm ]-- GND", "Middle node voltage = 3.0 V!"],
            "If +9 V connects to two equal 10 k ohm resistors in series, what is the middle voltage?",
            "Half of 9 V?", "9 / 2 = 4.5 V."),
          mk("Understanding Power (Watts)", "Parts have heat limits measured in Watts: P = V × I.",
            ["Standard tiny resistor holds 0.25 W (quarter watt).", "If a resistor tries to burn 1 W, it gets VERY hot and smokes.", "Always check current stays low so small resistors stay cool."],
            "Think of Watts as heat energy released each second by a working part.",
            "QUICK CHECK", ["P = V x I", "5 V x 0.015 A = 0.075 W  (safe for 0.25 W resistor!)", "Keep power well below rated limit for long life."],
            "Compute Watts used by a 5 V LED running at 0.02 A (20 mA).",
            "What formula calculates electrical power in Watts?", "V and I.", "P = V × I."),
        ],
      },
      {
        title: "Hands-On Beginner Circuits",
        lessons: [
          mk("Build 1: Classic LED Flashlight", "Your very first breadboard victory: battery, resistor, button, and bright LED.",
            ["Plug LED long leg toward resistor -> button -> +5 V.", "Short leg connects cleanly to blue GND rail.", "Press button: lights instantly! Release: shuts off!"],
            "Simple, reliable, and teaches polarity + series protection in 5 minutes.",
            "PARTS LIST", ["- 1x Breadboard & 5V battery pack", "- 1x Red/Green LED", "- 1x 220 ohm resistor", "- 1x Push button + 3 jumper wires"],
            "Draw where each leg sits on breadboard rows 5, 8, and 12.",
            "What happens if the LED is accidentally flipped backwards?", "One-way diode.", "It stays dark until you flip the legs the right way."),
          mk("Build 2: Two-LED Traffic Indicator", "Wire two LEDs in parallel branches — each with its OWN protective resistor!",
            ["Never share one single resistor between different-colored LEDs.", "Red and Green LEDs need slightly different forward voltages.", "Independent branches guarantee bright even lighting."],
            "Each runner gets their own lane so one faster runner doesn't steal the whole track.",
            "PARALLEL RULE", ["+5V -> [220 ohm] -> Red LED   -> GND", "+5V -> [220 ohm] -> Green LED -> GND"],
            "Try adding a 3rd yellow branch on paper with its own resistor.",
            "Should different-colored LEDs share one resistor?", "Different voltages.", "No — give each LED its own series resistor."),
          mk("Build 3: Darkness-Activated Lamp", "Use an LDR + transistor so an LED wakes up automatically when you cover the sensor!",
            ["Bright light keeps the transistor switched OFF.", "Cover LDR with your hand -> base voltage rises -> LED glows!", "Real streetlamps use this exact principle every evening."],
            "Like automatic car headlights switching on the instant you drive into a tunnel.",
            "CORE PARTS", ["- 1x LDR light sensor", "- 1x 10 k ohm resistor", "- 1x NPN transistor (2N2222 / BC547)", "- 1x LED + 220 ohm resistor"],
            "List 2 places at home where an automatic dark-sensing night-light would help.",
            "What happens when you shade the LDR sensor?", "Resistance rises.", "The divider wakes the transistor and turns the LED ON."),
          mk("Intro to Soldering Safely (Preview)", "When a breadboard build is finalized, soldering melts metal alloy to lock wires forever.",
            ["Use a temperature-controlled iron + wet brass sponge + fume ventilation.", "Heat the pad and leg together, touch solder briefly for a shiny cone.", "Always treat soldering irons as hot — return immediately to the stand."],
            "Like gluing a LEGO masterpiece together once you know every brick is in the perfect place.",
            "GOOD JOINT CHECK", ["[OK] Shiny volcano cone shape", "[OK] Covers wire & copper pad evenly", "[X] Big round blob (too much solder)", "[X] Dull cracked ball (cold joint)"],
            "Wait for adult/mentor supervision (like Robo Kids Academy labs) before your first real solder session!",
            "What shape should a clean solder joint look like?", "Volcano.", "A small, shiny concave cone covering pad and leg."),
          mk("Beginner Electronics Quiz (Part 1)", "Quick confidence check on electricity basics and breadboard skills.",
            ["1. What unit measures resistance?", "2. Which letter represents Voltage in Ohm's Law?", "3. True or False: Breadboard middle rows connect vertically (5 holes)."],
            "Solid basics let you debug complex Arduino and PCB projects calmly later.",
            "CHECK 4 & 5", ["4. Safe standard resistor for a 5 V red LED:", "   A) 1 ohm  B) 220 ohm  C) 100k ohm", "5. Long leg on an LED is:", "   A) Positive (+)  B) Negative (-)"],
            "Write all 5 answers before peeking below!",
            "Check answers!", "Look right below.", "1: Ohm | 2: V | 3: True | 4: B (220 ohm) | 5: A (+)."),
          mk("Beginner Electronics Quiz (Part 2)", "Five final questions across components, safety, and multimeters.",
            ["6. What tool measures battery voltage and continuity?", "7. Two 100 ohm resistors in series equal what?", "8. Name the 3 legs of a BJT transistor."],
            "Every engineer checks measurements rather than assuming!",
            "CHECK 9 & 10", ["9. Which component acts as a one-way valve for current?", "10. Power in Watts equals:", "    A) V / R   B) V x I   C) I / V"],
            "Total your score out of 10 across Parts 1 & 2!",
            "Check Part 2 answers!", "Verify below.", "6: Multimeter | 7: 200 ohm | 8: B, C, E | 9: Diode | 10: B (V x I)."),
          mk("Electronics Troubleshooting Guide", "Solve 90% of silent breadboard circuits in under 2 minutes.",
            ["Check 1: Is the battery charged and switch ON?", "Check 2: Are components pushed into the exact same 5-hole row?", "Check 3: Is the LED, diode, or electrolytic capacitor flipped backwards?"],
            "Calm step-by-step checks turn frustration into super-satisfying 'Aha!' moments.",
            "QUICK SYMPTOM CHART", ["LED totally dark   -> Flipped LED / wrong row / dead cell", "LED extremely dim  -> Resistor too large (e.g. 10k ohm)", "Wire feels warm    -> SHORT CIRCUIT! Unplug immediately!", "Button always ON   -> Plugged into same linked legs"],
            "Circle the #1 mistake beginners make on breadboards (misaligned rows!).",
            "What do you do FIRST if a component feels hot?", "Unplug!", "Disconnect power immediately, then inspect for shorts."),
          mk("Your Pathway to PCB Design & IoT", "You now speak the core language of electronics — ready to build real products!",
            ["Step 1 (Done!): Beginner circuits, Ohm's Law, LEDs & breadboards.", "Step 2: Arduino & ESP32 Wi-Fi sensors sending data to dashboards.", "Step 3: KiCad custom 2-layer PCB fabrication inside Robo Kids Academy!"],
            "Every smartphone and spacecraft started with the exact same Ohm's Law you learned here.",
            "NEXT MILESTONES", ["- Build all 3 mini-circuits on a real breadboard", "- Practice reading 10 simple schematics", "- Join Robo Kids Academy for PCB & ESP32 mentoring", "- WhatsApp: 01711-388418 | IG: @robo_kids_academy"],
            "Write one real gadget you want to design on your first custom circuit board someday.",
            "Ready for your Graduation Page?", "Turn the page!", "Congrats! Turn to the final page for your Robo Kids Academy roadmap."),
        ],
      },
    ],
  },

  /* ───────────────── 3. MACHINE LEARNING (36 pages total: Cover + TOC + 33 Lessons + Grad) ───────────────── */
  {
    file: "ml-beginner-course.pdf",
    shortTitle: "Beginner ML & Python",
    title: "Beginner Machine Learning & Python Handbook",
    track: "Machine Learning",
    tagline: "Friendly, zero-jargon introduction to Python basics, clean data, training models, and spotting smart vs fooled predictions.",
    accentRgb: [0.46, 0.25, 0.88],
    targetPages: 36,
    coverBullets: [
      "Understand how Machine Learning learns patterns from examples",
      "Write clean, beginner-friendly Python scripts from scratch",
      "Prepare CSV datasets, split train/test sets, and avoid cheating",
      "Explore Classification, Regression & Image Recognition simply",
      "Advance to Neural Networks & Deployment at Robo Kids Academy",
    ],
    modules: [
      {
        title: "What Is Machine Learning?",
        lessons: [
          mk("Rules vs Learning From Examples", "Regular code follows strict written rules; ML discovers patterns directly from examples.",
            ["Normal program: You write exact rules (if temp > 30: fan ON).", "Machine Learning: You show 1,000 examples; computer learns the rule.", "Best when rules are too messy to write by hand (like recognizing faces!)."],
            "Teaching a kid what a cat looks like by showing cat photos — not writing 500 rules about whiskers.",
            "SIDE-BY-SIDE", ["Traditional : Rules + Data     -> Answers", "ML Approach : Data  + Answers  -> Learned Rules (Model)!"],
            "Name 2 tasks easy for regular rules (calculator) and 2 tasks great for ML (spam filter).",
            "What do you feed into Machine Learning?", "Think examples.", "Data and example answers so it can discover patterns."),
          mk("Everyday ML You Already Use", "Your phone and browser use dozens of small ML models every single day.",
            ["Music & video apps recommend songs based on what you enjoy.", "Email spam filters spot fishy messages automatically.", "Voice assistants turn spoken words into text commands."],
            "It's like a thoughtful librarian who notices what books you borrow and suggests similar ones.",
            "3 COMMON ML TYPES", ["1. Supervised    : Learns from labeled examples (cat/dog)", "2. Unsupervised  : Groups similar data with no labels", "3. Reinforcement : Learns by trial, error, and rewards"],
            "Write down 3 apps you opened this week and guess one prediction each app makes.",
            "Which ML type uses labeled example answers?", "Teacher gives labels.", "Supervised Learning."),
          mk("Features & Labels Explained", "Features are the clues (inputs); the label is the answer you want to predict!",
            ["House price example: size, bedrooms, area = Features; Price = Label.", "Exam score example: study hours, quizzes done = Features; Score = Label.", "Picking helpful features matters way more than fancy algorithms!"],
            "Features are detective clues; the label is the mystery solution.",
            "TINY DATA TABLE", ["Hours | Sleep | Score (Label)", "  2   |   5   |  58", "  5   |   7   |  79", "  8   |   8   |  93"],
            "Pick a weather predictor: list 3 input features and 1 output label.",
            "In a spam filter, is the email text a feature or label?", "Input clue.", "The email text provides input features; 'Spam/Not Spam' is the label."),
          mk("Classification vs Regression", "Two super simple questions cover 80% of real-world beginner ML projects.",
            ["Classification predicts a CATEGORY (Spam/Ham, Cat/Dog, Pass/Fail).", "Regression predicts a NUMBER (Temperature, House Price, Exam Score).", "Always identify which one you're solving BEFORE writing code."],
            "Sorting socks into drawers = Classification. Guessing a sock's length in cm = Regression.",
            "QUICK PICKER", ["'Will it rain tomorrow?'        -> Classification (Yes/No)", "'How many mm of rain tomorrow?' -> Regression (Number)", "'Which fruit is in the photo?'  -> Classification (Label)"],
            "Write 2 real school questions: one Classification and one Regression.",
            "Predicting house price in dollars is which type?", "Number!", "Regression (predicts a continuous numeric value)."),
        ],
      },
      {
        title: "Friendly Python Foundations",
        lessons: [
          mk("Meet Python: Clean & Readable", "Python reads almost like plain English — that's why ML scientists love it!",
            ["No curly braces needed — tidy indentation shows blocks clearly.", "print() shows results on your screen immediately.", "Run Python free in VS Code, Google Colab, or Thonny."],
            "Writing Python feels like writing a tidy recipe card instead of assembling furniture instructions.",
            "FIRST PYTHON LINE", ["print(\"Hello, Learnova ML!\")", "hours = 4", "print(\"Study hours:\", hours)"],
            "Install Thonny or open a free notebook and run your very first print() greeting.",
            "What command displays text on screen in Python?", "Output word.", "print()."),
          mk("Python Data Types Made Easy", "Every value fits cleanly into one of 4 beginner buckets.",
            ["int (whole number: 12), float (decimal: 3.14).", "str (text in quotes: \"Physics\"), bool (True / False).", "Note capital T and F in Python's True and False!"],
            "Think of labeling kitchen jars: sugar, flour, salt — mixing types causes funny errors.",
            "4 CORE TYPES", ["age = 16            # int", "gpa = 3.92          # float", "name = \"Sara\"       # str", "passed = True       # bool"],
            "Write 4 lines of Python describing your favorite subject using all 4 types.",
            "Which type stores a decimal like 98.6?", "Floating point.", "float."),
          mk("Lists: Holding Lots of Data", "ML datasets are just organized rows and lists of numbers.",
            ["Square brackets create lists: scores = [78, 85, 92].", "Counting starts at ZERO! scores[0] is 78.", "Use len(scores) to see how many items are inside."],
            "A list is a row of numbered lockers starting from Locker #0.",
            "LIST BASICS", ["scores = [78, 85, 92, 88]", "print(scores[0])     # 78", "print(len(scores))   # 4", "scores.append(95)    # adds to end"],
            "If marks = [60, 70, 80, 90], what does marks[2] print?",
            "Remember 0-based counting!", "80 (index 0=60, 1=70, 2=80)."),
          mk("Dictionaries: Named Pairs", "Dictionaries connect labels directly to values — just like JSON files!",
            ["Curly braces store key: value pairs.", "Great for storing one student's profile or model metrics.", "Access values cleanly by key name instead of guessing index numbers."],
            "Like a real paper dictionary where looking up a word gives its definition instantly.",
            "STUDENT RECORD", ["student = {", "  \"name\": \"Rafi\",", "  \"grade\": 10,", "  \"score\": 89", "}", "print(student[\"score\"])  # 89"],
            "Create a tiny dictionary representing your favorite robot or phone (brand, year, price).",
            "What brackets create a Python dictionary?", "Curly.", "Curly braces { }."),
          mk("Loops & Conditionals in Python", "Repeat checks cleanly over hundreds of rows in 3 lines of code.",
            ["for item in list: runs once per element.", "if / elif / else chooses actions based on conditions.", "Keep 4 spaces of indentation inside every block."],
            "A loop is a stamp machine marking every envelope in a stack one by one.",
            "PASS / REVISE CHECK", ["for s in [45, 78, 92]:", "    if s >= 50:", "        print(s, \"Pass\")", "    else:", "        print(s, \"Revise!\")"],
            "Trace the loop above — how many times will 'Pass' appear?",
            "Which keyword checks a second condition?", "Short for else-if.", "elif."),
          mk("Writing Simple Python Functions", "Pack useful math or data cleanup into reusable functions with def.",
            ["Inputs go inside parentheses; return sends the answer back.", "Clean helper functions keep ML notebooks super easy to read.", "Test functions on tiny dummy numbers first!"],
            "A blender takes fruit in (input) and returns a smoothie (output).",
            "AVERAGE HELPER", ["def average(nums):", "    return sum(nums) / len(nums)", "", "print(average([80, 90, 100]))  # 90.0"],
            "Write a short function double_it(x) that returns x * 2.",
            "Which keyword starts a function definition in Python?", "3 letters.", "def."),
          mk("Using Libraries With import", "You never build ML from zero — Python gives you giant free toolboxes.",
            ["NumPy = fast math lists; Pandas = spreadsheets in code.", "Matplotlib = charts & graphs; scikit-learn = beginner ML models.", "Import only what you need at the top of your script."],
            "Instead of smelting steel to build a car, you assemble reliable ready-made engines.",
            "STANDARD ML IMPORTS", ["import numpy as np", "import pandas as pd", "import matplotlib.pyplot as plt", "from sklearn.model_selection import train_test_split"],
            "Match each toolbox to its job: spreadsheets (Pandas), charts (Matplotlib), models (scikit-learn).",
            "Which popular Python library handles CSV tables?", "Cute bear name.", "Pandas."),
        ],
      },
      {
        title: "Working With Data Safely",
        lessons: [
          mk("What Is a CSV Dataset?", "CSV stands for Comma-Separated Values — just a lightweight plain-text spreadsheet.",
            ["First row holds column names (headers).", "Each row below holds one example (one student, photo, house).", "Every cell separates cleanly with a comma."],
            "Think of Excel stripped down to pure fast text so any computer can read it.",
            "SAMPLE CSV FILE", ["hours,sleep,passed", "1,5,0", "4,7,1", "6,8,1", "2,4,0"],
            "Write a tiny 4-row CSV on paper describing weather (temp, clouds, rain_yes_no).",
            "What does CSV stand for?", "3 words.", "Comma-Separated Values."),
          mk("Loading & Peeking at Data (Pandas)", "Always look at the first 5 rows before trusting any dataset!",
            ["df = pd.read_csv('data.csv') loads the table instantly.", "df.head() peeks at the top 5 rows.", "df.info() reveals missing blanks and column data types."],
            "Peek inside a mystery box before reaching your hand straight to the bottom.",
            "FIRST 3 INSPECTION LINES", ["df = pd.read_csv(\"scores.csv\")", "print(df.head())", "print(df.shape)  # (rows, columns)"],
            "If df.shape prints (200, 5), how many example rows and columns do you have?",
            "Which Pandas method shows the top 5 rows?", "Top of body.", "df.head()."),
          mk("Cleaning Messy & Missing Data", "Real-world data is ALWAYS messy: blank cells, typos, duplicates, weird numbers.",
            ["Garbage In = Garbage Out! Clean data beats fancy AI every time.", "Fix blanks by filling the median/average OR dropping tiny bad rows.", "Remove exact duplicate rows so models don't cheat by seeing repeats."],
            "Washing vegetables before cooking makes every meal taste ten times better.",
            "CLEANUP SNIPPET", ["print(df.isnull().sum())        # count blanks", "df = df.drop_duplicates()       # remove repeats", "df[\"age\"] = df[\"age\"].fillna(df[\"age\"].median())"],
            "Spot the weird outlier in this age list: [15, 16, 15, 290, 17]. Likely a typo for 29 or 19!",
            "Why drop duplicate rows before training?", "Honest scoring.", "Duplicates inflate accuracy by leaking repeated answers."),
          mk("Visualizing Data With Charts", "A simple graph reveals patterns in 2 seconds that spreadsheets hide for hours.",
            ["Scatter plots show relationships (e.g. study hours vs exam marks).", "Bar charts compare category totals cleanly.", "Histograms show how values spread out."],
            "A weather map shows rain way faster than reading 500 city numbers in a list.",
            "QUICK SCATTER PLOT", ["plt.scatter(df[\"hours\"], df[\"score\"])", "plt.xlabel(\"Hours Studied\")", "plt.ylabel(\"Score %\")", "plt.show()"],
            "Sketch what a scatter plot looks like when more study hours lead to higher scores (dots rise right!).",
            "Which chart shows relationship between two numbers?", "Dots on X/Y.", "A scatter plot."),
          mk("Train / Test Split: No Cheating!", "Never test your ML model on the exact same examples it studied!",
            ["Put ~80% of rows in Training set (study flashcards).", "Hide ~20% in Test set (unseen final exam).", "Only the hidden test score tells you how smart your model really is."],
            "If a teacher hands you exact exam answers beforehand, getting 100% doesn't prove you learned!",
            "SCIKIT-LEARN SPLIT", ["X_train, X_test, y_train, y_test = train_test_split(", "    X, y, test_size=0.2, random_state=42", ")"],
            "With 100 data rows and test_size=0.2, how many rows are held out for the final test?",
            "Why hide 20% of data during training?", "Honest evaluation.", "To test how well the model generalizes to brand-new data."),
          mk("Overfitting vs Underfitting", "The Goldilocks problem of ML: too simple misses patterns; too memorized fails new tests!",
            ["Underfitting: fails BOTH training AND test sets (model too simple).", "Overfitting: gets 99% on training, 58% on test (memorized noise!).", "Just right: scores strongly and closely on both sets."],
            "Memorizing the exact shape of a teacher's handwriting fails the moment someone else writes the question.",
            "DIAGNOSIS TABLE", ["Train Score | Test Score | Meaning", "   55%      |    52%     | Underfitting (too simple)", "   99%      |    60%     | Overfitting (memorized!)", "   88%      |    85%     | Healthy generalization!"],
            "Look at Train=98%, Test=63%. Write down if that model is underfitting or overfitting.",
            "Train 99% and Test 61% signals what issue?", "Memorized.", "Overfitting."),
          mk("Data Privacy & Fairness", "Models learn human habits — including unfair bias if our data leaves people out.",
            ["Never put private passwords, phone numbers, or addresses into public datasets.", "Check if all groups are fairly represented in training examples.", "Always tell users clearly when a prediction is automated, not guaranteed."],
            "A referee only trained on one team's matches won't be fair to everyone else.",
            "RESPONSIBLE ML CHECKLIST", ["[ ] Removed private personal details?", "[ ] Balanced representation across groups?", "[ ] Clear notice that outputs are predictions?", "[ ] Human reviews important decisions?"],
            "Imagine a model trained only on photos of red apples trying to spot a green Granny Smith apple.",
            "Why should we remove private names/phones before training?", "Privacy.", "To protect student and user privacy from leaking."),
        ],
      },
      {
        title: "Your First Beginner ML Models",
        lessons: [
          mk("Linear Regression: Best-Fit Line", "Draw one clean straight line through dots to predict a future number.",
            ["Formula matches GCSE math: y = m x + c!", "Slope (m) tells how much score rises per extra study hour.", "Great very first model — fast, visual, and easy to explain."],
            "Stretching a straight rubber ruler through cloud of dots so it sits close to all of them.",
            "3-LINE SKLEARN MODEL", ["from sklearn.linear_model import LinearRegression", "model = LinearRegression()", "model.fit(X_train, y_train)", "preds = model.predict(X_test)"],
            "If y = 8x + 40 predicts exam score from study hours (x), predict the score for x = 5 hours.",
            "Which high-school line formula is Linear Regression?", "Slope & intercept.", "y = m x + c."),
          mk("Decision Trees: Flowcharts That Learn", "A Decision Tree asks simple Yes/No questions like a game of 20 Questions.",
            ["Easy for humans to read and explain step by step.", "Example: 'Study hours > 4?' -> Yes -> 'Sleep >= 7?' -> Pass.", "Don't let trees grow too deep or they memorize noise (overfit)."],
            "Just like a school nurse asking 3 quick Yes/No questions before recommending rest.",
            "DECISION TREE CODE", ["from sklearn.tree import DecisionTreeClassifier", "tree = DecisionTreeClassifier(max_depth=3)", "tree.fit(X_train, y_train)", "print(tree.score(X_test, y_test))"],
            "Draw a tiny 2-step tree deciding whether to carry an umbrella (Clouds? Wind?).",
            "Why set max_depth=3 on a starter decision tree?", "Stops overfitting.", "Prevents the tree from memorizing noisy rare examples."),
          mk("K-Nearest Neighbors (KNN)", "To classify a new point, look at its closest neighbors and take a majority vote!",
            ["If 4 of your 5 closest dots are 'Cat', guess 'Cat'.", "Uses odd K values (3, 5, 7) to avoid tie votes.", "Simple, intuitive, zero heavy training step!"],
            "Show me your 5 closest friends and I'll guess which lunch table you sit at.",
            "KNN IN 3 LINES", ["from sklearn.neighbors import KNeighborsClassifier", "knn = KNeighborsClassifier(n_neighbors=5)", "knn.fit(X_train, y_train)"],
            "Plot 5 dots on paper: 3 blue nearby, 2 red farther. What color would K=3 vote for?",
            "Why pick odd K like 3 or 5 in classification?", "Avoid ties.", "Odd numbers prevent 50/50 tie votes between two classes."),
          mk("Random Forests: Wisdom of the Crowd", "Instead of trusting one decision tree, train 100 slightly different trees and vote!",
            ["Each tree sees a slightly different slice of data.", "Much more accurate and resistant to overfitting than one tree.", "One of the strongest beginner-friendly models in real jobs."],
            "Asking 50 experienced teachers for an opinion beats relying on just 1 person's guess.",
            "RANDOM FOREST", ["from sklearn.ensemble import RandomForestClassifier", "rf = RandomForestClassifier(n_estimators=100)", "rf.fit(X_train, y_train)"],
            "Compare: 1 tree vs 100 voting trees — which handles noisy test data more calmly?",
            "How does a Random Forest make its final choice?", "Team vote.", "Majority vote (or average) across many decision trees."),
          mk("Measuring Model Accuracy", "Accuracy is the percent of unseen test questions answered correctly.",
            ["Formula: Correct Predictions / Total Predictions × 100%.", "Watch out for IMBALANCED data! (99% healthy -> guessing healthy always = 99%!).", "Always check a Confusion Matrix to see WHERE mistakes happened."],
            "A goalie stopping 9 easy kicks but missing 1 penalty needs more detail than just one % number.",
            "CONFUSION MATRIX", ["               Predicted NO | Predicted YES", "Actual NO   :  True Neg     | False Alarm", "Actual YES  :  Missed!      | True Pos"],
            "A model gets 42 right out of 50 test rows. Compute its accuracy percentage.",
            "If 99% of emails are safe, is '99% accuracy' automatically great?", "Check blind guesses.", "No — guessing 'safe' every time scores 99% while catching 0 spam."),
          mk("What Is a Neural Network? (Intuition)", "Tiny connected math nodes (neurons) pass signals forward in layers to spot complex patterns.",
            ["Input Layer receives pixels/numbers; Hidden Layers find shapes; Output gives answer.", "Great for images, audio, and language.", "Learns by nudging weights slightly smaller/bigger after each mistake."],
            "Like a relay team passing clues: Layer 1 spots lines, Layer 2 spots eyes/ears, Output shouts 'Cat!'",
            "3 BASIC LAYERS", ["[Input: Pixels] ---> [Hidden: Shapes] ---> [Output: Cat/Dog]", "More data + more layers = Deep Learning!"],
            "Draw 3 input circles, 4 hidden circles, and 2 output circles connected with neat arrows.",
            "What do hidden layers detect in image photos?", "Patterns.", "Edges, shapes, textures, and higher-level object features."),
          mk("How Computers 'See' Images", "To a computer, every photo is just a giant grid of brightness numbers (0 to 255)!",
            ["0 = pitch black pixel; 255 = pure bright white pixel.", "Color photos stack 3 grids: Red, Green, and Blue (RGB).", "Tiny 28x28 grayscale digit = 784 numbers fed into a model."],
            "Think of cross-stitch or pixel-art — zoom in far enough and every picture is colored squares.",
            "PIXEL BRIGHTNESS SCALE", ["0   = Black", "128 = Medium Gray", "255 = Bright White", "Color pixel = (Red, Green, Blue) e.g. (255, 0, 0) = Red"],
            "Draw a tiny 5x5 grid and shade 1s for a smiling face / 0s for blank background.",
            "How many color channels make up an RGB photo?", "R, G, B.", "Three channels: Red, Green, and Blue."),
          mk("Beginner Project Blueprint: Study Predictor", "Build your first full mini-project predicting whether a student passes from study habits.",
            ["Collect/create 30 clean sample rows (hours, sleep, quizzes -> pass).", "Split 80/20, fit DecisionTreeClassifier(max_depth=3).", "Evaluate test accuracy and inspect which feature mattered most!"],
            "You walk through every step real ML engineers follow — just on a friendly bite-sized table.",
            "5-STEP WORKFLOW", ["1. Define question  (Classification: Pass/Revise)", "2. Load & clean CSV (Pandas)", "3. Split 80/20      (train_test_split)", "4. Fit & predict    (DecisionTreeClassifier)", "5. Check honesty    (Test Accuracy & Confusion Matrix)"],
            "List 3 honest limitations of a tiny 30-row toy dataset before presenting results.",
            "What step always comes BEFORE fitting a model?", "Clean & split.", "Inspecting, cleaning data, and splitting train vs test sets."),
          mk("Teachable Machine: No-Code Vision Fun", "Train a quick browser image classifier in 3 minutes with zero Python!",
            ["Show 30 webcam examples of Class A (rock) vs Class B (paper) vs Class C (scissors).", "Try weird backgrounds and different lighting to see how models break.", "Export ideas straight into Python/TensorFlow once ready at Robo Kids Academy."],
            "An instant sandbox to watch a real vision model learn right before your eyes.",
            "EXPERIMENT IDEA", ["Test 1: Plain background -> high confidence", "Test 2: Dim lighting     -> does accuracy drop?", "Lesson: Diverse training photos make stronger models!"],
            "Think of 2 fun classroom experiments (e.g. recyclable plastic vs paper sorting).",
            "Why train with different lighting & angles?", "Generalization.", "So the model stays accurate in real-world rooms."),
          mk("Common Beginner ML Mistakes", "Spot these 4 sneaky traps early and save yourself hours of confusion.",
            ["Mistake 1: Testing on training data (fake 100% score!).", "Mistake 2: Ignoring blank/weird outlier rows.", "Mistake 3: Picking neural networks when a simple tree works better."],
            "Use a small hammer for a small nail — save heavy cranes for skyscrapers!",
            "TRAP CHECKLIST", ["[X] Data leakage (test mixed into train)", "[X] Skipping baseline charts", "[X] Judging only by 1 lucky test photo", "[X] Believing ML is magic instead of math + data"],
            "Review your Study Predictor plan and check that zero test rows sneak into training.",
            "Should beginners start with giant deep neural nets?", "Keep it simple.", "No — start with clean simple baselines like Linear/Tree models."),
          mk("Beginner ML Glossary (A–Z)", "Plain-English pocket dictionary for the 10 essential ML words.",
            ["Dataset: organized table of examples used for learning.", "Model: mathematical recipe learned from training data.", "Epoch: one complete pass over the training dataset."],
            "Keep this sheet open whenever you read articles about AI — you'll recognize every key term!",
            "KEY TERMS", ["Feature    -> Input clue column", "Label      -> Answer column to predict", "Overfit    -> Memorized training, weak on new data", "Regression -> Predicts a number", "Classifier -> Predicts a category"],
            "Pick 3 terms above and explain them aloud to a friend or parent in one sentence each.",
            "What is an 'epoch'?", "Full pass.", "One full pass through the entire training dataset."),
          mk("Beginner ML Quiz (Part 1)", "Test your ML instincts across 5 quick beginner questions.",
            ["1. Supervised learning uses: (A) No labels  (B) Labeled examples.", "2. Predicting house prices is Regression or Classification?", "3. In Python lists, what index accesses the FIRST element?"],
            "Short recall checks lock new knowledge in permanently!",
            "QUESTIONS 4 & 5", ["4. Best library for reading CSV tables:", "   A) Matplotlib   B) Pandas   C) Turtle", "5. Healthy train/test split example:", "   A) 100/0   B) 80/20   C) 10/90"],
            "Answer all 5 on paper before peeking at the bottom box.",
            "Check answers!", "Verify below.", "1: B | 2: Regression | 3: 0 | 4: B (Pandas) | 5: B (80/20)."),
          mk("Beginner ML Quiz (Part 2)", "Five final checks on overfitting, images, and honest evaluation.",
            ["6. Train 99%, Test 54% indicates underfitting or overfitting?", "7. How many channels are in a standard color RGB photo?", "8. Which model votes using many decision trees together?"],
            "Notice how comfortable these words feel compared to Page 1!",
            "QUESTIONS 9 & 10", ["9. Range of brightness values for 8-bit pixels:", "   A) 0-10   B) 0-100   C) 0-255", "10. First step before model.fit():", "   A) Clean & split data  B) Publish immediately"],
            "Total your score out of 10! Revisit any missed page for 2 minutes.",
            "Check Part 2 answers!", "See box below.", "6: Overfitting | 7: 3 (RGB) | 8: Random Forest | 9: C | 10: A."),
          mk("30-Day Beginner ML Study Plan", "Go from zero coding to running your first real model in one calm month.",
            ["Week 1: Python basics (variables, lists, loops, functions).", "Week 2: Load a tiny CSV in Pandas + plot 2 simple charts.", "Week 3: Train Linear Regression & Decision Tree with 80/20 split."],
            "Just 30 focused minutes a day beats cramming 10 hours once a month.",
            "WEEK 4 CAPSTONE", ["Build a clean mini-notebook predicting student pass/score", "Test 2 models (Tree vs Random Forest) & compare honesty", "Upgrade to Deep Learning & Edge Vision in Robo Kids Academy!"],
            "Pick a free public starter dataset (weather, iris flowers, or Titanic survival) for Week 2.",
            "Ready for Week 4 & beyond?", "Flip to graduation!", "Congratulations — flip forward to your Robo Kids Academy roadmap!"),
        ],
      },
    ],
  },

  /* ───────────────── 4. AI & INNOVATION (33 pages total: Cover + TOC + 30 Lessons + Grad) ───────────────── */
  {
    file: "ai-innovation-beginner-course.pdf",
    shortTitle: "Beginner AI Projects",
    title: "Beginner AI Projects & Innovation Handbook",
    track: "AI & Innovation",
    tagline: "Learn how modern AI tools work, write smarter prompts, spot mistakes safely, and turn your ideas into winning school innovation projects.",
    accentRgb: [0.85, 0.36, 0.14],
    targetPages: 33,
    coverBullets: [
      "Understand AI, Machine Learning & Generative AI in plain English",
      "Write clear, structured prompts that produce accurate results",
      "Fact-check AI hallucinations, bias, and privacy safely",
      "Turn real community problems into prototypes & science-fair pitches",
      "Advance to Edge AI & Full Products at Robo Kids Academy",
    ],
    modules: [
      {
        title: "Understanding Modern AI",
        lessons: [
          mk("AI, ML & Generative AI (No Confusion)", "Think of three nested circles: AI is the big umbrella, ML is inside it, GenAI is the creative newest layer.",
            ["AI: Any smart system mimicking helpful human tasks.", "ML: AI that learns patterns from data examples.", "Generative AI: Learns language/image patterns to create brand-new outputs."],
            "Sports (AI) -> Football (ML) -> Scoring bicycle kicks (Generative AI)!",
            "THREE LAYERS", ["[ Artificial Intelligence ]", "   -> [ Machine Learning ]", "         -> [ Generative AI (LLMs, Image/Voice) ]"],
            "Sort these 3 examples into their right layer: chess bot, spam filter, essay tutor.",
            "Which circle creates brand-new text or images?", "Newest creative layer.", "Generative AI."),
          mk("How Large Language Models Work", "LLMs predict the most helpful next word-piece (token) based on massive pattern training.",
            ["They do NOT 'think' or 'feel' like humans — they match smart patterns.", "Tokens are small word chunks (about 4 letters on average).", "Because they predict likelihood, they can sound super confident even when wrong!"],
            "Think of the world's smartest autocomplete reading whole books before suggesting the next sentence.",
            "KEY TAKEAWAY", ["Great at : Summarizing, brainstorming, coding drafts, tutoring", "Needs YOU: Fact-checking math, citations, and real-world safety!"],
            "Notice how your phone keyboard suggests the next word — LLMs scale that idea up dramatically.",
            "Do AI chatbots actually feel human emotions?", "No feelings.", "No — they predict likely text patterns mathematically."),
          mk("Hallucinations: When AI Guesses Wrong", "A hallucination is when AI invents a fake fact, link, or citation confidently.",
            ["Always double-check dates, official exam codes, laws, and math steps.", "Ask AI: 'Cite the reasoning step by step' — mistakes show up faster.", "Never copy an unverified AI answer blindly into graded homework!"],
            "Like a friend who doesn't want to say 'I don't know' so they accidentally make up a convincing guess.",
            "3-STEP FACT CHECK", ["1. Check formula/units yourself or with textbook", "2. Verify official links/dates at the primary source", "3. Ask: 'What assumptions might be wrong here?'"],
            "Ask an AI about a made-up scientist and see whether it admits it doesn't know or invents details.",
            "What is an AI 'hallucination'?", "Confident guess.", "A fabricated or incorrect answer presented confidently as fact."),
          mk("What AI Can & Cannot Do Well", "Smart innovators pair human judgment with AI speed — each covers the other's blind spot.",
            ["AI shines at: drafts, code explanations, quizzes, translations, ideas.", "Humans shine at: empathy, ethics, real experiments, final responsibility.", "Treat AI as a junior study partner — YOU stay the captain!"],
            "Like having a fast bicycle — it speeds up the ride, but you still steer safely around corners.",
            "HUMAN + AI TEAM", ["AI Strength     : Speed, drafts, 24/7 Q&A variations", "Human Strength  : Truth checking, creativity, real-world care"],
            "Write 2 homework steps where AI helps you LEARN vs 1 way that would cheat your own learning.",
            "Who stays responsible for checking final project accuracy?", "Captain.", "You (the human builder)!"),
        ],
      },
      {
        title: "Prompt Craft & Study Skills",
        lessons: [
          mk("The 4-Part Clear Prompt Formula", "Better instructions get 10x clearer answers on the very first try.",
            ["1. Role: Tell AI who to act as (e.g. IGCSE Physics tutor).", "2. Task: Say exactly what you want done.", "3. Context: Add your grade, board, or topic.", "4. Format: Request bullets, table, 5 lines, or quiz."],
            "Ordering 'food' gets random guesses; ordering 'spicy veg fried rice, mild salt, takeaway' gets what you want!",
            "WEAK vs STRONG PROMPT", ["Weak   : Explain electricity.", "Strong : Act as an IGCSE 0625 tutor. Explain Ohm's Law", "         in 4 simple bullets with SI units + 1 trap."],
            "Upgrade this weak prompt using the 4-part formula: 'Help me with algebra.'",
            "Name the 4 pieces of a strong prompt.", "R-T-C-F.", "Role, Task, Context, and Format."),
          mk("Show-Then-Ask (Few-Shot Prompting)", "Giving 1 or 2 tiny examples teaches AI your exact desired style instantly!",
            ["Show what a 'good' flashcard or summary looks like first.", "Then ask AI to follow the exact same pattern for new topics.", "Reduces messy long walls of text dramatically."],
            "Showing a barber a photo communicates your haircut faster than 10 minutes of talking.",
            "EXAMPLE PROMPT", ["Format like this example:", "Q: Unit of force? | A: Newton (N)", "Now make 5 more cards for IGCSE Waves."],
            "Write one tiny 'before/after' example showing how you'd format Chemistry vocabulary notes.",
            "What is giving 1–2 examples inside a prompt called?", "Few...", "Few-shot prompting."),
          mk("Step-by-Step Reasoning Prompts", "Adding 'think step by step' cuts silly arithmetic and logic errors sharply.",
            ["Forces the model to show intermediate steps you can actually verify.", "Lets you spot which single step went sideways instead of blindly trusting.", "Essential for Physics, Chemistry, Math, and debugging code!"],
            "Showing working on a math exam protects your accuracy AND makes mistakes easy to catch.",
            "STUDY UPGRADE", ["Add this line to tough problems:", "'Solve step by step. Show formula, unit conversions,", "and double-check the final answer makes physical sense.'"],
            "Test a tricky word problem with and without 'show step by step' and compare clarity.",
            "Why ask for intermediate steps on math/science?", "Catch errors.", "So you can verify each line and spot mistakes easily."),
          mk("Using AI to Quiz Yourself (Not Copy)", "Turn AI into a personal coach that asks YOU questions first!",
            ["Passive reading forgets fast; active quizzing locks memory in!", "Ask AI for 5 questions WITHOUT answers first.", "Type your attempt, then ask AI to grade strictly and explain traps."],
            "Watching someone lift weights won't make you stronger — picking them up yourself does!",
            "POWER STUDY PROMPT", ["\"Quiz me with 5 IGCSE Physics questions on Forces.", "Do NOT show answers yet. Wait for my reply, then", "score me and explain any missed concept simply.\""],
            "Try this exact prompt on your hardest upcoming exam chapter right after reading this page.",
            "Why hide answers until you reply?", "Active recall.", "Answering from memory first builds far stronger retention."),
          mk("Iterating: Polish Through Follow-Ups", "Think of prompting as a conversation, not a single lottery ticket.",
            ["First answer too long? Say 'Shorten to 5 crisp bullets.'", "Too difficult? Say 'Explain with a sports analogy.'", "Too simple? Say 'Add mark-scheme keywords & formulas.'"],
            "Sculptors refine clay in quick rounds — rarely perfect in one single chop!",
            "MAGIC FOLLOW-UPS", ["- \"Give me a harder practice problem.\"", "- \"Make a comparison table.\"", "- \"Point out the #1 mistake students make here.\""],
            "Pick one topic you find boring and rewrite it with a gaming or football analogy using follow-ups.",
            "What if the first AI response is too confusing?", "Ask again simply.", "Follow up requesting simpler words, examples, or bullets."),
          mk("Protecting Your Privacy With AI", "Treat public AI chats like writing on a classroom whiteboard — never share secrets!",
            ["NEVER paste passwords, API keys, bank details, or ID numbers.", "Avoid typing classmates' private phone numbers or home addresses.", "Keep personal photos & school records private."],
            "If you wouldn't shout it across a busy café, don't paste it into a chatbot!",
            "SAFE SHARING RULE", ["[OK] Math problems, public syllabus topics, drafts", "[X]  API keys, passwords, home addresses, phone numbers", "[X]  Private family documents or financial details"],
            "Review one prompt you'd write for school and make sure it contains zero private info.",
            "Should you ever paste an API key or password into chat?", "NEVER.", "No — keep secrets strictly inside private secure settings."),
        ],
      },
      {
        title: "Turning Ideas Into Innovation Projects",
        lessons: [
          mk("Spot Real Problems Worth Solving", "Great projects start with a real annoying problem — NOT cool tech looking for a job.",
            ["Ask friends, teachers, and family: 'What frustrates you weekly?'", "Write the problem in ONE crisp sentence without naming your app yet.", "Smaller local problems are often way stronger for science fairs!"],
            "Before inventing an umbrella, notice people getting soaked in the rain first.",
            "PROBLEM STATEMENT FORMULA", ["[Who] struggles with [specific problem] because [root cause],", "resulting in [measurable cost/time/impact]."],
            "Fill in the formula above for one real issue in your school, home, or neighborhood.",
            "What should come first: the problem or the fancy gadget?", "User need.", "The real-world problem!"),
          mk("Brainstorming 10 Ideas Fast", "Your first idea is rarely your best — quantity unlocks creativity early!",
            ["Set a 5-minute timer and list 10 possible solutions without judging.", "Include silly ideas — they often spark practical breakthroughs.", "Circle the ONE idea that feels doable with your current skills."],
            "Digging for gold requires sifting lots of ordinary pebbles first.",
            "SCORING YOUR TOP 3", ["Criterion      | Score (1-5)", "Real impact?   | ___", "Can build MVP? | ___", "Easy to demo?  | ___"],
            "Do a 5-minute brainstorm for helping students waste less water or electricity at school.",
            "Why avoid judging ideas during the first 5 minutes?", "Keep flow.", "Early criticism kills creative unexpected ideas."),
          mk("What Is an MVP (Minimum Viable Product)?", "Build the smallest WORKING version first — prove it works before adding bells & whistles!",
            ["Skip fancy animations until the core feature actually solves the problem.", "An ugly working demo beats 100 pretty slides every time!", "Show your MVP to 3 real users and write down their honest reactions."],
            "Before building a whole airplane, test a simple paper glider to verify your wing shape works.",
            "MVP EXAMPLES", ["Dream App : Full smart-city recycling platform", "MVP First : Simple sorter classifying 2 bottle types", "Test -> Learn -> Improve one feature at a time!"],
            "Trim one big project idea down to a tiny weekend MVP with just 1 core feature.",
            "What does MVP stand for?", "Smallest working.", "Minimum Viable Product."),
          mk("Sketching Simple User Flows", "Before opening code or buying parts, draw the 3–4 screens on plain paper.",
            ["Paper sketches take 3 minutes to erase and fix; code takes hours!", "Ask a friend to 'tap' through your paper drawings silently.", "Notice immediately where they hesitate or ask 'What does this button do?'"],
            "Architects always sketch blueprints on paper before pouring concrete foundations.",
            "3-SCREEN SKETCH FLOW", ["[1. Input Screen]  ->  [2. AI / Logic Step]  ->  [3. Clear Result]", "Keep EVERY screen focused on ONE clear action!"],
            "Draw 3 quick boxes showing how a user moves through your project idea from open to result.",
            "Why test paper sketches BEFORE building code?", "Cheap fixes.", "Changing paper takes seconds instead of rewriting code."),
          mk("Smart Tool Selection (No-Code vs Code)", "Pick the simplest tool that finishes your prototype on time.",
            ["Mockups: Paper, Figma, or Canva.", "No-Code AI: Teachable Machine, Scratch, Glide.", "Code & Hardware: Python, HTML/JS, Arduino, ESP32, Raspberry Pi."],
            "A screwdriver beats a chainsaw when you just need to hang a picture frame.",
            "TOOL PICKER", ["Fast visual test  -> Paper / Canva / Teachable Machine", "Hardware + sensor -> Arduino / ESP32", "Web / AI app      -> HTML/JS + Server API"],
            "Choose the single simplest tool that could build your MVP in under 7 days.",
            "Should you pick the hardest programming stack for a deadline?", "Simpler wins.", "No — pick the simplest reliable tool that ships on time."),
          mk("Testing Honestly With Real Users", "Don't ask 'Do you like my project?' — watch them try it and note struggles!",
            ["Test with at least 5 real people (never just your best friend).", "Test edge cases: weird inputs, low light, slow internet, typos.", "Record exact numbers: 'Worked correctly 18 out of 20 tries (90%).'"],
            "Crash-testing a toy car honestly shows where bumpers break before a big race.",
            "MINI TEST LOG", ["Test # | Input Used      | Worked? | Fix Needed", "  1    | Normal photo    |  YES    | None", "  2    | Blurry dark pic |  NO     | Add light warning"],
            "Write 2 'tricky edge cases' that could break your project idea during a live judge demo.",
            "Why keep a test log with real numbers?", "Credibility.", "Honest metrics beat vague claims like 'it works awesome!'"),
          mk("Safety, Ethics & Honest Disclaimers", "Responsible builders warn users honestly about what their AI can't guarantee.",
            ["Medical, legal, or grading AI tools MUST say 'Not an official diagnosis/score.'", "Protect user data — keep keys & passwords strictly off public screens.", "Document known limits openly; judges LOVE maturity and honesty!"],
            "Medicine bottles print warnings clearly — great tech products communicate limits clearly too.",
            "HONEST LIMITATION EXAMPLES", ["- \"Automated study estimate — not an official exam grade.\"", "- \"Tested on daylight samples; low light lowers accuracy.\"", "- \"Always verify important decisions with a teacher/expert.\""],
            "Write ONE crisp honest limitation sentence for your favorite AI tool or project idea.",
            "Should student prototypes hide known errors from judges?", "Be transparent.", "No — explaining limits shows real engineering maturity."),
          mk("AI Tools for Everyday School Subjects", "Save time on repetitive setup so you spend more energy understanding concepts.",
            ["Physics/Math: Request worked mark-scheme steps + trap warnings.", "Languages: Practice writing feedback, cohesion checks, and vocabulary.", "History/Bio: Generate comparison tables and rapid active-recall flashcards."],
            "Turn one textbook chapter into 5 different practice formats in under 2 minutes.",
            "QUICK SUBJECT COMBO", ["1. Read chapter summary first (human brain!)", "2. Ask AI for 5 exam-style questions", "3. Write your answers without peeking", "4. Compare against official syllabus/mark scheme"],
            "Try the 4-step combo on one subject you have a test in this week.",
            "What is Step 1 of smart AI-assisted studying?", "Read yourself first.", "Read/try the topic yourself first before asking AI."),
          mk("Creative Design & Simple Demo Videos", "A crisp 60-second demo video lets anyone understand your project instantly!",
            ["0–10 sec: Hook with the real problem.", "10–40 sec: Show the WORKING prototype live in action.", "40–60 sec: Share real test result + what you'd improve next."],
            "Great movie trailers show the best moment quickly without rambling through the credits.",
            "60-SECOND SCRIPT", ["\"Hi! Students struggle with [problem]. We built [name],", "which does [action]. Watch it live right here... [demo].", "In 20 tests it scored [X%]. Next we'll add [upgrade].\""],
            "Write your own 4-sentence hook + demo outline for an innovation idea.",
            "What should occupy the middle 30 seconds of a demo video?", "Proof.", "Your working prototype solving the problem live."),
          mk("How to Build a Winning Pitch Deck", "5 clean slides beat 25 crowded paragraphs every single time.",
            ["Slide 1: Title + Team. Slide 2: The Problem (with 1 real story).", "Slide 3: Your Solution + Live Photo. Slide 4: Honest Test Results.", "Slide 5: Impact, Safety & Next Steps."],
            "Slides are billboards behind you — YOU are the storyteller, not a wall of text!",
            "5-SLIDE RULE", ["Max 3 short bullets per slide", "Big readable font (24pt+)", "One clear photo/diagram per slide", "Zero fake statistics or fake quotes!"],
            "Sketch 5 small rectangles representing your ideal pitch deck titles.",
            "Why avoid cramming full paragraphs onto pitch slides?", "Audience focus.", "People can't read walls of text and listen to you at once."),
          mk("Handling Judge Q&A Calmly", "Judges ask tough questions because they want to see how YOU think — not catch you out!",
            ["Pause 2 seconds before answering — calm sounds confident.", "Never bluff! Say 'We haven't tested that yet — here is how we would.'", "Praise your teammates' contributions fairly."],
            "A good Q&A feels like a friendly engineering conversation, not a scary interrogation.",
            "3 CLASSIC JUDGE QUESTIONS", ["1. \"What happens if your internet/sensor disconnects?\"", "2. \"How is this different from existing apps?\"", "3. \"What was the hardest bug you fixed?\""],
            "Practice answering Question #3 aloud in 20 seconds without saying 'um'.",
            "What should you say if you honestly don't know a judge's question?", "Be honest.", "Admit you haven't tested it yet and explain how you would find out."),
          mk("Teamwork & Role Division", "Even solo builders shine brighter when collaborating cleanly with clear roles.",
            ["Divide work clearly: Builder (code/hardware), Researcher (data/testing), Presenter (slides/docs).", "Check in briefly every 2 days so surprises never explode right before deadline.", "Write down credit honestly for every source, library, and teammate."],
            "A football team with 11 strikers loses — balanced roles win championships!",
            "MINI TEAM CHECK-IN", ["1. What did I finish since last check-in?", "2. What is my next single goal?", "3. Am I stuck on anything that needs help?"],
            "List the 3 roles you'd assign to a small 3-person robotics/AI fair team.",
            "Why check in briefly every 2 days on a team project?", "Spot blockers early.", "To catch stuck tasks early before deadlines crash."),
          mk("Beginner AI Glossary (A–Z)", "Plain-English pocket meanings for the 10 words used across AI & innovation.",
            ["Prompt: the instruction or question you give an AI system.", "Token: small chunk of text (~3-4 chars) processed by language models.", "Hallucination: confident false output generated by AI."],
            "Keep this guide handy whenever reading tech news or presenting to judges.",
            "QUICK TERMS", ["API          -> Safe bridge connecting app & server", "Bias         -> Unfair skew from unbalanced data", "MVP          -> Smallest working version of an idea", "Edge AI      -> Running small AI directly on a device", "Fact-check   -> Verifying AI claims with real sources"],
            "Cover the right column and quiz yourself on all 5 definitions!",
            "What does 'Edge AI' mean simply?", "On-device.", "Running AI locally on small devices (like Raspberry Pi) offline."),
          mk("Beginner AI Quiz (Part 1)", "Quick check on how modern AI works and how to prompt cleanly.",
            ["1. Put in order from largest to smallest: GenAI, AI, ML.", "2. What does R-T-C-F stand for in prompt writing?", "3. True or False: AI hallucinations always look obviously wrong."],
            "Short checks lock habits in far better than passive scrolling!",
            "QUESTIONS 4 & 5", ["4. Giving 1-2 examples inside a prompt is called:", "   A) Few-shot   B) Hacking   C) Resetting", "5. Should passwords or API keys go into public chats?", "   A) Yes   B) Never"],
            "Jot all 5 answers down before checking below!",
            "Check answers!", "See box below.", "1: AI > ML > GenAI | 2: Role-Task-Context-Format | 3: False | 4: A | 5: B."),
          mk("Beginner AI Quiz (Part 2)", "Five quick checks on building MVPs, testing honestly, and pitching.",
            ["6. What comes FIRST: the real-world problem or picking fancy tech?", "7. MVP stands for?", "8. How many real test users should try your first prototype (minimum)?"],
            "You already think like a thoughtful young product innovator!",
            "QUESTIONS 9 & 10", ["9. Ideal number of slides in a crisp beginner pitch:", "   A) 5 slides   B) 25 slides   C) 40 slides", "10. When a prototype has a known limit:", "   A) Hide it   B) Document it honestly"],
            "Count your score out of 10 across Parts 1 & 2!",
            "Check Part 2 answers!", "See box below.", "6: Problem | 7: Minimum Viable Product | 8: 3-5+ | 9: A (5) | 10: B."),
          mk("Documenting Your Build Journal", "A simple notebook log turns messy progress into impressive proof for judges.",
            ["Date every photo, sketch, error message, and fix in one running doc.", "Screenshot early 'broken' versions — judges LOVE seeing growth!", "List every open-source tool, dataset, and mentor credit transparently."],
            "Think of it like a scientist's lab book proving your idea was genuinely built by you.",
            "3-LINE DAILY LOG", ["Date    : ____-__-__", "Built   : ___________________________", "Learned / Fixed : ___________________"],
            "Start page 1 of your own digital or paper Innovation Journal today!",
            "Why keep photos of early messy prototypes?", "Shows journey.", "Proves genuine iteration, learning, and engineering honesty."),
          mk("Responsible Innovation Pledge", "Great power with AI means choosing curiosity, honesty, and respect.",
            ["I will never invent fake statistics, fake reviews, or fake test scores.", "I will protect user privacy and keep secrets out of public tools.", "I will use AI to LEARN deeply — not to skip thinking for myself!"],
            "Real inventors build things people can actually trust.",
            "YOUR PLEDGE CHECK", ["[ ] Fact-check important claims", "[ ] Credit teammates & real sources", "[ ] Label AI estimates clearly as unofficial", "[ ] Help others with useful, safe projects"],
            "Tick all 4 boxes and keep building projects you're truly proud to explain!",
            "What makes an AI project truly trustworthy?", "Honesty & safety.", "Transparent limits, real tests, and strong privacy habits."),
          mk("From Beginner to BYSIS-Level Builds", "See how your tiny ideas grow into competition-winning prototypes!",
            ["Beginner (Now!): Clear prompts, simple MVPs, honest test logs.", "Intermediate: Connect APIs, build working web apps & smart sensors.", "Pro (Robo Kids Academy): Edge vision on Pi/Jetson, full-stack products & pitching!"],
            "Every award-winning founder started with one tiny cardboard mockup and one curious question.",
            "NEXT MILESTONE", ["- Finish one tiny 7-day MVP prototype", "- Record a 60-second demo video on your phone", "- Join Robo Kids Academy Advanced Innovation Track", "- WhatsApp: 01711-388418 | IG: @robo_kids_academy"],
            "Write down the title of your very first 7-day prototype right now.",
            "Ready for graduation?", "Turn the page!", "Congrats! Turn forward for your Robo Kids Academy graduation page."),
        ],
      },
    ],
  },
];

for (const course of COURSES) {
  const flatLessons = [];
  for (const mod of course.modules) {
    for (const lesson of mod.lessons) {
      flatLessons.push({ modTitle: mod.title, modIndex: course.modules.indexOf(mod) + 1, lesson });
    }
  }

  // Pages = Cover (1) + TOC (1) + Lessons (N) + Graduation (1)
  const expectedLessons = course.targetPages - 3;
  // Pad cleanly if short by adding structured practice/notes worksheet pages so page count hits EXACT target 30–39
  while (flatLessons.length < expectedLessons) {
    const num = flatLessons.length - expectedLessons + 1 + 10;
    flatLessons.push({
      modTitle: "Workshop Practice Log",
      modIndex: course.modules.length + 1,
      lesson: mk(
        `Guided Lab Worksheet #${flatLessons.length + 1}`,
        "Use this structured beginner reflection sheet to test one concept from the handbook hands-on.",
        [
          "Write the exact topic name you practiced today and date your session.",
          "Sketch your wiring, flowchart, code snippet, or prompt draft cleanly below.",
          "Note one mistake you spotted and how you fixed it calmly.",
        ],
        "Writing things down in your own words doubles how clearly you remember them next week.",
        "LAB REFLECTION TEMPLATE",
        [
          "Topic Practiced : _______________________________________",
          "Goal (1 line)   : _______________________________________",
          "What Worked     : _______________________________________",
          "Bug / Fix Found : _______________________________________",
          "Next Step       : _______________________________________",
        ],
        "Spend 10 quiet minutes completing this mini-lab or explaining the topic aloud before moving on.",
        "Did you test your idea hands-on rather than just reading?",
        "Hands-on wins!",
        "Check [OK] once you complete at least one real experiment or written example.",
      ),
    });
  }

  const trimmedLessons = flatLessons.slice(0, expectedLessons);
  const tocItems = trimmedLessons.map((entry, idx) => ({
    heading: entry.lesson.heading,
    page: idx + 3,
  }));

  const pages = [
    coverPage(course),
    tocPage(course, tocItems),
    ...trimmedLessons.map((entry) =>
      lessonPage(course, entry.modIndex, entry.modTitle, entry.lesson),
    ),
    roboKidsGraduationPage(course),
  ];

  const buf = buildPdf(pages, {
    title: course.title,
    shortTitle: course.shortTitle,
  });
  const outPath = path.join(OUT_DIR, course.file);
  fs.writeFileSync(outPath, buf);
  console.log(`Generated ${course.file}: ${pages.length} pages, ${(buf.length / 1024).toFixed(1)} KB`);
}
