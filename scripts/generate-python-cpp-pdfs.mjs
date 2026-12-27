import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve("artifacts/learnmate/public/courses");
fs.mkdirSync(OUT_DIR, { recursive: true });

function pdfEscape(str) {
  return String(str)
    .replace(/[^\x20-\x7E]/g, (ch) => {
      const map = {
        "×": "x", "÷": "/", "−": "-", "–": "-", "—": "--",
        "°": " deg", "²": "^2", "³": "^3", "½": "1/2", "¼": "1/4",
        "Ω": "ohm", "μ": "u", "Δ": "Delta ", "π": "pi",
        "√": "sqrt", "→": "->", "←": "<-", "≥": ">=", "≤": "<=",
        "≈": "~=", "±": "+/-", "•": "-", "‘": "'", "’": "'",
        "“": '"', "”": '"', "…": "...", "৳": "BDT ", "✓": "[OK]", "★": "*",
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

function drawText(x, y, text, font = "F1", size = 10.5, rgb = [0.12, 0.15, 0.22]) {
  return `BT /${font} ${size} Tf ${rgb[0]} ${rgb[1]} ${rgb[2]} rg ${x} ${y} Td (${pdfEscape(text)}) Tj ET`;
}

function drawBox(x, y, w, h, fillRgb, strokeRgb = null) {
  let cmd = "";
  if (fillRgb) cmd += `${fillRgb[0]} ${fillRgb[1]} ${fillRgb[2]} rg ${x} ${y} ${w} ${h} re f\n`;
  if (strokeRgb) cmd += `${strokeRgb[0]} ${strokeRgb[1]} ${strokeRgb[2]} RG 0.8 w ${x} ${y} ${w} ${h} re S`;
  return cmd.trim();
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
    if (pageNum > 1) {
      parts.push("0.82 0.85 0.90 RG 0.6 w 48 44 m 547 44 l S");
      parts.push(
        drawText(
          48,
          30,
          `${meta.shortTitle}  |  Beginner Handbook  |  Advanced Track: Robo Kids Academy`,
          "F1",
          8,
          [0.40, 0.45, 0.55],
        ),
      );
      parts.push(drawText(492, 30, `Page ${pageNum} / ${totalPages}`, "F2", 8, [0.25, 0.30, 0.45]));
    }
    const stream = parts.join("\n");
    const contentId = addObj(`<< /Length ${Buffer.byteLength(stream, "latin1")} >>\nstream\n${stream}\nendstream`);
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
    `<< /Title (${pdfEscape(meta.title)}) /Author (Learnova AI & Robo Kids Academy) /Subject (Beginner Programming Course) >>`,
  );
  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(pdf, "latin1"));
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf, "latin1");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(pdf, "latin1");
}

function coverPage(course) {
  const [r, g, b] = course.accentRgb;
  const cmds = [
    drawBox(0, 0, 595.28, 841.89, [0.06, 0.08, 0.18]),
    drawBox(0, 0, 18, 841.89, [r, g, b]),
    drawBox(52, 725, 250, 26, [r, g, b]),
    drawText(64, 734, "LEARNOVA AI  |  BEGINNER HANDBOOK", "F2", 9, [1, 1, 1]),
    drawText(52, 668, `SELF-PACED ${course.track.toUpperCase()} COURSE  (${course.targetPages} PAGES)`, "F2", 11, [0.65, 0.78, 0.98]),
  ];
  let y = 620;
  for (const line of wrapText(course.title, 26)) {
    cmds.push(drawText(52, y, line, "F2", 28, [1, 1, 1]));
    y -= 36;
  }
  y -= 18;
  for (const line of wrapText(course.tagline, 62)) {
    cmds.push(drawText(52, y, line, "F1", 12, [0.80, 0.85, 0.95]));
    y -= 19;
  }
  cmds.push(drawBox(52, 240, 492, 165, [0.11, 0.14, 0.28], [r, g, b]));
  cmds.push(drawText(72, 378, "WHAT YOU WILL LEARN INSIDE", "F2", 10, [0.65, 0.88, 0.98]));
  let ly = 352;
  for (const bullet of course.coverBullets) {
    cmds.push(drawText(72, ly, `- ${bullet}`, "F1", 10.5, [0.92, 0.95, 1]));
    ly -= 21;
  }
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
    drawText(48, 800, "TABLE OF CONTENTS & HOW TO STUDY", "F2", 14, [1, 1, 1]),
    drawText(48, 783, `${course.title}  |  Zero Prior Coding Experience Needed`, "F1", 9.5, [0.75, 0.82, 0.96]),
    drawBox(48, 687, 499, 54, [0.94, 0.96, 1], [r, g, b]),
    drawText(62, 719, "HOW TO STUDY:", "F2", 9.5, [r, g, b]),
    drawText(62, 701, "Type every example yourself (do not just read). Change one line and watch what happens!", "F1", 9.5, [0.15, 0.18, 0.25]),
    drawText(48, 657, "COURSE ROADMAP", "F2", 10, [0.35, 0.40, 0.52]),
  ];
  let colX = 48;
  let y = 639;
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
  cmds.push(drawBox(48, 72, 499, 64, [0.93, 0.98, 0.96], [0.12, 0.65, 0.50]));
  cmds.push(drawText(62, 114, "YOUR NEXT STEP AFTER COMPLETING THIS PDF", "F2", 9.5, [0.06, 0.45, 0.35]));
  cmds.push(drawText(62, 95, "Level up into real robots, competitions, and advanced programming at Robo Kids Academy.", "F1", 9.2, [0.12, 0.25, 0.22]));
  cmds.push(drawText(62, 81, "Enquire via WhatsApp: 01711-388418   |   Instagram: @robo_kids_academy", "F2", 9, [0.08, 0.40, 0.32]));
  return cmds;
}

function lessonPage(course, unitNum, unitTitle, lesson) {
  const [r, g, b] = course.accentRgb;
  const cmds = [
    drawBox(0, 772, 595.28, 70, [0.96, 0.97, 0.99]),
    drawBox(0, 772, 595.28, 3, [r, g, b]),
    drawText(48, 815, `MODULE ${unitNum}: ${unitTitle.toUpperCase()}`, "F2", 8.5, [r, g, b]),
    drawText(48, 792, lesson.heading, "F2", 15, [0.08, 0.11, 0.22]),
  ];
  let y = 744;
  cmds.push(drawBox(48, y - 46, 499, 54, [0.94, 0.96, 1], [0.78, 0.83, 0.95]));
  cmds.push(drawText(62, y - 13, "BIG IDEA (PLAIN ENGLISH)", "F2", 8.5, [r, g, b]));
  let by = y - 29;
  for (const line of wrapText(lesson.bigIdea, 84).slice(0, 2)) {
    cmds.push(drawText(62, by, line, "F1", 9.5, [0.12, 0.16, 0.24]));
    by -= 13;
  }
  y -= 74;

  cmds.push(drawText(48, y, "KEY CONCEPTS EXPLAINED SIMPLY", "F2", 9.5, [0.22, 0.26, 0.38]));
  y -= 18;
  for (const point of lesson.points) {
    for (const line of wrapText(`- ${point}`, 86)) {
      cmds.push(drawText(54, y, line, "F1", 9.8, [0.14, 0.17, 0.24]));
      y -= 14.5;
    }
    y -= 4;
  }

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

  cmds.push(drawText(48, y, "QUICK CHECK QUESTION", "F2", 9, [0.22, 0.26, 0.38]));
  y -= 15;
  for (const line of wrapText(lesson.checkQ, 86).slice(0, 2)) {
    cmds.push(drawText(48, y, line, "F2", 9.5, [0.10, 0.12, 0.20]));
    y -= 14;
  }
  cmds.push(drawText(48, Math.max(y - 2, 118), `Hint: ${lesson.checkHint}`.slice(0, 88), "F1", 8.7, [0.38, 0.42, 0.52]));

  cmds.push(drawBox(48, 62, 499, 44, [0.96, 0.97, 0.99], [0.82, 0.85, 0.90]));
  cmds.push(drawText(62, 91, "MODEL ANSWER", "F2", 8, [r, g, b]));
  cmds.push(drawText(62, 75, wrapText(lesson.checkA, 84)[0] ?? "", "F1", 8.8, [0.15, 0.18, 0.25]));
  return cmds;
}

function roboKidsGraduationPage(course) {
  const [r, g, b] = course.accentRgb;
  return [
    drawBox(0, 0, 595.28, 841.89, [0.06, 0.08, 0.18]),
    drawBox(0, 0, 595.28, 12, [0.15, 0.82, 0.65]),
    drawBox(52, 732, 235, 24, [r, g, b]),
    drawText(64, 740, "CONGRATULATIONS  |  GRADUATION", "F2", 9, [1, 1, 1]),
    drawText(52, 682, "You Finished the Beginner Handbook!", "F2", 24, [1, 1, 1]),
    drawText(52, 650, "Next Level: Intermediate & Pro Mastery at Robo Kids Academy", "F1", 12.5, [0.65, 0.95, 0.85]),
    drawBox(52, 440, 492, 180, [0.10, 0.14, 0.26], [0.20, 0.78, 0.65]),
    drawText(72, 594, "WHAT YOU UNLOCK IN ADVANCED ROBO KIDS ACADEMY TRACKS", "F2", 10, [0.45, 0.95, 0.80]),
    drawText(72, 566, "- Robotics: Autonomous PID bots, IMU fusion, ROS & competitions", "F1", 10.5, [0.92, 0.95, 1]),
    drawText(72, 540, "- Electronics: MOSFET drivers, KiCad 2-layer PCB design & ESP32 IoT", "F1", 10.5, [0.92, 0.95, 1]),
    drawText(72, 514, "- Python: Automation scripts, APIs, games & data mini-projects", "F1", 10.5, [0.92, 0.95, 1]),
    drawText(72, 488, "- C++: Competitive problem solving, algorithms & Arduino robotics", "F1", 10.5, [0.92, 0.95, 1]),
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
}

function mk(heading, bigIdea, points, analogy, exampleTitle, exampleLines, activity, checkQ, checkHint, checkA) {
  return { heading, bigIdea, points, analogy, exampleTitle, exampleLines, activity, checkQ, checkHint, checkA };
}

const COURSES = [
  /* ───────────── PYTHON (34 pages: Cover + TOC + 31 lessons + Grad) ───────────── */
  {
    file: "python-beginner-course.pdf",
    shortTitle: "Beginner Python",
    title: "Beginner Python Programming Handbook",
    track: "Python",
    tagline: "A warm, zero-experience guide to Python — from your very first print() line to loops, lists, dictionaries, functions, files, and mini-projects.",
    accentRgb: [0.14, 0.48, 0.84],
    targetPages: 34,
    coverBullets: [
      "Write clean Python code from scratch with zero prior experience",
      "Understand variables, data types, input(), math, and strings",
      "Make smart programs with if/elif/else and for/while loops",
      "Organise real data using lists, dictionaries, functions, and files",
      "Advance to live projects & mentorship at Robo Kids Academy",
    ],
    modules: [
      {
        title: "Hello Python",
        lessons: [
          mk("Why Python Is Great for Beginners", "Python reads almost like plain English, so you spend time solving problems instead of fighting punctuation.",
            ["Used in web apps, automation, robotics, science, and school CS exams.", "Free to install on Windows, Mac, Linux, or run online in any browser.", "No semicolons needed at the end of every line."],
            "If other languages are like assembling IKEA furniture with cryptic symbols, Python is like reading clear illustrated instructions.",
            "YOUR FIRST PROGRAM", ['print("Hello, world!")', 'print("I am learning Python today!")'],
            "Run the 2 lines above and add a 3rd print line introducing your favorite subject.",
            "What does print() do?", "Think about your screen.", "It displays text or values onto the output screen."),
          mk("Setting Up Python Safely", "You only need Python 3 and one friendly editor like VS Code or Thonny.",
            ["Download Python 3 from python.org (tick 'Add Python to PATH' on Windows).", "Thonny is a super simple beginner editor with a built-in step debugger.", "Save every Python file ending in .py (for example: hello.py)."],
            "A kitchen knife needs a cutting board — Python needs a simple code editor to save and run your files.",
            "CHECK INSTALLATION", ["python --version", "# or on Mac/Linux:", "python3 --version", "# Expected: Python 3.x.x"],
            "Create a folder named 'python-practice' on your desktop to keep all your mini scripts neat.",
            "What file extension do Python scripts use?", "Two letters.", ".py (for example: quiz_game.py)."),
          mk("Comments: Notes for Humans", "Comments start with # and Python completely ignores them when running your code.",
            ["Explain WHY a tricky line exists for your future self.", "Temporarily disable a line while testing without deleting it.", "Keep comments short and honest."],
            "Comments are sticky notes inside a textbook — they help humans understand without changing the recipe.",
            "CLEAN COMMENT EXAMPLE", ["# Ask the student for their name", 'name = input("Name: ")', "print(\"Hi\", name)  # friendly greeting"],
            "Write 3 comment lines sketching the steps of a morning alarm program before coding it.",
            "Which symbol starts a single-line comment in Python?", "It's also called a hashtag.", "The # symbol."),
          mk("Variables: Labelled Boxes", "A variable stores a piece of information inside a named label you can reuse later.",
            ["Use clear lowercase names with underscores: student_age, total_score.", "No spaces allowed in variable names; never start with a number.", "Reassigning a variable replaces the old value inside the box."],
            "Imagine a kitchen jar labeled 'sugar' — you can refill or measure what is inside anytime.",
            "VARIABLE EXAMPLES", ['name = "Ayesha"', "age = 15", "score = 92.5", "passed = True", "print(name, score)"],
            "Create 4 variables describing your favourite book: title, author, pages, and finished (True/False).",
            "Is '2nd_score' a valid Python variable name?", "Can names start with a digit?", "No — variable names cannot begin with a number."),
          mk("The 4 Core Data Types", "Every value in Python has a type so Python knows what operations make sense.",
            ["int: whole numbers like 10, -3, 0.", "float: decimal numbers like 3.14, 98.6.", "str (string): text in quotes like 'Dhaka'. bool: True or False."],
            "You can add two oranges (int + int), but you cannot subtract Tuesday from a bicycle.",
            "CHECK TYPES LIVE", ['print(type(15))      # <class "int">', 'print(type(4.5))     # <class "float">', 'print(type("Hi"))    # <class "str">', "print(type(True))    # <class \"bool\">"],
            "Predict the type of '25' (with quotes) vs 25 (without quotes), then test with type().",
            "What type is the value True?", "Two letters? No, four!", "bool (boolean) — only True or False with capital first letter."),
          mk("Numbers & Everyday Math", "Python works like an instant super-calculator with clean symbols.",
            ["+ add, - subtract, * multiply, / normal division (gives float).", "// floor division (drops decimal), % remainder (modulo), ** power.", "Follows BODMAS/PEMDAS order — use brackets ( ) to be crystal clear."],
            "Modulo (%) answers: 'After sharing 10 cookies equally among 3 friends, how many are left over?' -> 1.",
            "MATH OPERATORS", ["print(10 + 5)   # 15", "print(10 / 4)   # 2.5", "print(10 // 4)  # 2", "print(10 % 4)   # 2", "print(2 ** 3)   # 8"],
            "Write 3 lines computing the area (w * h) and perimeter (2 * (w + h)) of a 7 by 4 rectangle.",
            "What does 17 % 5 evaluate to?", "Remainder after dividing 17 by 5.", "2 (since 5 x 3 = 15, remainder 2)."),
          mk("Getting Input From Users", "input() pauses the program, asks a question, and returns what the user typed as text.",
            ["input() ALWAYS returns a string (str) — even if the user types digits!", "Convert to number with int(...) or float(...) before doing math.", "Always include a space at the end of the prompt string."],
            "Imagine a form at a desk: the answer arrives written in ink on paper (text) until you treat it as a number.",
            "ASK & CONVERT", ['age_text = input("How old are you? ")', "age = int(age_text)", 'print("Next year you will be", age + 1)'],
            "Write a tiny tip calculator that asks for a meal price and prints 10% of it.",
            "Why do we wrap input() in int() for age math?", "What type does input() return?", "input() always returns a string (str), not an integer."),
        ],
      },
      {
        title: "Text & Smart Decisions",
        lessons: [
          mk("Working With Strings", "Strings hold text and come with handy built-in methods like .upper() and .strip().",
            ["Join strings cleanly using f-strings: f'Hello {name}!'.", ".lower() makes text lowercase; .strip() removes extra spaces.", "Use len(text) to count how many characters are inside."],
            "An f-string is like a fill-in-the-blank greeting card that neatly drops your variables straight into place.",
            "F-STRING POWER", ['city = "  sylhet  ".strip().title()', "temp = 29", 'print(f"Weather in {city}: {temp} C")', "print(len(city))  # 6"],
            "Ask for a first name and last name, then print a neat full badge in UPPERCASE.",
            "What does 'hello'.upper() return?", "Big letters.", "'HELLO'."),
          mk("String Slicing & Indexing", "Every character in a string has a numbered position starting from ZERO.",
            ["word[0] gets the very first character; word[-1] gets the last.", "word[0:3] takes index 0, 1, and 2 (stops BEFORE 3!).", "Slicing never crashes even if the end number is slightly past the end."],
            "Think of seats in a train numbered 0, 1, 2, 3... The first passenger always sits in seat 0.",
            "SLICE EXAMPLES", ['word = "PYTHON"', "print(word[0])    # P", "print(word[-1])   # N", "print(word[0:3])  # PYT", "print(word[::-1]) # NOHTYP"],
            "Print the first 3 letters and reversed version of your own name using slicing.",
            "What is 'CODE'[1]?", "Remember indexing starts at 0!", "'O' (index 0 is C, index 1 is O)."),
          mk("Comparisons: True or False?", "Comparisons ask yes/no questions and always evaluate to True or False.",
            ["== checks equality (two equals signs!). != checks not equal.", "<, <=, >, >= compare numbers smoothly.", "Single = stores a value; double == compares two values."],
            "Asking 'score == 100' is like a judge holding up a green True paddle or a red False paddle.",
            "COMPARISON CHECK", ["score = 85", "print(score == 100)  # False", "print(score >= 50)   # True", "print(score != 0)    # True"],
            "Test in Python: print('cat' == 'Cat'). Notice why .lower() helps when checking answers!",
            "Which operator tests if two values are equal?", "One = or two ==?", "== (double equals sign)."),
          mk("If, Elif & Else", "Conditionals let your program choose different paths depending on the situation.",
            ["Indent lines inside if/elif/else by EXACTLY 4 spaces.", "Put a colon : at the end of every if, elif, and else line.", "Only the FIRST matching branch runs — order matters!"],
            "A railway switch guides a train onto Track A, Track B, or the backup Track C based on a signal.",
            "GRADE CHECKER", ["marks = 78", "if marks >= 80:", '    print("Grade A")', "elif marks >= 60:", '    print("Grade B")', "else:", '    print("Keep practising!")'],
            "Write an if/elif/else block that recommends umbrella (<0 rain? yes), jacket (<18 C), or t-shirt.",
            "What happens if you forget the 4-space indent?", "Python cares about whitespace.", "Python raises an IndentationError and refuses to run."),
          mk("Combining Rules: and / or / not", "Join multiple conditions cleanly in one readable line.",
            ["and: BOTH sides must be True.", "or: AT LEAST ONE side must be True.", "not: flips True to False and False to True."],
            "To enter a roller coaster you need height >= 120 AND ticket == True. For a discount you need student OR senior.",
            "LOGIC EXAMPLES", ["age = 16", "has_id = True", "if age >= 13 and has_id:", '    print("Allowed inside")'],
            "Write a condition checking if a number x is between 10 and 20 inclusive.",
            "What is True or False?", "Does at least one side pass?", "True."),
          mk("While Loops: Repeat Until Done", "A while loop keeps repeating as long as its condition stays True.",
            ["Always update the loop variable inside, or it loops forever!", "Press Ctrl + C to stop an accidental infinite loop.", "Great for menus, games, and waiting for valid user input."],
            "Keep stirring the soup WHILE it is still cold — once warm, stop stirring.",
            "SIMPLE COUNTDOWN", ["count = 3", "while count > 0:", "    print(count)", "    count -= 1", 'print("Liftoff!")'],
            "Write a while loop asking for a secret PIN ('1234') until the user gets it right.",
            "What causes an infinite while loop?", "Condition never flips.", "Forgetting to change the variable checked by the while condition."),
          mk("For Loops & range()", "Use a for loop when you already know how many times to repeat.",
            ["range(5) produces 0, 1, 2, 3, 4 (5 items total, stops before 5!).", "range(1, 6) produces 1, 2, 3, 4, 5.", "Loop directly over strings or lists without counting indexes manually."],
            "A teacher handing out one worksheet to each of 5 students uses a neat for loop.",
            "TIMES TABLE", ["for n in range(1, 6):", '    print(f"7 x {n} = {7 * n}")'],
            "Use a for loop to add up all numbers from 1 to 10 and print the final sum (should be 55).",
            "Which numbers does range(1, 4) yield?", "Stop number is excluded.", "1, 2, and 3."),
          mk("break & continue Control", "Two tiny keywords give you extra control inside any loop.",
            ["break exits the loop immediately (great when you found your target).", "continue skips the rest of the current round and jumps to the next.", "Keep loops short so break/continue stay easy to follow."],
            "Searching books for 'Physics': skip cookbooks (continue), stop searching once you find Physics (break).",
            "SKIP EVEN NUMBERS", ["for n in range(1, 7):", "    if n % 2 == 0:", "        continue", "    print(n)  # prints 1, 3, 5"],
            "Loop 1 to 10 and break out the moment you reach 6.",
            "What is the difference between break and continue?", "Stop vs skip.", "break stops the whole loop; continue skips just the current turn."),
        ],
      },
      {
        title: "Organising Data",
        lessons: [
          mk("Lists: Ordered Collections", "A list holds many values inside square brackets [ ] in exact order.",
            ["Indexes start at 0 just like strings.", ".append(item) adds to the end; .remove(item) deletes a match.", "len(my_list) returns how many items are stored."],
            "A list is like a numbered backpack checklist where order matters.",
            "LIST BASICS", ['subjects = ["Math", "Physics", "CS"]', 'subjects.append("Chemistry")', "print(subjects[0])   # Math", "print(len(subjects)) # 4"],
            "Make a list of 4 tasks for today, append a 5th, and print each item using a for loop.",
            "Which method adds an item to the end of a list?", "Starts with a.", ".append(item)."),
          mk("Looping & Sorting Lists", "Combine lists with loops and built-in helpers like sum(), max(), and sorted().",
            ["sum(nums) adds all numbers; max(nums) finds the biggest.", "sorted(nums) returns a new sorted copy without scrambling the original.", "Check membership cleanly with: if 'Math' in subjects:"],
            "It is like spreading exam scores on a table and instantly spotting the highest mark and average.",
            "SCORE STATS", ["scores = [72, 88, 65, 94]", "print(max(scores))              # 94", "print(sum(scores)/len(scores))  # 79.75", "print(sorted(scores))           # [65, 72, 88, 94]"],
            "Create a list of 5 daily step counts and print the lowest, highest, and average.",
            "Does sorted(nums) modify the original list?", "Copy vs in-place.", "No — sorted() returns a new sorted list; nums.sort() edits in place."),
          mk("Tuples & Sets (Quick Guide)", "Two lightweight cousins of lists with special superpowers.",
            ["Tuples (10, 20) cannot be modified — great for fixed coordinates.", "Sets {'a', 'b'} automatically remove duplicate items.", "Convert list to set with set(my_list) to drop repeats fast."],
            "A tuple is laminated so nobody edits it; a set is a guest list where each name appears once.",
            "REMOVE DUPLICATES", ["tags = ['py', 'bot', 'py', 'ai']", "unique = set(tags)", "print(len(unique))  # 3", "point = (12, 5)     # tuple"],
            "Create a list with repeated colors and print the unique colors using set().",
            "Which collection automatically removes duplicates?", "Three-letter name.", "A set."),
          mk("Dictionaries: Key-Value Pairs", "Dictionaries store labelled facts using curly braces {key: value}.",
            ["Access values by key name: student['grade'].", "Use .get('phone', 'None') so missing keys never crash your code.", "Update or add keys easily: student['score'] = 95."],
            "A dictionary is like a contact card — look up 'Email' or 'City' by name instead of guessing a slot number.",
            "STUDENT CARD", ['student = {"name": "Rafi", "grade": 10}', 'student["board"] = "IGCSE"', 'print(student["name"])', 'print(student.get("club", "None"))'],
            "Build a dictionary for your favourite city with keys: name, country, food, population.",
            "How do you safely read a key that might be missing?", "Uses a 3-letter method.", "dict.get(key, default)."),
          mk("Looping Over Dictionaries", "Use .items() to read both the key and its value together cleanly.",
            ["for k in d: gives keys only.", "for k, v in d.items(): gives key AND value on every turn.", "Great for scorecards, inventories, and word counters."],
            "Reading a price menu line by line: dish name (key) followed by price (value).",
            "PRICE LIST", ['menu = {"tea": 20, "samosa": 15}', "for item, price in menu.items():", '    print(f"{item}: BDT {price}")'],
            "Write a dictionary of 3 exam subjects and your target marks, then print them nicely.",
            "Which dictionary method yields (key, value) pairs?", "Ends with s.", ".items()."),
          mk("Functions: Reusable Commands", "Functions bundle steps under one clean name using the def keyword.",
            ["Define once with def greet(name): and call anytime with greet('Sam').", "Parameters pass data INTO a function; return sends a result BACK.", "Short functions make code easier to read, test, and reuse."],
            "A function is like a coffee button — press 'Latte' instead of re-measuring milk and espresso every morning.",
            "FIRST FUNCTION", ["def area(w, h):", "    return w * h", "", "print(area(6, 4))  # 24", "print(area(10, 3)) # 30"],
            "Write a function celsius_to_f(c) returning (c * 9/5) + 32 and test it with 0 and 100.",
            "Which keyword sends a value back from a function?", "Starts with r.", "return."),
          mk("Default Arguments & Scope", "Functions can have handy backup values, and local variables stay inside.",
            ["def greet(name='friend'): works even if called with no argument.", "Variables created inside a function stay local to that function.", "Prefer returning values instead of editing global variables."],
            "Variables inside a function are like notes on a whiteboard inside one classroom — kept neatly separate.",
            "DEFAULT PARAMETER", ['def greet(name="student"):', '    return f"Welcome, {name}!"', "", "print(greet())         # Welcome, student!", 'print(greet("Nadia"))  # Welcome, Nadia!'],
            "Write a power(base, exp=2) function that squares numbers by default.",
            "Where can a variable created inside a function be used?", "Inside or outside?", "Only inside that function (local scope)."),
          mk("Built-In Modules: random & math", "Python ships with dozens of ready-made toolboxes called modules.",
            ["Import with import random or import math at the top of your file.", "random.randint(1, 6) rolls a fair dice from 1 to 6 inclusive.", "math.sqrt(25) gives 5.0; math.pi gives 3.14159..."],
            "Instead of inventing a wheel from scratch, you open Python's toolbox and pick the wrench you need.",
            "DICE ROLLER", ["import random, math", "roll = random.randint(1, 6)", "print('You rolled:', roll)", "print('Pi:', round(math.pi, 4))"],
            "Use random.choice(['rock', 'paper', 'scissors']) to simulate a computer move!",
            "Which line loads the random module?", "One import statement.", "import random."),
          mk("Reading & Writing Text Files", "Save student scores or notes permanently on disk using with open(...).",
            ["Mode 'w' creates/overwrites; 'a' appends; 'r' reads safely.", "Always use 'with open(...) as f:' so Python closes the file automatically.", "Read entire text using f.read() or line-by-line with for line in f:."],
            "Variables vanish when Python stops like words on a chalkboard; files save them inside a real notebook.",
            "SAVE & LOAD", ['with open("notes.txt", "w") as f:', '    f.write("Revise Ohm\'s Law\\n")', "", 'with open("notes.txt", "r") as f:', "    print(f.read())"],
            "Save 3 study goals to goals.txt and then read them back on screen.",
            "Why prefer 'with open(...)' over plain open()?", "Cleanup.", "It automatically closes the file even if an error happens."),
          mk("Handling Errors With try / except", "Catch unexpected user typos gracefully instead of crashing with red text.",
            ["Put risky lines (like int(input(...))) inside try:.", "Catch specific errors like ValueError or ZeroDivisionError.", "Print a friendly message helping the user try again."],
            "Like a safety net beneath a trapeze — mistakes get caught politely instead of ending the show.",
            "SAFE NUMBER INPUT", ["try:", '    num = int(input("Enter integer: "))', "    print(100 / num)", "except ValueError:", '    print("Please type digits only!")', "except ZeroDivisionError:", '    print("Zero cannot divide 100.")'],
            "Wrap your earlier calculator input in try/except so typing 'abc' gives a polite message.",
            "Which error happens when you run int('hello')?", "Value...", "ValueError."),
          mk("Reading Error Messages Calmly", "Every Python traceback actually points straight to the exact line that broke.",
            ["Start reading from the BOTTOM line — that is the error type and message.", "Check the line number right above it (and the line just before it!).", "Common fixes: missing colon :, quote mismatch, typo in variable name."],
            "A traceback is a friendly GPS pin pointing straight to the pothole.",
            "TOP 4 BEGINNER ERRORS", ["SyntaxError  -> missing : or bracket", "NameError    -> typo in variable/function name", "TypeError    -> mixing str + int accidentally", "IndexError   -> list index out of range"],
            "Intentionally leave off a colon on an if line and read the SyntaxError message.",
            "Where should you look FIRST in a Python traceback?", "Top or bottom?", "The bottom line shows the exact error name and reason."),
        ],
      },
      {
        title: "Starter Projects & Review",
        lessons: [
          mk("Mini-Project 1: Number Guessing Game", "Combine random, while loops, input(), and if/elif/else in 15 crisp lines!",
            ["Computer picks a secret number between 1 and 20.", "Count how many tries the player takes.", "Give helpful 'Too high!' or 'Too low!' hints until correct."],
            "Classic game loop: pick -> guess -> compare -> hint -> repeat -> celebrate!",
            "COMPLETE GAME", ["import random", "secret = random.randint(1, 20)", "tries = 0", "while True:", "    tries += 1", '    g = int(input("Guess 1-20: "))', "    if g == secret:", '        print(f"Got it in {tries} tries!"); break', '    print("Too low!" if g < secret else "Too high!")'],
            "Upgrade it with a maximum of 5 tries and a 'You lost — number was X' message.",
            "Which keyword ends the while True loop on a win?", "Exits loop.", "break."),
          mk("Mini-Project 2: Study Flashcard Quizzer", "Store question-answer pairs in a dictionary and keep score automatically.",
            ["Great way to practise IGCSE, GCSE, SSC, or HSC definitions!", "Use .strip().lower() so capital letters never mark you wrong.", "Print final score and percentage at the end."],
            "You just built a miniature version of a real study app!",
            "QUIZ TEMPLATE", ['cards = {"SI unit of force": "newton",', '         "Symbol for gold": "au"}', "score = 0", "for q, ans in cards.items():", '    u = input(q + ": ").strip().lower()', "    if u == ans: score += 1", 'print(f"Score: {score}/{len(cards)}")'],
            "Add 5 flashcards from your hardest exam subject and run it with a friend.",
            "Why call .strip().lower() on user input?", "Fair grading.", "To ignore accidental spaces and uppercase/lowercase differences."),
          mk("Mini-Project 3: Simple To-Do CLI", "Use a list plus a tiny menu loop to add, view, and delete tasks.",
            ["Option 1: Add task. Option 2: View numbered tasks. Option 3: Quit.", "enumerate(tasks, 1) numbers your list starting from 1 neatly.", "Bonus: save tasks to a .txt file on exit!"],
            "Every big productivity app starts with the exact same add / list / remove loop.",
            "MENU LOOP", ["tasks = []", "while True:", '    cmd = input("(a)dd (v)iew (q)uit: ")', '    if cmd == "a": tasks.append(input("Task: "))', '    elif cmd == "v":', '        for i, t in enumerate(tasks, 1): print(i, t)', '    elif cmd == "q": break'],
            "Add a '(d)elete' option that removes a task by its number with tasks.pop(n - 1).",
            "What does enumerate(tasks, 1) provide?", "Pairs.", "Numbered (index, item) pairs starting at 1."),
          mk("Beginner Python Quiz (10 Questions)", "Check your confidence across every module before celebrating!",
            ["1. What type does input() always return?  2. What is 9 // 2?", "3. Start index of a Python list?  4. Keyword to define a function?", "5. Symbol for comments?  6. True or False: sets allow duplicates."],
            "No peeking until you jot down all 10 quick answers!",
            "QUESTIONS 7 TO 10", ["7. Dict method returning key+value pairs?", "8. Keyword to exit a loop early?", "9. Safe error-catching blocks are called ___ / ___.", "10. File mode that appends without erasing?"],
            "Count your score out of 10! Anything under 8? Re-visit that short lesson page.",
            "Ready for all 10 answers?", "Check model answer below.", "1:str 2:4 3:0 4:def 5:# 6:False 7:.items() 8:break 9:try/except 10:'a'"),
          mk("Your 30-Day Python Practice Plan", "Just 25 minutes a day turns Python into a natural superpower.",
            ["Week 1: Variables, math, input, f-strings (tiny calculators).", "Week 2: if/else, loops, strings (guessing game + quizzer).", "Week 3: Lists, dicts, functions, files (personal study tracker)."],
            "Coding is a muscle — short daily reps beat cramming once a month.",
            "WEEK 4 & BEYOND", ["Day 22-26: Polish one mini-project you are proud of", "Day 27-28: Read a friend's script and explain it", "Day 29-30: Share your app & plan your next goal!", "Next level: Robo Kids Academy (01711-388418)"],
            "Write down ONE real problem in your daily life you want Python to automate.",
            "What beats reading 50 pages without typing?", "Practice.", "Typing and tweaking 5 lines of real code every single day."),
        ],
      },
    ],
  },

  /* ───────────── C++ (33 pages: Cover + TOC + 30 lessons + Grad) ───────────── */
  {
    file: "cpp-beginner-course.pdf",
    shortTitle: "Beginner C++",
    title: "Beginner C++ Programming Handbook",
    track: "C++",
    tagline: "A clear, friendly zero-experience introduction to C++ — perfect for school CS, Arduino robotics, and building fast coding logic.",
    accentRgb: [0.36, 0.28, 0.80],
    targetPages: 33,
    coverBullets: [
      "Understand how C++ compiles and runs cleanly from scratch",
      "Master cout/cin, data types, conditions, loops, and functions",
      "Work confidently with arrays, strings, vectors, and structs",
      "Grasp references & pointers with simple box-address analogies",
      "Build up to robotics & competitions at Robo Kids Academy",
    ],
    modules: [
      {
        title: "First Steps in C++",
        lessons: [
          mk("Why Learn C++?", "C++ is fast, powerful, and powers games, robotics (Arduino), browsers, and coding olympiads.",
            ["C++ is compiled into machine code, so programs run super fast.", "Arduino microcontroller sketches are written directly in C++.", "Teaches strict types and deep thinking that make other languages easy."],
            "If Python is an automatic car, C++ is a sporty manual car that gives you total control under the hood.",
            "WHERE C++ LIVES", ["- Robotics & Arduino microcontrollers", "- Game engines (Unreal Engine)", "- Competitive programming (IOI/Codeforces)", "- Operating systems & embedded chips"],
            "Name one robot or game you enjoy that runs on fast C++ code.",
            "Is C++ interpreted or compiled?", "Runs after building.", "Compiled — translated into fast machine instructions before running."),
          mk("Anatomy of Your First C++ Program", "Every beginner C++ file follows the same 6-line skeleton.",
            ["#include <iostream> brings in screen output (cout) and input (cin).", "using namespace std; lets you write cout instead of std::cout.", "int main() { ... } is where every program begins; semicolons end statements!"],
            "Think of #include as packing your toolkit and main() as opening the front door to start working.",
            "HELLO C++", ["#include <iostream>", "using namespace std;", "int main() {", '    cout << "Hello, C++!" << endl;', "    return 0;", "}"],
            "Type and run the program above. Change the message to greet yourself and print your goal.",
            "Where does execution ALWAYS begin in C++?", "Function name.", "Inside int main()."),
          mk("Comments & Clean Formatting", "Tidy indentation and comments keep C++ code calm and readable.",
            ["Single-line comments start with //", "Multi-line comments sit between /* and */", "Always indent lines inside curly braces { } by 2 or 4 spaces."],
            "Neat braces { } are like neatly stacked shelves — bugs have nowhere to hide.",
            "COMMENT STYLES", ["// Single-line human note", "/* Multi-line block", "   for longer notes */", 'cout << "Clean code!";'],
            "Copy your Hello program and add a comment describing each of the 6 lines.",
            "Which symbol creates a single-line comment in C++?", "Two slashes.", "// (double forward slash)."),
          mk("Variables & Strict Data Types", "In C++ you tell the computer what kind of box you are making first.",
            ["int: whole numbers (e.g. int age = 16;).", "double: decimals (e.g. double temp = 36.6;). char: single letter 'A'.", "bool: true or false. string: text in double quotes \"Hi\"."],
            "Buying a labeled shoebox vs a liquid bottle — choosing the right box saves memory and stops errors.",
            "DECLARE & PRINT", ["int age = 16;", "double gpa = 4.95;", "char grade = 'A';", "bool ready = true;", 'string name = "Tariq";'],
            "Declare 4 variables describing your favourite laptop or phone: brand, ramGb, screenInch, works.",
            "Which quotes wrap a single char vs a string?", "Single vs double.", "Single quotes 'A' for char; double quotes \"Hi\" for string."),
          mk("Input (cin) & Output (cout)", "Arrows point the direction data flows: cout << OUT, cin >> IN.",
            ["cout << sends values out to the screen; endl moves to a new line.", "cin >> reads keyboard input into a variable.", "Chain multiple items easily: cout << \"Age: \" << age << endl;"],
            "Imagine the << arrows pushing words toward the monitor, and >> pushing typed keys into your variable.",
            "ASK & REPLY", ["int age;", 'cout << "Enter your age: ";', "cin >> age;", 'cout << "In 5 years: " << age + 5 << endl;'],
            "Write a short program asking for a length and width, then printing the rectangle area.",
            "Which direction do the arrows point for cin?", "Toward variable.", ">> (cin >> x;)."),
          mk("Arithmetic & Integer Division Trap", "Watch out! Dividing two ints in C++ drops the decimal part.",
            ["5 / 2 gives 2 (NOT 2.5!) because both numbers are int.", "Use 5.0 / 2 or double x = 5; to keep decimals.", "% gives the remainder (10 % 3 == 1)."],
            "Sharing 5 chocolates as whole bars only between 2 kids gives 2 whole bars each (decimal ignored).",
            "INT vs DOUBLE", ["cout << 5 / 2 << endl;    // 2", "cout << 5.0 / 2 << endl;  // 2.5", "cout << 10 % 3 << endl;   // 1", "int x = 3; x++;           // now 4"],
            "Compute the average of 3 exam scores: 70, 81, 90. First with int, then with / 3.0!",
            "What does cout << 7 / 2; print?", "Integer division.", "3 (the .5 decimal is truncated)."),
          mk("Constants (const) & Type Casting", "Use const for values that should never change accidentally.",
            ["const double PI = 3.14159; prevents overwriting PI later.", "static_cast<double>(a) / b cleanly converts an int to double.", "Great for physics formulas, tax rates, and robot wheel sizes."],
            "const is writing a number in permanent marker on the lab wall so nobody erases it.",
            "CIRCLE AREA", ["const double PI = 3.14159;", "double r = 5.0;", "double area = PI * r * r;", 'cout << "Area: " << area << endl;'],
            "Declare const int SPEED_OF_SOUND = 343; and calculate distance for t = 0.02 s.",
            "Why mark PI as const?", "Safety.", "So the compiler prevents accidentally modifying it later."),
        ],
      },
      {
        title: "Decisions & Loops",
        lessons: [
          mk("Relational & Logical Operators", "C++ uses clean symbols for comparing values and combining rules.",
            ["== equal, != not equal, <, <=, >, >=.", "&& means AND (both true). || means OR (at least one true).", "! flips true to false and false to true."],
            "Never confuse = (put inside box) with == (ask if two boxes match)!",
            "CHECK RANGE", ["int score = 84;", "bool passed = (score >= 40 && score <= 100);", "cout << passed << endl; // 1 (true)"],
            "Write a boolean expression checking if age is either under 12 OR over 65.",
            "What does && mean in C++?", "Logical word.", "AND — both conditions must be true."),
          mk("if / else if / else", "Guide your program cleanly down the right branch.",
            ["Conditions ALWAYS go inside parentheses ( ... ).", "Single statements work without braces, but ALWAYS use { } to stay safe.", "Only the first true branch executes."],
            "Just like a traffic signal: if green go, else if yellow slow down, else stop.",
            "GRADE CALCULATOR", ["int m = 76;", "if (m >= 80) {", '    cout << "A+" << endl;', "} else if (m >= 60) {", '    cout << "B" << endl;', "} else {", '    cout << "Revise more" << endl;', "}"],
            "Ask the user for a number and print whether it is positive, negative, or zero.",
            "Do C++ if conditions require parentheses ( )?", "Yes or no?", "Yes — e.g. if (x > 0) { ... }."),
          mk("The switch Statement", "When checking ONE variable against exact fixed choices, switch looks super clean.",
            ["Works great for menus (1, 2, 3) or letter grades ('A', 'B', 'C').", "ALWAYS end each case with break; so it doesn't fall through!", "Use default: to handle unexpected entries politely."],
            "A floor button panel in an elevator: jump straight to Floor 1, 2, 3, or default lobby.",
            "MENU SWITCH", ["int ch = 2;", "switch (ch) {", '  case 1: cout << "Start"; break;', '  case 2: cout << "Settings"; break;', '  default: cout << "Invalid";', "}"],
            "Write a switch printing weekday names for numbers 1 to 3 (plus default).",
            "What happens if you omit break; inside a case?", "Fall-through.", "Execution keeps running straight into the next case below it."),
          mk("for Loops: Count With Precision", "A for loop puts start, condition, and step neatly on one line.",
            ["for (int i = 0; i < 5; i++) runs for i = 0, 1, 2, 3, 4.", "i++ is shorthand for i = i + 1.", "Counts up, down (i--), or in jumps (i += 2)."],
            "Laps on a running track: start lap 1, stop after lap 5, add 1 lap each time.",
            "SUM 1 TO 10", ["int sum = 0;", "for (int i = 1; i <= 10; i++) {", "    sum += i;", "}", 'cout << "Sum: " << sum << endl; // 55'],
            "Print all even numbers from 2 to 20 using i += 2.",
            "How many times does for (int i = 0; i < 4; i++) run?", "0, 1, 2, 3.", "4 times."),
          mk("while & do-while Loops", "Repeat while a condition stays true — or guarantee at least 1 run with do-while.",
            ["while checks the condition BEFORE the first turn.", "do { ... } while (cond); runs ONCE first, then checks.", "Ideal for input validation loops."],
            "do-while is like tasting soup once first, THEN deciding whether to keep stirring.",
            "DO-WHILE MENU", ["int x;", "do {", '    cout << "Enter positive: ";', "    cin >> x;", "} while (x <= 0);"],
            "Write a while loop counting down from 5 to 1 then printing 'Go!'.",
            "Which loop ALWAYS runs at least once?", "Check at end.", "do-while loop."),
          mk("break, continue & Nested Loops", "Put a loop inside a loop to draw grids, patterns, or multiplication tables.",
            ["Outer loop controls rows; inner loop controls columns.", "break stops only the innermost loop it sits inside.", "continue skips straight to the next step."],
            "Like a clock: the minute hand completes 60 turns for every 1 step of the hour hand.",
            "3x4 STAR GRID", ["for (int r = 0; r < 3; r++) {", "    for (int c = 0; c < 4; c++) {", '        cout << "* ";', "    }", "    cout << endl;", "}"],
            "Modify the grid so row 1 prints 1 star, row 2 prints 2 stars, up to row 5 (triangle!).",
            "In a nested loop, which loop finishes all turns faster?", "Inner or outer?", "The inner loop completes all its turns on every single outer step."),
        ],
      },
      {
        title: "Arrays, Strings & Vectors",
        lessons: [
          mk("Arrays: Fixed-Size Lists", "An array stores multiple values of the SAME type side by side in memory.",
            ["int marks[4] = {80, 75, 92, 88}; has indexes 0, 1, 2, 3.", "NEVER access marks[4] — going out of bounds causes subtle bugs!", "Fast and used heavily on Arduino robotics boards."],
            "Think of a row of 4 numbered lockers glued together in one corridor.",
            "ARRAY LOOP", ["int marks[4] = {80, 75, 92, 88};", "int total = 0;", "for (int i = 0; i < 4; i++) {", "    total += marks[i];", "}", "cout << total / 4.0 << endl; // 83.75"],
            "Store 5 daily temperatures in an array and find the highest one with a for loop.",
            "For int a[5], what is the last valid index?", "Zero-based!", "4 (indexes are 0, 1, 2, 3, 4)."),
          mk("std::string Made Friendly", "C++ strings resize automatically and support + joining and .length().",
            ["Add #include <string> at the top.", "cin >> reads just ONE word; getline(cin, s) reads a whole line with spaces!", "s[0] gives first letter; s.substr(0, 3) slices cleanly."],
            "Use getline when someone types 'Mohammed Isaba' so the space doesn't chop off the last name.",
            "FULL LINE INPUT", ["#include <string>", "string fullName;", 'cout << "Full name: ";', "getline(cin, fullName);", 'cout << "Letters: " << fullName.length();'],
            "Read a short sentence using getline and count how many spaces it contains.",
            "Which function reads a whole line including spaces?", "Starts with g.", "getline(cin, str)."),
          mk("Vectors: Smart Dynamic Arrays", "std::vector grows and shrinks automatically — preferred in modern C++!",
            ["#include <vector> and declare vector<int> nums;", "nums.push_back(42); adds cleanly to the end.", "nums.size() always tells you the exact current count."],
            "A vector is an expandable folder — add as many papers as you need without guessing the size beforehand.",
            "VECTOR BASICS", ["#include <vector>", "vector<int> nums = {3, 7, 1};", "nums.push_back(9);", "for (int x : nums) {", '    cout << x << " ";', "}"],
            "Read 4 favourite numbers from the user into a vector using push_back and print them.",
            "Which method adds a new element to the back of a vector?", "Two words.", ".push_back(value)."),
          mk("Sorting & Searching With <algorithm>", "One line of standard library C++ sorts an entire vector instantaneously!",
            ["Include #include <algorithm>.", "sort(v.begin(), v.end()); sorts ascending in place.", "reverse(v.begin(), v.end()); flips order effortlessly."],
            "Instead of shuffling cards by hand, call Python-like power with built-in C++ speed!",
            "FAST SORT", ["#include <algorithm>", "vector<int> s = {90, 45, 78, 62};", "sort(s.begin(), s.end());", "// Now: 45, 62, 78, 90", "reverse(s.begin(), s.end());"],
            "Sort 5 random exam scores from highest to lowest and print the top 3.",
            "Which header provides sort()?", "Angle brackets.", "<algorithm>."),
          mk("2D Arrays: Grids & Tables", "A 2D array is simply a table of rows and columns like a spreadsheet.",
            ["int grid[2][3] has 2 rows and 3 columns.", "Access row r, col c using grid[r][c].", "Ideal for chessboards, LED matrices, and math matrices."],
            "Like cinema seats labeled Row 1 Seat 3.",
            "2x2 MATRIX", ["int g[2][2] = {{1, 2}, {3, 4}};", "for (int r = 0; r < 2; r++) {", "  for (int c = 0; c < 2; c++)", '    cout << g[r][c] << " ";', "  cout << endl;", "}"],
            "Create a 3x3 tic-tac-toe char board filled with '-' and print it cleanly.",
            "In int m[3][4], how many total integers are stored?", "Multiply.", "12 integers (3 rows x 4 columns)."),
        ],
      },
      {
        title: "Functions, Memory & Structs",
        lessons: [
          mk("Functions: Clean Reusable Blocks", "Break big programs into small named jobs with clear input & output types.",
            ["State the return type first: int add(int a, int b).", "Use void when a function prints or moves motors without returning data.", "Define helper functions ABOVE main() (or declare a prototype)."],
            "A team works faster when one person cooks, another plates, and another serves.",
            "CLEAN FUNCTION", ["int square(int n) {", "    return n * n;", "}", "int main() {", "    cout << square(6) << endl; // 36", "}"],
            "Write a bool isEven(int n) function returning (n % 2 == 0) and test with 7 and 8.",
            "What return type means 'returns nothing'?", "Four letters.", "void."),
          mk("Function Overloading & Default Args", "Two functions can share a name if their parameter lists differ.",
            ["int add(int, int) and double add(double, double) both work seamlessly.", "Default values go on the right: void greet(string n = 'friend').", "Keeps code readable instead of inventing messy names like addInt/addDouble."],
            "One 'Open' button that opens a PDF if given a file, or opens a blank doc if given nothing.",
            "OVERLOAD EXAMPLE", ["int add(int a, int b) { return a + b; }", "double add(double a, double b) { return a + b; }", "cout << add(2, 3) << endl;      // 5", "cout << add(1.5, 2.5) << endl;  // 4"],
            "Write a greet() function with default name 'Learner' and call it both ways.",
            "How does C++ pick between overloaded functions?", "Parameter types.", "By matching the number and types of arguments passed."),
          mk("Pass by Value vs Reference (&)", "By default C++ copies variables; adding & shares the ORIGINAL variable.",
            ["void bump(int x) edits a copy — caller's variable stays unchanged!", "void bump(int& x) edits the caller's actual variable directly.", "Use const string& s for big strings to avoid slow copying."],
            "Pass by value hands a photocopy; pass by reference hands the original notebook.",
            "SWAP TWO NUMBERS", ["void swapNums(int& a, int& b) {", "    int tmp = a;", "    a = b;", "    b = tmp;", "}", "// swapNums(x, y) truly swaps x & y!"],
            "Test bump(x) with and without & to watch the difference on screen.",
            "Which symbol passes a parameter by reference?", "Ampersand.", "& (for example: int& x)."),
          mk("Pointers Explained Without Fear", "A pointer simply stores the memory address (locker number) of another variable.",
            ["&x gets the memory address where x lives.", "int* p = &x; stores that address inside pointer p.", "*p peeks inside that address to read or update the value."],
            "If x is a house holding 42, &x is its street address, and p is a slip of paper writing down that address.",
            "POINTER BASICS", ["int score = 42;", "int* p = &score;", "cout << p << endl;   // address like 0x7ff...", "cout << *p << endl;  // 42", "*p = 99;             // score is now 99!"],
            "Create a double temp = 25.5, point to it with double* pt, and change it to 30.0 via *pt.",
            "What does *p do when p is an int* pointer?", "Dereference.", "Reads or modifies the int stored at the address inside p."),
          mk("Structs: Grouping Related Data", "A struct lets you bundle mixed fields (like a Student card) into one custom type.",
            ["Use dot notation to read fields: s.name, s.marks.", "Store many structs inside a vector<Student> cleanly!", "Don't forget the semicolon ; after the closing brace } of a struct!"],
            "Like a passport page holding Name, Age, and Country neatly together inside one card.",
            "STUDENT STRUCT", ["struct Student {", "    string name;", "    int grade;", "};", 'Student s = {"Lina", 11};', 'cout << s.name << " - G" << s.grade;'],
            "Design a RobotPart struct with name (string), voltage (double), and quantity (int).",
            "What punctuation MUST follow the closing } of a struct?", "Easy to forget.", "A semicolon ( ; )."),
          mk("Intro to Classes & Objects", "A class is just a struct that can also hold its own functions neatly.",
            ["private keeps data protected inside; public exposes safe methods.", "A constructor runs automatically when an object is created.", "Huge foundation for big games, simulations, and robotics libraries."],
            "Think of a car dashboard: private engine wiring hidden, public steering & brake pedals ready for you.",
            "MINI CLASS", ["class Counter {", "  int count = 0;", "public:", "  void add() { count++; }", "  int get() { return count; }", "};"],
            "Add a reset() method to Counter that sets count back to 0.",
            "Can outside code directly touch a private member?", "Protected.", "No — only methods inside the class (or friends) can access it."),
          mk("File Reading & Writing (<fstream>)", "Save high scores and logs permanently with ofstream and ifstream.",
            ["ofstream out('scores.txt'); writes to a file.", "ifstream in('scores.txt'); reads back from a file.", "Always check if (in) before reading so missing files fail safely."],
            "Same idea as cout/cin — just pointing arrows toward a file on disk instead of the screen!",
            "WRITE A FILE", ["#include <fstream>", 'ofstream out("log.txt");', 'out << "Score: 95" << endl;', "out.close();"],
            "Write 3 numbers to nums.txt and read them back with ifstream into a sum.",
            "Which class writes data out to a file?", "o for output.", "ofstream."),
        ],
      },
      {
        title: "Projects, Debugging & Quiz",
        lessons: [
          mk("Reading Compiler Errors Calmly", "Compiler errors protect you BEFORE your program ever runs!",
            ["Always fix the VERY FIRST error at the top — later errors often vanish automatically.", "Look at line numbers and check the line right above for missing ;", "Missing } or misspelled cout/endl are the top 2 beginner mistakes."],
            "Think of the compiler as a helpful proofreader catching typos before printing your book.",
            "COMMON FIXES", ["expected ';'        -> add semicolon on line above", "was not declared    -> typo or missing #include", "no match for '<<'   -> check cout/cin direction", "unterminated string -> missing closing quote \""],
            "Remove one semicolon in a test file, compile, read the exact line number, and fix it.",
            "When you see 8 compiler errors, which one should you fix first?", "Top or bottom?", "The very first error at the top!"),
          mk("Starter Project 1: Smart Calculator", "Combine cin, double, switch, and a zero-division guard into one crisp tool.",
            ["Ask user for num1, operator (+ - * /), and num2.", "Use switch (op) to run the exact matching formula.", "Check if (num2 == 0) before dividing to stay completely safe."],
            "A clean pocket calculator proves you command input, types, and branching.",
            "CORE LOGIC", ["switch (op) {", "  case '+': cout << a + b; break;", "  case '-': cout << a - b; break;", "  case '*': cout << a * b; break;", "  case '/': cout << (b ? a/b : 0); break;", "}"],
            "Wrap it in a while loop so the student can keep calculating until typing 'q'.",
            "Why check b != 0 before a / b?", "Avoid crash/inf.", "Dividing by zero is undefined and breaks calculations."),
          mk("Starter Project 2: Exam Grade Analyzer", "Read N marks into a vector, sort them, and print min, max, and average.",
            ["Handles ANY number of subjects cleanly thanks to std::vector.", "Remember to divide by static_cast<double>(n) for decimal average.", "Print a friendly encouragement note for scores >= 80."],
            "Useful right away for tracking your own IGCSE, A-Level, SSC, or HSC mocks!",
            "KEY SNIPPET", ["sort(marks.begin(), marks.end());", 'cout << "Low: " << marks.front() << endl;', 'cout << "High: " << marks.back() << endl;', "double avg = sum / static_cast<double>(n);"],
            "Add a loop counting how many subjects scored 80 or above.",
            "Which vector helper gives the smallest item after sorting?", "First element.", "marks.front() (or marks[0])."),
          mk("Starter Project 3: Arduino C++ Preview", "Everything you just learned transfers 1-to-1 straight into real Robotics!",
            ["Arduino swaps main() for setup() (runs once) and loop() (repeats forever).", "digitalWrite(13, HIGH) turns a robot LED or pin ON.", "if/else + variables control ultrasonic obstacle sensors cleanly."],
            "Learning C++ unlocks both fast desktop coding AND real moving robots!",
            "BLINK SKETCH", ["void setup() { pinMode(13, OUTPUT); }", "void loop() {", "  digitalWrite(13, HIGH);", "  delay(500);", "  digitalWrite(13, LOW);", "  delay(500);", "}"],
            "Notice every semicolon, curly brace, and int/bool rule works identically to desktop C++!",
            "Which two functions replace main() in Arduino C++?", "One-time & repeat.", "setup() and loop()."),
          mk("Beginner C++ Quiz & 30-Day Plan", "Test all 10 fundamentals — then keep momentum with 25 mins/day.",
            ["1. What is 9 / 2 in C++ int math?  2. Arrows for cin?", "3. Semicolon after struct }?  4. Header for vector?", "5. Symbol to pass by reference?  6. Symbol to get address of x?"],
            "Small daily practice turns C++ into second nature for exams & olympiads.",
            "Q7-10 & NEXT 30 DAYS", ["7. Function returning nothing uses type ___.", "8. Header for sort()?  9. Last index of a[6]?", "10. Fix FIRST compiler error (top) or last?", "Next level: Robo Kids Academy (01711-388418)"],
            "Score yourself /10 and schedule your first C++ competitive problem this weekend!",
            "Check all 10 answers below!", "See model box.", "1:4 2:>> 3:Yes 4:<vector> 5:& 6:&x 7:void 8:<algorithm> 9:5 10:Top"),
        ],
      },
    ],
  },
];

for (const course of COURSES) {
  const tocEntries = [];
  const lessonPages = [];
  let pageCursor = 3;
  course.modules.forEach((mod, mIdx) => {
    mod.lessons.forEach((lesson) => {
      tocEntries.push({ heading: lesson.heading, page: pageCursor++ });
      lessonPages.push(lessonPage(course, mIdx + 1, mod.title, lesson));
    });
  });

  const allPages = [
    coverPage(course),
    tocPage(course, tocEntries),
    ...lessonPages,
    roboKidsGraduationPage(course),
  ];

  // Update targetPages to match exact actual page count
  const actualPages = allPages.length;
  course.targetPages = actualPages;
  allPages[0] = coverPage(course);
  allPages[allPages.length - 1] = roboKidsGraduationPage(course);

  const buf = buildPdf(allPages, course);
  const outPath = path.join(OUT_DIR, course.file);
  fs.writeFileSync(outPath, buf);
  console.log(`Generated ${course.file}: ${actualPages} pages, ${buf.length} bytes`);
}
