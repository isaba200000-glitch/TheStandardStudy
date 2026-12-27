import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve("artifacts/learnmate/public/papers");
fs.mkdirSync(OUT_DIR, { recursive: true });

/* Minimal valid PDF 1.4 multi-page generator (zero external dependencies)
 * Uses built-in Helvetica (F1), Helvetica-Bold (F2), Courier (F3)
 * Page size: A4 (595.28 x 841.89 pt)
 */
function pdfEscape(str) {
  return String(str)
    .replace(/[^\x20-\x7E]/g, (ch) => {
      const map = {
        "×": "x", "÷": "/", "−": "-", "–": "-", "—": "--",
        "°": " deg", "²": "^2", "³": "^3", "½": "1/2", "¼": "1/4",
        "Ω": "ohm", "μ": "u", "Δ": "delta ", "π": "pi", "θ": "theta",
        "α": "alpha", "β": "beta", "γ": "gamma", "λ": "lambda",
        "η": "eta", "ρ": "rho", "σ": "sigma", "√": "sqrt",
        "→": "->", "←": "<-", "≥": ">=", "≤": "<=", "≈": "~=",
        "±": "+/-", "₁": "1", "₂": "2", "₃": "3", "₄": "4",
        "₀": "0", "ⁿ": "^n", "•": "-", "‘": "'", "’": "'",
        "“": '"', "”": '"', "…": "...", "∈": "in", "∞": "inf",
        "∫": "Int", "∑": "Sum",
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
        line = w;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

function buildPdf(doc) {
  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const M_LEFT = 46;
  const M_RIGHT = 46;
  const CONTENT_W = PAGE_W - M_LEFT - M_RIGHT;
  const M_BOTTOM = 54;

  const pages = [];
  let cmds = [];
  let y = PAGE_H - 46;

  function drawHeader(isFirst) {
    // Top navy accent bar
    cmds.push("0.067 0.082 0.176 rg");
    cmds.push(`0 ${PAGE_H - 18} ${PAGE_W} 18 re f`);
    // Indigo thin bar
    cmds.push("0.373 0.278 0.961 rg");
    cmds.push(`0 ${PAGE_H - 22} ${PAGE_W} 4 re f`);

    if (isFirst) {
      // Cover box
      cmds.push("0.933 0.949 0.988 rg");
      cmds.push(`${M_LEFT} ${PAGE_H - 144} ${CONTENT_W} 106 re f`);
      cmds.push("0.373 0.278 0.961 RG 1.2 w");
      cmds.push(`${M_LEFT} ${PAGE_H - 144} ${CONTENT_W} 106 re S`);

      cmds.push("0.373 0.278 0.961 rg");
      cmds.push(`BT /F2 8.5 Tf ${M_LEFT + 14} ${PAGE_H - 56} Td (${pdfEscape(doc.kicker.toUpperCase())}) Tj ET`);

      cmds.push("0.067 0.082 0.176 rg");
      cmds.push(`BT /F2 17 Tf ${M_LEFT + 14} ${PAGE_H - 80} Td (${pdfEscape(doc.title)}) Tj ET`);

      cmds.push("0.22 0.26 0.36 rg");
      cmds.push(`BT /F1 10 Tf ${M_LEFT + 14} ${PAGE_H - 99} Td (${pdfEscape(doc.subtitle)}) Tj ET`);

      cmds.push("0.35 0.4 0.52 rg");
      cmds.push(`BT /F1 8.5 Tf ${M_LEFT + 14} ${PAGE_H - 117} Td (${pdfEscape(doc.meta)}) Tj ET`);
      cmds.push(`BT /F2 8 Tf ${M_LEFT + 14} ${PAGE_H - 133} Td (${pdfEscape("Notice: Original Learnova Exam-Format Practice Paper (syllabus-aligned, non-official copy).")}) Tj ET`);

      y = PAGE_H - 162;

      // Instructions bar
      const instrLines = wrapText("INSTRUCTIONS: " + doc.instructions, 92);
      const boxH = Math.max(28, instrLines.length * 12 + 12);
      cmds.push("0.98 0.97 0.93 rg");
      cmds.push(`${M_LEFT} ${y - boxH} ${CONTENT_W} ${boxH} re f`);
      cmds.push("0.85 0.65 0.15 RG 0.8 w");
      cmds.push(`${M_LEFT} ${y - boxH} ${CONTENT_W} ${boxH} re S`);
      cmds.push("0.28 0.22 0.08 rg");
      let iy = y - 14;
      for (const ln of instrLines) {
        cmds.push(`BT /F1 8.8 Tf ${M_LEFT + 10} ${iy} Td (${pdfEscape(ln)}) Tj ET`);
        iy -= 12;
      }
      y -= boxH + 18;
    } else {
      cmds.push("0.38 0.43 0.56 rg");
      cmds.push(`BT /F2 8.5 Tf ${M_LEFT} ${PAGE_H - 42} Td (${pdfEscape(doc.title)}) Tj ET`);
      cmds.push("0.78 0.82 0.9 RG 0.6 w");
      cmds.push(`${M_LEFT} ${PAGE_H - 48} m ${PAGE_W - M_RIGHT} ${PAGE_H - 48} l S`);
      y = PAGE_H - 68;
    }
  }

  function newPage(isFirst = false) {
    if (cmds.length > 0) pages.push(cmds);
    cmds = [];
    drawHeader(isFirst);
  }

  function ensureSpace(needed) {
    if (y - needed < M_BOTTOM) newPage(false);
  }

  newPage(true);

  for (const sec of doc.sections) {
    const bodyLines = wrapText(sec.body, 88);
    const estH = 26 + bodyLines.length * 12.6 + (sec.trap ? 26 : 0) + 14;
    ensureSpace(Math.min(estH, 220));

    // Section heading bar
    cmds.push("0.945 0.955 0.985 rg");
    cmds.push(`${M_LEFT} ${y - 20} ${CONTENT_W} 20 re f`);
    cmds.push("0.373 0.278 0.961 rg");
    cmds.push(`${M_LEFT} ${y - 20} 3.5 20 re f`);

    cmds.push("0.067 0.082 0.176 rg");
    cmds.push(`BT /F2 10.5 Tf ${M_LEFT + 10} ${y - 13.5} Td (${pdfEscape(sec.title)}) Tj ET`);

    if (sec.marks) {
      const mText = `[${sec.marks} marks]`;
      cmds.push("0.373 0.278 0.961 rg");
      cmds.push(`BT /F2 9 Tf ${PAGE_W - M_RIGHT - 62} ${y - 13.5} Td (${pdfEscape(mText)}) Tj ET`);
    }
    y -= 32;

    // Body lines
    cmds.push("0.14 0.17 0.24 rg");
    for (const ln of bodyLines) {
      ensureSpace(15);
      if (ln === "") {
        y -= 6;
        continue;
      }
      const isFormula = ln.startsWith("  =") || ln.includes("[M1]") || ln.includes("[A1]") || ln.includes("[B1]");
      const font = isFormula ? "/F3 8.8" : "/F1 9.5";
      cmds.push(`BT ${font} Tf ${M_LEFT + 10} ${y} Td (${pdfEscape(ln)}) Tj ET`);
      y -= 12.8;
    }

    if (sec.trap) {
      const trapLines = wrapText("EXAMINER TIP: " + sec.trap, 88);
      const tH = trapLines.length * 11.5 + 10;
      ensureSpace(tH + 8);
      cmds.push("0.93 0.97 0.95 rg");
      cmds.push(`${M_LEFT + 8} ${y - tH + 4} ${CONTENT_W - 16} ${tH} re f`);
      cmds.push("0.09 0.52 0.36 rg");
      let ty = y - 8;
      for (const tl of trapLines) {
        cmds.push(`BT /F2 8.2 Tf ${M_LEFT + 15} ${ty} Td (${pdfEscape(tl)}) Tj ET`);
        ty -= 11.5;
      }
      y -= tH + 6;
    }

    y -= 10;
  }

  pages.push(cmds);

  // Add page footers
  const totalPages = pages.length;
  pages.forEach((pCmds, idx) => {
    pCmds.push("0.78 0.82 0.9 RG 0.6 w");
    pCmds.push(`${M_LEFT} 38 m ${PAGE_W - M_RIGHT} 38 l S`);
    pCmds.push("0.42 0.47 0.58 rg");
    pCmds.push(`BT /F1 7.8 Tf ${M_LEFT} 26 Td (${pdfEscape("Learnova AI -- Learn Smarter, Achieve Further | " + doc.code)}) Tj ET`);
    pCmds.push(`BT /F2 7.8 Tf ${PAGE_W - M_RIGHT - 56} 26 Td (Page ${idx + 1} of ${totalPages}) Tj ET`);
  });

  // Assemble PDF objects
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObj(""); // placeholder 1
  const pagesId = addObj(""); // placeholder 2
  const font1Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const font2Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const font3Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>");

  const pageIds = [];
  for (const pCmds of pages) {
    const stream = pCmds.join("\n");
    const contentId = addObj(`<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${font1Id} 0 R /F2 ${font2Id} 0 R /F3 ${font3Id} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

  let out = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(out, "utf8"));
    out += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(out, "utf8");
  out += `xref\n0 ${objects.length + 1}\n`;
  out += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    out += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }
  out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return out;
}

const PAPERS = [
  {
    file: "igcse-physics-0625-p4-qp.pdf",
    code: "IGCSE-0625-P4-QP",
    kicker: "Cambridge IGCSE Format - Extended Theory",
    title: "IGCSE Physics (0625) -- Paper 4 Structured",
    subtitle: "Full Exam-Format Practice Question Paper | Time Allowed: 1 hour 15 minutes",
    meta: "Syllabus: 0625 | Tier: Extended | Total Marks: 80 | Calculator Permitted | g = 9.8 m/s^2",
    instructions: "Answer ALL questions in full. Show every formula, substitution, intermediate step, and SI unit. Give non-exact numerical answers to 2 or 3 significant figures.",
    sections: [
      {
        title: "Question 1: Kinematics, Momentum & Terminal Velocity",
        marks: 14,
        body: "A cargo drone of mass 18 kg descends vertically from a stationary hovering position. The total downward force is its weight.\n(a) Calculate the weight of the drone (take g = 9.8 m/s^2). [2]\n(b) During the first 2.5 s the average upward air resistance is 54 N. Calculate:\n    (i) the resultant downward force on the drone, [2]\n    (ii) the initial downward acceleration. [2]\n(c) Explain, in terms of forces and acceleration, how the drone eventually reaches terminal velocity. [4]\n(d) A 0.40 kg parcel travelling at 6.5 m/s strikes and sticks to a stationary 1.2 kg trolley on a frictionless track. Calculate the common velocity immediately after the collision. [4]",
        trap: "State explicitly that 'upward drag equals downward weight, so resultant force = 0 N, therefore acceleration = 0 m/s^2'."
      },
      {
        title: "Question 2: Thermal Physics & Specific Latent Heat",
        marks: 12,
        body: "An electric kettle rated at 2.2 kW heats 1.5 kg of water from 22 deg C to 100 deg C. Specific heat capacity of water c = 4200 J/(kg deg C). Specific latent heat of vaporisation L = 2.26 x 10^6 J/kg.\n(a) Calculate the thermal energy required to raise the temperature of the water to 100 deg C. [3]\n(b) Assuming 85% efficiency, calculate the minimum time needed to reach boiling point. [4]\n(c) Once boiling at 100 deg C, the kettle operates for a further 90 s. Calculate the mass of water converted to steam (assume 100% transfer into evaporation). [3]\n(d) Explain, in terms of molecular kinetic and potential energies, why temperature stays constant during boiling. [2]",
      },
      {
        title: "Question 3: Waves, Snell's Law & Total Internal Reflection",
        marks: 14,
        body: "A monochromatic light ray in air strikes a rectangular glass block of refractive index n = 1.52 at an angle of incidence i = 48 deg.\n(a) Define refractive index in terms of the speed of light. [2]\n(b) Calculate the angle of refraction inside the glass block. [3]\n(c) Calculate the speed of light inside the glass (c = 3.0 x 10^8 m/s). [2]\n(d) Determine the critical angle for a glass-to-air boundary. [3]\n(e) Explain two applications of optical fibres relying on total internal reflection (medical endoscopy or telecommunications). [4]",
      },
      {
        title: "Question 4: Electricity, Potential Dividers & Power",
        marks: 16,
        body: "A 12.0 V d.c. battery (negligible internal resistance) is connected to a series-parallel network: a 4.0 ohm resistor in series with a parallel combination of 6.0 ohm and 12.0 ohm resistors.\n(a) Show that the total resistance of the parallel combination is 4.0 ohm. [3]\n(b) Calculate the total current drawn from the 12.0 V battery. [3]\n(c) Calculate the potential difference across the 4.0 ohm series resistor and across the parallel branch. [3]\n(d) Determine the current passing through the 6.0 ohm resistor. [3]\n(e) Calculate the total energy dissipated in the 12.0 ohm resistor over 5.0 minutes. [4]",
        trap: "Convert 5.0 minutes to 300 seconds before calculating E = V x I x t!"
      },
      {
        title: "Question 5: Electromagnetic Induction & Transformers",
        marks: 12,
        body: "A step-down transformer reduces 230 V a.c. mains voltage to 11.5 V to power a halogen lamp rated at 34.5 W.\n(a) Explain why a transformer requires an alternating current (a.c.) rather than a steady d.c. supply. [3]\n(b) The primary coil has 2400 turns. Calculate the number of turns on the secondary coil. [3]\n(c) Assuming 100% efficiency, calculate the secondary current and primary current. [4]\n(d) Explain why power lines transmit electricity at very high voltage to minimise energy loss. [2]",
      },
      {
        title: "Question 6: Radioactivity & Half-Life",
        marks: 12,
        body: "A sample of iodine-131 has a half-life of 8.0 days and an initial corrected count rate of 640 counts/s.\n(a) State what is meant by background radiation and give two natural sources. [2]\n(b) Calculate the expected corrected count rate after 24 days. [3]\n(c) Complete the beta-minus decay equation for carbon-14 (A=14, Z=6) decaying into nitrogen. [3]\n(d) Compare alpha, beta, and gamma emissions in terms of ionising ability and penetrating power. [4]",
      },
    ],
  },
  {
    file: "igcse-physics-0625-p4-ms.pdf",
    code: "IGCSE-0625-P4-MS",
    kicker: "Cambridge IGCSE Format - Mark Scheme",
    title: "IGCSE Physics (0625) -- Paper 4 Mark Scheme",
    subtitle: "Complete Worked Marking Points [M1] Method | [A1] Accuracy | [B1] Independent",
    meta: "Matches: igcse-physics-0625-p4-qp.pdf | Total Marks: 80",
    instructions: "Award M1 marks for correct equation and substitution even if an arithmetic slip occurs. Reject missing SI units where stated.",
    sections: [
      {
        title: "Q1 Marking Points: Kinematics & Momentum",
        marks: 14,
        body: "(a) W = m x g = 18 x 9.8 [M1] = 176.4 N (accept 176 N) [A1]\n(b)(i) F_net = 176.4 - 54 [M1] = 122.4 N (accept 122 N) [A1]\n(b)(ii) a = F_net / m = 122.4 / 18 [M1] = 6.8 m/s^2 [A1]\n(c) Weight acts downwards constantly [B1]; air resistance/drag increases as speed increases [B1]; resultant force decreases so acceleration decreases [B1]; when drag = weight, resultant force = 0, speed becomes constant (terminal velocity) [B1]\n(d) p_before = 0.40 x 6.5 = 2.6 kg m/s [M1]; total mass = 0.40 + 1.2 = 1.6 kg [B1]; v = 2.6 / 1.6 [M1] = 1.625 m/s (1.6 m/s) [A1]",
      },
      {
        title: "Q2 Marking Points: Thermal Physics",
        marks: 12,
        body: "(a) delta_T = 100 - 22 = 78 deg C [B1]; Q = m c delta_T = 1.5 x 4200 x 78 [M1] = 491,400 J (491 kJ) [A1]\n(b) Useful power = 0.85 x 2200 = 1870 W [M1, A1]; t = Q / P_useful = 491400 / 1870 [M1] = 263 s (4.4 min) [A1]\n(c) E = 2200 x 90 = 198,000 J [M1]; m = E / L = 198000 / 2.26e6 [M1] = 0.0876 kg (87.6 g) [A1]\n(d) Energy supplied breaks intermolecular bonds / increases molecular potential energy [B1]; average kinetic energy of molecules remains constant so temperature does not change [B1]",
      },
      {
        title: "Q3 Marking Points: Waves & Optics",
        marks: 14,
        body: "(a) n = speed of light in vacuum (air) / speed of light in medium [B2]\n(b) sin(r) = sin(48) / 1.52 [M1] = 0.7431 / 1.52 = 0.4889 [M1]; r = 29.3 deg [A1]\n(c) v = c / n = 3.0e8 / 1.52 [M1] = 1.97 x 10^8 m/s [A1]\n(d) sin(c) = 1 / n = 1 / 1.52 = 0.6579 [M1, M1]; c = 41.1 deg [A1]\n(e) Any two applications with explanation: optical fibres carry light signals using repeated TIR when angle of incidence > critical angle (fast broadband/endoscopy internal imaging) [B4]",
      },
      {
        title: "Q4 Marking Points: Electricity & Power",
        marks: 16,
        body: "(a) 1/R_p = 1/6 + 1/12 = 3/12 = 1/4 [M1, M1] -> R_p = 4.0 ohm [A1]\n(b) R_total = 4.0 + 4.0 = 8.0 ohm [M1]; I = V / R_total = 12.0 / 8.0 [M1] = 1.5 A [A1]\n(c) V_series = 1.5 x 4.0 = 6.0 V [M1, A1]; V_parallel = 12.0 - 6.0 = 6.0 V [A1]\n(d) I_6 = V_parallel / 6.0 = 6.0 / 6.0 [M1, M1] = 1.0 A [A1]\n(e) I_12 = 6.0 / 12.0 = 0.50 A [M1]; t = 5 x 60 = 300 s [B1]; E = V I t = 6.0 x 0.50 x 300 [M1] = 900 J [A1]",
      },
      {
        title: "Q5 & Q6 Marking Points",
        marks: 24,
        body: "Q5(a) a.c. produces a changing magnetic field in iron core [B1]; changing flux links secondary coil [B1]; induces alternating e.m.f. (d.c. gives constant flux, zero induced e.m.f.) [B1]\nQ5(b) N_s = N_p x (V_s / V_p) = 2400 x (11.5 / 230) [M1, M1] = 120 turns [A1]\nQ5(c) I_s = P / V_s = 34.5 / 11.5 = 3.0 A [M1, A1]; I_p = 34.5 / 230 = 0.15 A [M1, A1]\nQ5(d) Higher voltage means lower current for same power [B1]; power loss P_loss = I^2 R drops sharply [B1]\nQ6(a) Low-level ionising radiation always present (radon gas, cosmic rays, rocks) [B2]\nQ6(b) 24 / 8 = 3 half-lives [M1]; 640 / 2^3 = 640 / 8 [M1] = 80 counts/s [A1]\nQ6(c) 14/6 C -> 14/7 N + 0/-1 e [B3]\nQ6(d) Alpha: highest ionising, stopped by paper; Beta: medium, stopped by thin Al; Gamma: lowest, reduced by thick lead/concrete [B4]",
      },
    ],
  },
  {
    file: "igcse-math-0580-p4-qp.pdf",
    code: "IGCSE-0580-P4-QP",
    kicker: "Cambridge IGCSE Format - Extended Paper 4",
    title: "IGCSE Mathematics (0580) -- Paper 4 Extended",
    subtitle: "Full Exam-Format Practice Paper | Time Allowed: 2 hours 30 minutes",
    meta: "Syllabus: 0580 | Extended | Total Marks: 80 | Electronic Calculator Permitted",
    instructions: "Show ALL working. Answers without necessary working may lose marks. Give non-exact answers to 3 significant figures, angles to 1 decimal place.",
    sections: [
      {
        title: "Question 1: Quadratics, Algebraic Fractions & Simultaneous Equations",
        marks: 18,
        body: "(a) Factorise completely: 6x^2 - 11x - 10. [3]\n(b) Solve 3x^2 - 7x - 5 = 0 using the quadratic formula. Give answers to 2 decimal places. [4]\n(c) Write as a single fraction in simplest form: 4/(x - 2) - 3/(x + 5). [4]\n(d) Solve the simultaneous equations algebraically:\n    x^2 + y^2 = 25\n    y = 2x - 5. [7]",
      },
      {
        title: "Question 2: Trigonometry, Sine/Cosine Rule & 3D Bearings",
        marks: 16,
        body: "From lighthouse L, ship A is 14.5 km away on a bearing of 052 deg, and ship B is 19.2 km away on a bearing of 138 deg.\n(a) Show that angle ALB = 86 deg. [2]\n(b) Calculate the direct distance AB between the two ships. [4]\n(c) Calculate angle LAB using the sine rule. [4]\n(d) Find the bearing of ship B from ship A. [3]\n(e) A helicopter hovers directly above L at height 2.4 km. Find the angle of elevation from ship A to the helicopter. [3]",
      },
      {
        title: "Question 3: Vectors & Geometric Proofs",
        marks: 14,
        body: "In triangle OAB, OA = a and OB = b. Point P lies on AB such that AP : PB = 2 : 3. Point M is the midpoint of OB.\n(a) Express AB in terms of a and b. [2]\n(b) Show that OP = (3/5)a + (2/5)b. [4]\n(c) Express AM in terms of a and b. [3]\n(d) Point Q satisfies OQ = k OP and lies on AM. Find the exact fraction k and ratio AQ : QM. [5]",
      },
      {
        title: "Question 4: Differentiation & Stationary Points",
        marks: 16,
        body: "A curve has equation y = x^3 - 6x^2 + 9x + 4.\n(a) Find dy/dx. [3]\n(b) Find the coordinates of both stationary (turning) points. [5]\n(c) Using the second derivative d^2y/dx^2, determine which point is a local maximum and which is a local minimum. [4]\n(d) Find the equation of the tangent to the curve at x = 4. [4]",
      },
      {
        title: "Question 5: Probability Trees & Mensuration",
        marks: 16,
        body: "A bag contains 7 red counters and 5 blue counters. Two counters are drawn at random WITHOUT replacement.\n(a) Calculate the probability that both counters are red. [3]\n(b) Calculate the probability that the two counters are different colours. [4]\n(c) A solid metal cone of radius 6 cm and vertical height 14 cm is melted down and recast into identical spheres of radius 2 cm. Calculate the maximum number of complete spheres formed. (V_cone = (1/3)pi r^2 h, V_sphere = (4/3)pi r^3). [5]\n(d) Calculate the total surface area of the cone (including base). [4]",
      },
    ],
  },
  {
    file: "igcse-math-0580-p4-ms.pdf",
    code: "IGCSE-0580-P4-MS",
    kicker: "Cambridge IGCSE Format - Mark Scheme",
    title: "IGCSE Mathematics (0580) -- Paper 4 Mark Scheme",
    subtitle: "Full Worked Solutions & Method Marks [M1] [A1] [B1]",
    meta: "Matches: igcse-math-0580-p4-qp.pdf | Total Marks: 80",
    instructions: "Exact values or correctly rounded 3 s.f. (angles 1 d.p.). Award M1 for unsimplified formula substitutions.",
    sections: [
      {
        title: "Q1 Working & Answers",
        marks: 18,
        body: "(a) (3x + 2)(2x - 5) [B3] (check: 6x^2 - 15x + 4x - 10 = 6x^2 - 11x - 10)\n(b) x = (7 +/- sqrt(49 + 60)) / 6 [M2] = (7 +/- sqrt(109)) / 6 -> x = 2.91 or x = -0.57 [A2]\n(c) [4(x + 5) - 3(x - 2)] / [(x - 2)(x + 5)] [M2] = (x + 26) / [(x - 2)(x + 5)] [A2]\n(d) Sub y = 2x - 5: x^2 + (4x^2 - 20x + 25) = 25 [M2] -> 5x^2 - 20x = 0 [M1] -> 5x(x - 4) = 0 -> x = 0, y = -5 OR x = 4, y = 3 [A4]",
      },
      {
        title: "Q2 Working & Answers",
        marks: 16,
        body: "(a) 138 - 52 = 86 deg [B2]\n(b) AB^2 = 14.5^2 + 19.2^2 - 2(14.5)(19.2)cos(86) [M2] = 540.05 -> AB = 23.2 km [A2]\n(c) sin(LAB) / 19.2 = sin(86) / 23.24 [M2] -> sin(LAB) = 0.8242 -> LAB = 55.5 deg [A2]\n(d) Back bearing of L from A = 052 + 180 = 232 deg; bearing of B from A = 232 - 55.5 = 176.5 deg [M1, A2]\n(e) tan(theta) = 2.4 / 14.5 [M1] -> theta = 9.4 deg [A2]",
      },
      {
        title: "Q3 Working & Answers",
        marks: 14,
        body: "(a) AB = -a + b = b - a [B2]\n(b) OP = OA + (2/5)AB = a + (2/5)(b - a) = (3/5)a + (2/5)b [M2, A2]\n(c) AM = -a + (1/2)b [B3]\n(d) OQ = (3k/5)a + (2k/5)b = a + t(-a + (1/2)b) = (1 - t)a + (t/2)b [M2]; compare coeffs: 2k/5 = t/2 -> t = 4k/5; sub into 3k/5 = 1 - 4k/5 -> 7k/5 = 1 -> k = 5/7 [A2]; t = 4/7 so AQ : QM = 4 : 3 [A1]",
      },
      {
        title: "Q4 & Q5 Working & Answers",
        marks: 32,
        body: "Q4(a) dy/dx = 3x^2 - 12x + 9 [B3]\nQ4(b) 3(x - 1)(x - 3) = 0 -> x = 1 (y = 8), x = 3 (y = 4) -> (1, 8) and (3, 4) [M2, A3]\nQ4(c) d^2y/dx^2 = 6x - 12; at x = 1 -> -6 < 0 (local MAX); at x = 3 -> +6 > 0 (local MIN) [M2, A2]\nQ4(d) At x = 4: y = 64 - 96 + 36 + 4 = 8; m = 48 - 48 + 9 = 9 -> y - 8 = 9(x - 4) -> y = 9x - 28 [M2, A2]\nQ5(a) (7/12) x (6/11) = 42/132 = 7/22 [M1, A2]\nQ5(b) (7/12)(5/11) + (5/12)(7/11) = 70/132 = 35/66 [M2, A2]\nQ5(c) V_cone = (1/3)pi(36)(14) = 168 pi; V_sphere = (4/3)pi(8) = (32/3)pi; n = 168 / (32/3) = 15.75 -> 15 complete spheres [M3, A2]\nQ5(d) l = sqrt(6^2 + 14^2) = 15.23 cm; TSA = pi(6)(15.23) + pi(36) = 400 cm^2 [M2, A2]",
      },
    ],
  },
  {
    file: "igcse-chem-0620-p4-qp.pdf",
    code: "IGCSE-0620-P4-QP",
    kicker: "Cambridge IGCSE Format - Extended Chemistry",
    title: "IGCSE Chemistry (0620) -- Paper 4 Structured",
    subtitle: "Full Theory Practice Paper | Time Allowed: 1 hour 15 minutes",
    meta: "Syllabus: 0620 | Extended | Total Marks: 60 | Periodic Table values provided",
    instructions: "Ar values: H=1, C=12, N=14, O=16, Na=23, S=32, Cl=35.5, Cu=63.5. Give balanced equations with state symbols where requested.",
    sections: [
      {
        title: "Question 1: Quantitative Chemistry & Titration",
        marks: 15,
        body: "25.0 cm^3 of 0.160 mol/dm^3 sodium hydroxide (NaOH) is exactly neutralised by 20.0 cm^3 of dilute sulfuric acid (H2SO4).\n(a) Write the balanced chemical equation with state symbols. [3]\n(b) Calculate the number of moles of NaOH reacted. [2]\n(c) Determine the moles of H2SO4 required. [2]\n(d) Calculate the concentration of H2SO4 in (i) mol/dm^3 and (ii) g/dm^3. [4]\n(e) 4.8 g of magnesium reacts with excess dilute HCl. Calculate the volume of H2 gas produced at r.t.p. (molar gas volume = 24 dm^3). [4]",
      },
      {
        title: "Question 2: Electrolysis & Half-Equations",
        marks: 15,
        body: "Aqueous concentrated sodium chloride (brine) is electrolysed using inert graphite electrodes.\n(a) List all four ions present in the electrolyte. [2]\n(b) Name the gas evolved at the anode and write its ionic half-equation. [3]\n(c) Name the gas evolved at the cathode and write its ionic half-equation. [3]\n(d) Explain why the remaining solution turns alkaline (pH > 12). [3]\n(e) Explain how copper is purified industrially using electrolysis (name anode, cathode, electrolyte, and half-equation at anode). [4]",
      },
      {
        title: "Question 3: Energetics & Haber Process Equilibrium",
        marks: 15,
        body: "N2(g) + 3H2(g) <=> 2NH3(g)   delta H = -92 kJ/mol\n(a) State Le Chatelier's Principle. [2]\n(b) Explain the effect on ammonia yield of: (i) increasing pressure, (ii) increasing temperature. [6]\n(c) Explain why industry uses a compromise temperature of 450 deg C and an iron catalyst. [4]\n(d) State whether bond breaking is endothermic or exothermic and explain using enthalpy profile. [3]",
      },
      {
        title: "Question 4: Organic Chemistry & Polymerisation",
        marks: 15,
        body: "Propene (C3H6) undergoes addition reactions and addition polymerisation.\n(a) Draw/describe the functional group in propene and explain the meaning of 'unsaturated'. [3]\n(b) Describe a chemical test distinguishing propane from propene with expected colour change. [3]\n(c) Write the balanced equation for hydration of ethene to form ethanol, stating catalyst, temperature, and pressure. [4]\n(d) Explain how nylon (a polyamide) forms by condensation polymerisation and why it differs from poly(ethene). [5]",
      },
    ],
  },
  {
    file: "igcse-chem-0620-p4-ms.pdf",
    code: "IGCSE-0620-P4-MS",
    kicker: "Cambridge IGCSE Format - Mark Scheme",
    title: "IGCSE Chemistry (0620) -- Paper 4 Mark Scheme",
    subtitle: "Complete Marking Points & Balanced Equations",
    meta: "Matches: igcse-chem-0620-p4-qp.pdf | Total Marks: 60",
    instructions: "Accept multiples of balanced equations. State symbols must be exact: (s), (l), (g), (aq).",
    sections: [
      {
        title: "Q1 & Q2 Marking Points",
        marks: 30,
        body: "Q1(a) 2NaOH(aq) + H2SO4(aq) -> Na2SO4(aq) + 2H2O(l) [B3]\nQ1(b) n(NaOH) = 0.160 x (25.0/1000) = 0.00400 mol [M1, A1]\nQ1(c) Ratio 2:1 -> n(H2SO4) = 0.00200 mol [M1, A1]\nQ1(d)(i) c = 0.00200 / 0.0200 = 0.100 mol/dm^3 [A2]; (ii) Mr(H2SO4) = 98 -> 0.100 x 98 = 9.8 g/dm^3 [A2]\nQ1(e) n(Mg) = 4.8 / 24 = 0.20 mol [M1]; n(H2) = 0.20 mol [B1]; V = 0.20 x 24 = 4.8 dm^3 [M1, A1]\nQ2(a) Na+, Cl-, H+, OH- [B2]\nQ2(b) Chlorine (Cl2); 2Cl- -> Cl2 + 2e- [B3]\nQ2(c) Hydrogen (H2); 2H+ + 2e- -> H2 [B3]\nQ2(d) H+ and Cl- discharged, leaving Na+ and OH- -> aqueous NaOH (alkaline) [B3]\nQ2(e) Impure copper anode (Cu -> Cu^2+ + 2e-), pure copper cathode, aqueous CuSO4 electrolyte [B4]",
      },
      {
        title: "Q3 & Q4 Marking Points",
        marks: 30,
        body: "Q3(a) When a system at equilibrium is disturbed, position shifts to counteract the change [B2]\nQ3(b)(i) Higher pressure shifts right (4 gas moles -> 2 gas moles), higher NH3 yield [B3]; (ii) Higher temperature shifts left (endothermic direction), lower NH3 yield [B3]\nQ3(c) 450 deg C gives acceptable rate without overly low yield; Fe catalyst lowers Ea and speeds both directions equally without changing yield [B4]\nQ3(d) Bond breaking is endothermic (energy absorbed); overall delta H = bonds broken - bonds formed [B3]\nQ4(a) C=C double bond; contains at least one double/triple carbon-carbon bond [B3]\nQ4(b) Aqueous bromine water: propene decolourises orange-brown -> colourless; propane no change [B3]\nQ4(c) C2H4 + H2O -> C2H5OH; phosphoric acid (H3PO4) catalyst, 300 deg C, 60-70 atm [B4]\nQ4(d) Condensation joins diamine + dicarboxylic acid monomers with amide linkage (-CONH-) eliminating H2O; addition polymerisation produces only one product from unsaturated monomers [B5]",
      },
    ],
  },
  {
    file: "alevel-physics-9702-p2-qp.pdf",
    code: "ALEVEL-9702-P2-QP",
    kicker: "Cambridge AS & A-Level Format - Paper 2",
    title: "AS & A-Level Physics (9702) -- Structured Theory",
    subtitle: "Full Exam-Format Practice Paper | Time Allowed: 1 hour 15 minutes",
    meta: "Syllabus: 9702 | Paper 2 | Total Marks: 60 | g = 9.81 m/s^2",
    instructions: "Show clear algebraic manipulation and units throughout. Maintain 3 significant figures for final answers.",
    sections: [
      {
        title: "Question 1: Projectile Motion & Work-Energy",
        marks: 15,
        body: "A stone is projected from horizontal ground at speed u = 24.0 m/s at angle 38.0 deg above the horizontal. Air resistance is negligible.\n(a) Calculate the initial horizontal (u_x) and vertical (u_y) velocity components. [3]\n(b) Calculate the maximum height reached above the ground. [4]\n(c) Calculate the total time of flight and horizontal range. [4]\n(d) Using conservation of energy, determine the speed of the stone when it is 5.0 m above the ground. [4]",
      },
      {
        title: "Question 2: Young Modulus & Elastic Potential Energy",
        marks: 15,
        body: "A steel wire of length 2.40 m and diameter 0.64 mm supports a hanging load of 45.0 N. Young modulus of steel E = 2.00 x 10^11 Pa.\n(a) Define stress, strain, and the Young modulus. [3]\n(b) Calculate the cross-sectional area of the wire in m^2. [3]\n(c) Calculate the extension produced (assuming Hooke's law is obeyed). [4]\n(d) Calculate the elastic potential energy stored in the wire. [3]\n(e) Distinguish between elastic deformation and plastic deformation. [2]",
      },
      {
        title: "Question 3: Superposition & Double-Slit Interference",
        marks: 15,
        body: "Coherent red laser light of wavelength 632 nm illuminates a double slit separated by a = 0.42 mm. An interference pattern forms on a screen D = 1.80 m away.\n(a) Explain what is meant by coherent waves and state the condition for a bright fringe (constructive interference). [4]\n(b) Calculate the fringe separation x on the screen. [4]\n(c) State and explain what happens to the fringe pattern if (i) slit separation is halved, (ii) red light is replaced with blue light (460 nm). [4]\n(d) Calculate the angle to the 2nd-order principal maximum if a diffraction grating of 500 lines/mm replaces the double slit. [3]",
      },
      {
        title: "Question 4: Kirchhoff's Laws & Internal Resistance",
        marks: 15,
        body: "A battery of e.m.f. E = 9.00 V and internal resistance r = 1.50 ohm is connected to an external load resistor R.\n(a) Define e.m.f. and potential difference in terms of energy transfer per unit charge. [3]\n(b) When R = 4.50 ohm, calculate the circuit current, terminal p.d., and power dissipated inside the battery. [6]\n(c) Show that maximum power is delivered to the external load when R = r = 1.50 ohm, and calculate that maximum power. [6]",
      },
    ],
  },
  {
    file: "alevel-physics-9702-p2-ms.pdf",
    code: "ALEVEL-9702-P2-MS",
    kicker: "Cambridge AS & A-Level Format - Mark Scheme",
    title: "AS & A-Level Physics (9702) -- Paper 2 Mark Scheme",
    subtitle: "Complete Derivations & Marking Scheme",
    meta: "Matches: alevel-physics-9702-p2-qp.pdf | Total Marks: 60",
    instructions: "Use g = 9.81 m/s^2. Accept reasonable rounding consistency.",
    sections: [
      {
        title: "Q1 & Q2 Marking Points",
        marks: 30,
        body: "Q1(a) u_x = 24 cos(38) = 18.9 m/s; u_y = 24 sin(38) = 14.8 m/s [M1, A2]\nQ1(b) H = u_y^2 / (2g) = 14.78^2 / (2 x 9.81) [M2] = 11.1 m [A2]\nQ1(c) t = 2 u_y / g = 3.01 s [M1, A1]; Range = u_x t = 18.91 x 3.01 = 57.0 m [M1, A1]\nQ1(d) v^2 = u^2 - 2gh = 24^2 - 2(9.81)(5.0) = 576 - 98.1 = 477.9 -> v = 21.9 m/s [M2, A2]\nQ2(a) stress = F/A; strain = x/L; E = stress / strain [B3]\nQ2(b) r = 0.32e-3 m; A = pi r^2 = pi(3.2e-4)^2 = 3.22 x 10^-7 m^2 [M1, A2]\nQ2(c) x = FL / (AE) = (45 x 2.40) / (3.217e-7 x 2.00e11) [M2] = 1.68 x 10^-3 m (1.68 mm) [A2]\nQ2(d) E_p = 1/2 F x = 0.5 x 45 x 1.679e-3 = 0.0378 J (37.8 mJ) [M1, A2]\nQ2(e) Elastic returns to original length when load removed; plastic leaves permanent extension [B2]",
      },
      {
        title: "Q3 & Q4 Marking Points",
        marks: 30,
        body: "Q3(a) Coherent = constant phase difference (same frequency) [B2]; constructive path diff = n lambda (phase diff = 2n pi) [B2]\nQ3(b) x = lambda D / a = (632e-9 x 1.80) / (0.42e-3) [M2] = 2.71 x 10^-3 m (2.71 mm) [A2]\nQ3(c)(i) Halving a doubles fringe separation x [B2]; (ii) Blue has shorter wavelength so x decreases [B2]\nQ3(d) d = 1e-3 / 500 = 2.0e-6 m; sin(theta) = 2(632e-9) / 2.0e-6 = 0.632 -> theta = 39.2 deg [M1, A2]\nQ4(a) e.m.f.: non-electrical to electrical energy per unit charge; p.d.: electrical to non-electrical per unit charge [B3]\nQ4(b) I = E / (R + r) = 9.00 / 6.00 = 1.50 A [M1, A1]; V_term = 9.00 - 1.50(1.50) = 6.75 V [M1, A1]; P_int = I^2 r = 2.25 x 1.50 = 3.38 W [M1, A1]\nQ4(c) P_load = E^2 R / (R + r)^2; differentiate dP/dR = 0 -> (R + r)^2 - 2R(R + r) = 0 -> R = r [M3, A1]; P_max = E^2 / (4r) = 81 / 6 = 13.5 W [M1, A1]",
      },
    ],
  },
  {
    file: "alevel-math-9709-p1-qp.pdf",
    code: "ALEVEL-9709-P1-QP",
    kicker: "Cambridge AS & A-Level Format - Pure Math 1",
    title: "AS & A-Level Mathematics (9709) -- Pure Math 1",
    subtitle: "Full Exam-Format Practice Paper | Time Allowed: 1 hour 50 minutes",
    meta: "Syllabus: 9709 | Paper 1 | Total Marks: 60 | Exact Answers Required",
    instructions: "Show full calculus, algebraic, and trigonometric working. Leave answers in exact form (surds, fractions, pi) unless specified.",
    sections: [
      {
        title: "Question 1: Quadratics, Discriminant & Functions",
        marks: 15,
        body: "(a) Express f(x) = 2x^2 - 12x + 11 in the form a(x + b)^2 + c and state the minimum value of f(x). [4]\n(b) Find the set of values of k for which the line y = kx - 5 intersects the curve y = x^2 - 4x + 4 at two distinct points. [5]\n(c) Given g(x) = 3x - 2 and h(x) = x^2 + 1, find gh(x) and solve g^-1(x) = h(1). [6]",
      },
      {
        title: "Question 2: Circular Measure & Trigonometry",
        marks: 15,
        body: "A sector OAB of a circle has radius r = 8 cm and angle theta = 1.2 radians.\n(a) Calculate the exact perimeter and area of sector OAB. [4]\n(b) Calculate the area of the minor segment bounded by chord AB and arc AB. [4]\n(c) Prove the identity: (1 - cos^2(x)) / (sin(x)cos(x)) = tan(x). [3]\n(d) Solve 2sin^2(theta) + cos(theta) = 2 for 0 <= theta <= 2 pi. [4]",
      },
      {
        title: "Question 3: Differentiation & Rates of Change",
        marks: 15,
        body: "(a) Differentiate y = (3x - 1)^4 with respect to x using the chain rule. [3]\n(b) Find the equation of the normal to y = 2x^(1/2) + 4/x at the point where x = 4. [6]\n(c) The radius of a spherical balloon increases at 0.2 cm/s. Find the rate of increase of its volume when r = 5 cm (exact multiple of pi). [6]",
      },
      {
        title: "Question 4: Integration, Area & Volume of Revolution",
        marks: 15,
        body: "A region R is bounded by the curve y = sqrt(4x + 1), the x-axis, and the lines x = 0 and x = 2.\n(a) Evaluate the exact area of region R using definite integration. [7]\n(b) Find the exact volume of the solid formed when region R is rotated 360 deg (2 pi rad) about the x-axis. [8]",
      },
    ],
  },
  {
    file: "alevel-math-9709-p1-ms.pdf",
    code: "ALEVEL-9709-P1-MS",
    kicker: "Cambridge AS & A-Level Format - Mark Scheme",
    title: "AS & A-Level Mathematics (9709) -- Pure Math 1 MS",
    subtitle: "Complete Worked Solutions",
    meta: "Matches: alevel-math-9709-p1-qp.pdf | Total Marks: 60",
    instructions: "Exact form required for full accuracy marks [A1].",
    sections: [
      {
        title: "Q1 & Q2 Worked Solutions",
        marks: 30,
        body: "Q1(a) 2(x - 3)^2 - 7; minimum value = -7 at x = 3 [M2, A2]\nQ1(b) x^2 - (4 + k)x + 9 = 0; discriminant (4 + k)^2 - 36 > 0 -> (4 + k)^2 > 36 -> k < -10 or k > 2 [M3, A2]\nQ1(c) gh(x) = 3(x^2 + 1) - 2 = 3x^2 + 1 [B2]; g^-1(x) = (x + 2)/3; h(1) = 2 -> (x + 2)/3 = 2 -> x = 4 [M2, A2]\nQ2(a) arc = r theta = 9.6 cm -> P = 16 + 9.6 = 25.6 cm [A2]; Area = 0.5 r^2 theta = 38.4 cm^2 [A2]\nQ2(b) Area_tri = 0.5(64)sin(1.2) = 29.83 cm^2; Segment = 38.4 - 29.83 = 8.57 cm^2 [M2, A2]\nQ2(c) LHS = sin^2(x) / (sin(x)cos(x)) = sin(x)/cos(x) = tan(x) [B3]\nQ2(d) 2(1 - cos^2) + cos = 2 -> cos(1 - 2cos) = 0 -> cos = 0 or 1/2 -> theta = pi/2, 3pi/2, pi/3, 5pi/3 [M2, A2]",
      },
      {
        title: "Q3 & Q4 Worked Solutions",
        marks: 30,
        body: "Q3(a) dy/dx = 12(3x - 1)^3 [M1, A2]\nQ3(b) At x = 4: y = 4 + 1 = 5; dy/dx = x^(-1/2) - 4x^(-2) = 1/2 - 1/4 = 1/4; m_normal = -4 -> y - 5 = -4(x - 4) -> y = -4x + 21 [M3, A3]\nQ3(c) V = (4/3)pi r^3 -> dV/dr = 4 pi r^2; dV/dt = dV/dr x dr/dt = 4 pi (25)(0.2) = 20 pi cm^3/s [M3, A3]\nQ4(a) Int (4x + 1)^(1/2) dx = (1/6)(4x + 1)^(3/2) [M3]; limits 0 to 2: (1/6)(27 - 1) = 26/6 = 13/3 [M2, A2]\nQ4(b) V = pi Int_0^2 (4x + 1) dx = pi [2x^2 + x]_0^2 = pi (8 + 2) = 10 pi [M4, A4]",
      },
    ],
  },
  {
    file: "icse-physics-10-qp.pdf",
    code: "ICSE-PHY-10-QP",
    kicker: "ICSE Class 10 Board Format - Physics",
    title: "ICSE Class 10 Physics -- Full Board-Format Paper",
    subtitle: "Section A (Compulsory) & Section B (Structured Numericals)",
    meta: "ICSE Format | Total Marks: 80 | Time: 2 hours | g = 10 m/s^2",
    instructions: "Attempt all questions in Section A and all questions in Section B. Express SI units clearly.",
    sections: [
      {
        title: "Section A: Moments, Work-Energy & Refraction",
        marks: 25,
        body: "1. Define moment of force (torque) and state its SI unit. A uniform metre rule balanced at the 50 cm mark holds 40 gf at 20 cm. Where must a 60 gf weight be hung to balance it? [6]\n2. State the work-energy theorem. A body of mass 4 kg moves at 10 m/s; calculate the retarding force required to stop it in 8 m. [6]\n3. Define critical angle and explain two conditions necessary for total internal reflection. [6]\n4. State Ohm's Law and draw the V-I graph for an ohmic vs non-ohmic conductor (filament lamp). [7]",
      },
      {
        title: "Section B: Calorimetry, Lenses & Current Electricity",
        marks: 30,
        body: "5. Calorimetry: 200 g of water at 60 deg C is mixed with 100 g of ice at 0 deg C in a calorimeter of negligible heat capacity. Determine the final temperature and state whether all ice melts (c_water = 4.2 J/g deg C, L_ice = 336 J/g). [10]\n6. Convex Lens: An object 3 cm tall sits 15 cm in front of a convex lens of focal length 10 cm. Calculate the image distance, magnification, and height/nature of the image. [10]\n7. Electricity: Three resistors (3 ohm, 6 ohm, 2 ohm) are connected such that 3 ohm and 6 ohm are in parallel, in series with 2 ohm across a 12 V cell of internal resistance 0.5 ohm. Find total current and terminal voltage. [10]",
      },
      {
        title: "Section C: Sound, Electromagnetism & Radioactivity",
        marks: 25,
        body: "8. A person standing between two parallel cliffs fires a gun and hears two echoes after 1.5 s and 2.5 s. If speed of sound = 340 m/s, calculate the distance between the two cliffs. [8]\n9. State Fleming's Left-Hand Rule and explain two factors that increase the force on a current-carrying conductor in a magnetic field. [8]\n10. State three differences between alpha, beta, and gamma radiations and write one nuclear fusion/fission balanced equation. [9]",
      },
    ],
  },
  {
    file: "icse-physics-10-ms.pdf",
    code: "ICSE-PHY-10-MS",
    kicker: "ICSE Class 10 Board Format - Marking Scheme",
    title: "ICSE Class 10 Physics -- Solutions & Marking Key",
    subtitle: "Complete Step-by-Step Numerical Derivations",
    meta: "Matches: icse-physics-10-qp.pdf | Total Marks: 80",
    instructions: "Full step marks awarded for formula + substitution + SI unit.",
    sections: [
      {
        title: "Section A & B Solutions",
        marks: 55,
        body: "1. Torque = F x d (N m). Clockwise = Anticlockwise: 40 x (50 - 20) = 60 x x -> 1200 = 60x -> x = 20 cm right of fulcrum -> at 70 cm mark. [6]\n2. KE = 0.5 x 4 x 100 = 200 J; F = W/s = 200 / 8 = 25 N. [6]\n3. Light travels denser -> rarer; angle of incidence > critical angle. [6]\n5. Max heat released by water cooling to 0 deg C: 200 x 4.2 x 60 = 50,400 J; Heat required to melt ALL ice: 100 x 336 = 33,600 J. Remaining heat = 16,800 J heats 300 g water: T = 16800 / (300 x 4.2) = 13.3 deg C. All ice melts! [10]\n6. 1/v - 1/u = 1/f -> 1/v = 1/10 + 1/(-15) = 1/30 -> v = +30 cm; m = v/u = -2; inverted, real, magnified 6 cm tall. [10]\n7. R_p = (3x6)/9 = 2 ohm; R_ext = 2 + 2 = 4 ohm; R_tot = 4.5 ohm; I = 12/4.5 = 2.67 A; V_term = 12 - 2.67(0.5) = 10.67 V. [10]",
      },
      {
        title: "Section C Solutions",
        marks: 25,
        body: "8. d1 = (340 x 1.5)/2 = 255 m; d2 = (340 x 2.5)/2 = 425 m; Total distance = 255 + 425 = 680 m. [8]\n9. Thumb = Force, Forefinger = Field, Centre = Current. Increase current or magnetic field strength or length of wire inside field. [8]\n10. Compare charge, mass, ionising power, penetrating power, deflection in E/B fields. [9]",
      },
    ],
  },
  {
    file: "ssc-physics-ev-cq.pdf",
    code: "SSC-PHY-EV-CQ",
    kicker: "Bangladesh SSC English Version - Creative Questions (CQ)",
    title: "SSC Physics (English Version) -- Full CQ & Solutions",
    subtitle: "Board-Standard (a) Knowledge | (b) Comprehension | (c) Application | (d) Higher Order",
    meta: "NCTB SSC Syllabus Aligned | English Version | Physics (136)",
    instructions: "Each Creative Question carries 10 marks: (a) 1, (b) 2, (c) 3, (d) 4. Always show stem extraction, equation, SI unit, and mathematical comparison in (d).",
    sections: [
      {
        title: "CQ 1: Motion & Equations of Kinematics (Ch. 2)",
        marks: 10,
        body: "STEM: A car of mass 1200 kg starts from rest with uniform acceleration 2 m/s^2 for 10 s, then travels at constant velocity for 20 s, and finally brakes uniformly to stop in 5 s.\n(a) What is deceleration? [1]\n(b) Why is the velocity-time graph of a freely falling body in vacuum a straight line through the origin? [2]\n(c) Calculate the total distance travelled by the car during the entire journey. [3]\n(d) Compare the magnitude of the accelerating force and the braking force mathematically. [4]",
      },
      {
        title: "CQ 2: Work, Power & Energy (Ch. 4)",
        marks: 10,
        body: "STEM: A water pump lifts 1500 kg of water from a 20 m deep well to a roof tank in 50 s. The pump's motor is rated at 8 kW. (g = 9.8 m/s^2).\n(a) Define 1 Joule of work. [1]\n(b) Explain why the efficiency of any real electric motor can never reach 100%. [2]\n(c) Calculate the useful output power and percentage efficiency of the pump. [3]\n(d) If the efficiency drops by 10% due to friction, how much extra time will the pump take to lift the same mass of water? [4]",
      },
      {
        title: "CQ 3: Current Electricity (Ch. 11)",
        marks: 10,
        body: "STEM: A house uses four 20 W LED bulbs (6 hours/day), two 80 W fans (10 hours/day), and one 1500 W iron (30 minutes/day). Electricity costs 6.50 BDT per kWh (unit).\n(a) State Ohm's Law. [1]\n(b) Why are household appliances connected in parallel rather than series? [2]\n(c) Calculate the equivalent resistance of three 12 ohm resistors connected in parallel across a 220 V supply and find total current. [3]\n(d) Calculate the total electricity bill for a 30-day month. [4]",
      },
      {
        title: "Complete Worked Solutions (CQ 1, 2 & 3)",
        marks: 30,
        body: "CQ 1(c): s1 = 0.5(2)(100) = 100 m; v = 2(10) = 20 m/s; s2 = 20(20) = 400 m; s3 = 0.5(20)(5) = 50 m -> Total = 550 m.\nCQ 1(d): F_acc = 1200 x 2 = 2400 N; braking a = -20/5 = -4 m/s^2 -> F_brake = 1200 x 4 = 4800 N (double the accelerating force!).\nCQ 2(c): W = mgh = 1500 x 9.8 x 20 = 294,000 J; P_out = 294000 / 50 = 5880 W (5.88 kW); Efficiency = (5.88 / 8.00) x 100% = 73.5%.\nCQ 2(d): New eff = 63.5% -> P_new = 5.08 kW -> t_new = 294000 / 5080 = 57.87 s -> Extra time = 7.87 s.\nCQ 3(c): R_p = 12/3 = 4 ohm; I = 220 / 4 = 55 A.\nCQ 3(d): Daily kWh = (4x20x6 + 2x80x10 + 1500x0.5)/1000 = (480 + 1600 + 750)/1000 = 2.83 kWh. Monthly = 2.83 x 30 = 84.9 kWh. Bill = 84.9 x 6.50 = 551.85 BDT.",
      },
    ],
  },
  {
    file: "hsc-physics-ev-cq.pdf",
    code: "HSC-PHY-EV-CQ",
    kicker: "Bangladesh HSC English Version - 1st Paper CQ",
    title: "HSC Physics 1st Paper (EV) -- Advanced CQ & Solutions",
    subtitle: "Vectors, Newtonian Mechanics, Gravitation & SHM",
    meta: "NCTB HSC Syllabus Aligned | English Version | Physics 1st Paper (174)",
    instructions: "All four parts (a/b/c/d) carry 10 marks per CQ. State vector unit directions and check all conversions.",
    sections: [
      {
        title: "CQ 1: Vector Calculus & River Crossing (Ch. 2)",
        marks: 10,
        body: "STEM: A river 600 m wide flows at u = 3 m/s. A swimmer can swim at v = 5 m/s in still water. Two vectors are A = 2i + 3j - k and B = i - 2j + 4k.\n(a) What is a unit vector? [1]\n(b) Why can the dot product of two non-zero vectors be zero? [2]\n(c) Calculate the angle between vectors A and B. [3]\n(d) Compare the time taken to cross the river along the shortest path versus the shortest time. [4]",
      },
      {
        title: "CQ 2: Banking of Roads & Rotational Mechanics (Ch. 4)",
        marks: 10,
        body: "STEM: A circular road curve of radius 80 m and width 6 m is designed for safe speed 20 m/s without relying on friction (g = 9.8 m/s^2).\n(a) Define moment of inertia. [1]\n(b) Explain why the outer edge of a curved railway track is raised. [2]\n(c) Calculate the required banking angle theta and height difference h between outer and inner edges. [3]\n(d) Analyse whether a car travelling at 26 m/s can safely take the bend if road friction is zero. [4]",
      },
      {
        title: "Complete Worked Solutions (CQ 1 & CQ 2)",
        marks: 20,
        body: "CQ 1(c): A.B = 2(1) + 3(-2) + (-1)(4) = 2 - 6 - 4 = -8. |A| = sqrt(4+9+1) = sqrt(14) = 3.742; |B| = sqrt(1+4+16) = sqrt(21) = 4.583. cos(theta) = -8 / 17.15 = -0.4665 -> theta = 117.8 deg.\nCQ 1(d): Shortest time (perp to bank): t_min = 600 / 5 = 120 s. Shortest path (drift = 0): net perp speed = sqrt(5^2 - 3^2) = 4 m/s -> t_path = 600 / 4 = 150 s (30 s longer!).\nCQ 2(c): tan(theta) = v^2 / (rg) = 400 / (80 x 9.8) = 0.5102 -> theta = 27.0 deg; h = width x sin(theta) = 6 x sin(27.0) = 2.72 m.\nCQ 2(d): Max safe speed without friction = 20 m/s < 26 m/s; required centripetal force exceeds horizontal normal component -> car skids outward unless static friction provides the extra force!",
      },
    ],
  },
  {
    file: "edexcel-igcse-4ph1-1p-qp.pdf",
    code: "EDEXCEL-4PH1-1P-QP",
    kicker: "Pearson Edexcel Format - International GCSE (9-1)",
    title: "Edexcel IGCSE Physics (4PH1) -- Paper 1P",
    subtitle: "Full Exam-Format Practice Paper | Time Allowed: 2 hours",
    meta: "Spec: 4PH1 | Paper 1P (Untiered Higher) | Total Marks: 110 | g = 10 N/kg | Calculator Permitted",
    instructions: "Answer ALL questions. State equations before substituting values, keep intermediate digits unrounded, and give final numerical answers to 2 or 3 s.f. with SI units.",
    sections: [
      {
        title: "Question 1: Forces, Stopping Distance & Momentum",
        marks: 18,
        body: "A 1400 kg electric car travels along a straight motorway at 25 m/s.\n(a) State the difference between vector and scalar quantities, giving one example of each. [2]\n(b) The driver's reaction time is 0.65 s before applying the brakes. Calculate the thinking distance. [2]\n(c) The brakes apply a constant resultant braking force of 7000 N until the car stops.\n    (i) Calculate the deceleration of the car. [3]\n    (ii) Calculate the braking distance using v^2 = u^2 + 2as. [3]\n    (iii) Determine the total stopping distance. [1]\n(d) Explain, in terms of impulse and change in momentum, why modern cars include front crumple zones. [4]\n(e) Explain two road or vehicle factors that increase braking distance WITHOUT changing thinking distance. [3]",
        trap: "Thinking distance depends only on speed and reaction time; never include wet roads or worn tyres under thinking distance.",
      },
      {
        title: "Question 2: Mains Electricity, Resistors & Charge",
        marks: 16,
        body: "A student connects a 12 V d.c. battery to a 10 ohm resistor in series with a parallel combination of a 15 ohm resistor and a 30 ohm resistor.\n(a) Show that the combined resistance of the parallel pair is 10 ohm. [3]\n(b) Calculate the total current drawn from the 12 V supply. [3]\n(c) Calculate the potential difference across the 15 ohm resistor. [2]\n(d) Calculate the total charge passing through the battery in 4.0 minutes. [3]\n(e) Explain why household lighting circuits are wired in parallel with live-wire fuses and earth wires. [5]",
      },
      {
        title: "Question 3: Waves, Refraction & Radioactivity",
        marks: 16,
        body: "(a) Water waves of frequency 2.5 Hz have a wavelength of 0.40 m. Calculate their wave speed. [2]\n(b) Light travels from air into a glass prism (n = 1.52). Calculate the critical angle of this glass. [3]\n(c) Explain what happens when light inside the glass strikes the boundary at an angle of incidence of 48 deg. [3]\n(d) Carbon-14 decays by beta-minus emission with a half-life of 5730 years.\n    (i) Write the balanced nuclear equation for C-14 (Z=6) decaying to Nitrogen (Z=7). [3]\n    (ii) A fossil sample has 12.5% of the C-14 activity of living wood. Determine the age of the fossil. [3]\n    (iii) Explain why background radiation must be subtracted before calculating half-life. [2]",
      },
      {
        title: "Question 4: Astrophysics & Orbital Speed",
        marks: 10,
        body: "(a) State the formula linking orbital speed v, orbital radius r, and orbital period T. [1]\n(b) A communications satellite orbits at height 35,800 km above Earth's surface (Earth radius = 6,400 km) with period 24 hours. Calculate its orbital speed in m/s. [4]\n(c) Explain why the redshift of distant galaxies provides evidence for the Big Bang theory. [5]",
      },
    ],
  },
  {
    file: "edexcel-igcse-4ph1-1p-ms.pdf",
    code: "EDEXCEL-4PH1-1P-MS",
    kicker: "Pearson Edexcel Format - Mark Scheme",
    title: "Edexcel IGCSE Physics (4PH1) -- Paper 1P Mark Scheme",
    subtitle: "Worked Marking Points [M1] Method | [A1] Accuracy | [B1] Independent",
    meta: "Matches: edexcel-igcse-4ph1-1p-qp.pdf | Spec: 4PH1 | g = 10 N/kg",
    instructions: "Use this marking key alongside Paper 1P in Split View to audit every equation, conversion, and exact syllabus keyword.",
    sections: [
      {
        title: "Q1 Marking Points: Forces & Stopping Distance",
        marks: 18,
        body: "(a) Vector has magnitude + direction (e.g., velocity/force) [B1]; scalar has magnitude only (e.g., speed/mass) [B1].\n(b) d_think = v x t = 25 x 0.65 = 16.25 m (16.3 m) [M1][A1].\n(c)(i) a = F / m = 7000 / 1400 = 5.0 m/s^2 deceleration (a = -5.0 m/s^2) [M1][A1][A1].\n(c)(ii) 0 = 25^2 + 2(-5.0)s -> 10s = 625 -> s = 62.5 m [M1][M1][A1].\n(c)(iii) Total stopping = 16.25 + 62.5 = 78.75 m (78.8 m) [A1].\n(d) Same change in momentum delta p [B1]; crumple zone increases impact time delta t [B1]; from F = delta p / delta t [M1]; average force on occupants decreases [A1].\n(e) Wet/icy road reduces friction [B1]; worn tyres/brakes reduce braking force [B1]; heavier car mass reduces deceleration [B1].",
      },
      {
        title: "Q2 Marking Points: Electricity & Charge",
        marks: 16,
        body: "(a) 1/R_p = 1/15 + 1/30 = 2/30 + 1/30 = 3/30 = 1/10 -> R_p = 10 ohm [M1][M1][A1].\n(b) R_total = 10 + 10 = 20 ohm [M1]; I = V / R = 12 / 20 = 0.60 A [M1][A1].\n(c) V_parallel = I x R_p = 0.60 x 10 = 6.0 V [M1][A1].\n(d) t = 4.0 x 60 = 240 s [B1]; Q = I x t = 0.60 x 240 = 144 C [M1][A1].\n(e) Parallel: full 230 V across each lamp + independent switching + one blown bulb doesn't break circuit [B2]; fuse melts if current exceeds rating [B2]; earth wire provides low-resistance path if metal casing becomes live [B1].",
      },
      {
        title: "Q3 & Q4 Marking Points: Waves, Nuclear & Space",
        marks: 26,
        body: "Q3(a) v = f x lambda = 2.5 x 0.40 = 1.0 m/s [M1][A1].\nQ3(b) sin(c) = 1 / 1.52 = 0.6579 -> c = 41.1 deg [M1][M1][A1].\nQ3(c) 48 deg > 41.1 deg [B1] and travelling denser -> air [B1] -> Total Internal Reflection [B1].\nQ3(d)(i) 14/6 C -> 14/7 N + 0/-1 e [B3].\nQ3(d)(ii) 100% -> 50% -> 25% -> 12.5% = 3 half-lives [M1]; Age = 3 x 5730 = 17,190 years [M1][A1].\nQ3(d)(iii) Background counts add to measured count rate; subtracting gives true source activity [B2].\nQ4(a) v = 2 pi r / T [B1].\nQ4(b) r = (35800 + 6400) km = 4.22 x 10^7 m [M1]; T = 24 x 3600 = 86,400 s [M1]; v = 2 pi (4.22e7) / 86400 = 3070 m/s (3.07 km/s) [M1][A1].\nQ4(c) Light wavelengths stretched toward red end [B1]; galaxies moving away [B1]; farther galaxies have greater redshift (faster recession) [B1]; space itself is expanding from a hot dense beginning [B2].",
      },
    ],
  },
  {
    file: "edexcel-igcse-4ma1-2h-qp.pdf",
    code: "EDEXCEL-4MA1-2H-QP",
    kicker: "Pearson Edexcel Format - International GCSE (9-1)",
    title: "Edexcel IGCSE Mathematics A (4MA1) -- Paper 2H",
    subtitle: "Higher Tier Extended Practice Paper | Time Allowed: 2 hours",
    meta: "Spec: 4MA1 | Higher Tier (Paper 2H) | Total Marks: 100 | Calculator Permitted",
    instructions: "Show clear algebraic stages for every question. Answers without sufficient working may not gain full method marks.",
    sections: [
      {
        title: "Question 1: Algebraic Fractions, Surds & Quadratics",
        marks: 20,
        body: "(a) Simplify fully:  (2x^2 - 5x - 3) / (4x^2 - 1). [4]\n(b) Show that (3 + sqrt(5)) / (2 - sqrt(5)) can be written in the form a + b*sqrt(5), stating integers a and b. [4]\n(c) Solve the simultaneous equations:  y = 2x + 1   and   x^2 + y^2 = 25. [6]\n(d) Complete the square for f(x) = 2x^2 - 12x + 11 and state the exact coordinates of the turning point. [6]",
      },
      {
        title: "Question 2: Differentiation, Kinematics & Turning Points",
        marks: 18,
        body: "A particle moves along a straight line such that displacement s metres at time t seconds (t >= 0) is:\n  s = t^3 - 9t^2 + 24t + 5.\n(a) Find an expression for velocity v = ds/dt and acceleration a = dv/dt. [4]\n(b) Find the values of t when the particle is instantaneously at rest. [4]\n(c) Calculate the total distance travelled between t = 0 and t = 4. [6]\n(d) Determine the acceleration when velocity is at a minimum. [4]",
        trap: "Total DISTANCE is NOT s(4) - s(0) when the particle reverses direction at t = 2 and t = 4! Split the journey at turning points.",
      },
      {
        title: "Question 3: Circle Theorems, Sine/Cosine Rule & Histograms",
        marks: 20,
        body: "(a) In triangle ABC, AB = 9.4 cm, BC = 12.6 cm, and angle ABC = 58 deg. Calculate AC and the area of triangle ABC. [6]\n(b) Find angle BAC using the Sine Rule (1 d.p.). [4]\n(c) Prove that opposite angles in a cyclic quadrilateral sum to 180 deg using angle-at-centre theorem. [4]\n(d) A sector of radius 10 cm has arc length 14 cm. Find the exact sector angle (in degrees, 1 d.p.) and shaded segment area. [6]",
      },
      {
        title: "Question 4: Conditional Probability & Vectors",
        marks: 12,
        body: "(a) A bag holds 5 red and 3 blue discs. Two discs are taken WITHOUT replacement. Calculate the probability that both discs are different colours. [5]\n(b) OAB is a triangle with OA = a and OB = b. M is the midpoint of AB and P lies on OM such that OP : PM = 3 : 1. Express OP in terms of a and b. Show that a straight line from A through P meets OB at a point Q such that OQ = (3/5)b. [7]",
      },
    ],
  },
  {
    file: "edexcel-igcse-4ma1-2h-ms.pdf",
    code: "EDEXCEL-4MA1-2H-MS",
    kicker: "Pearson Edexcel Format - Mark Scheme",
    title: "Edexcel IGCSE Mathematics A (4MA1) -- Paper 2H MS",
    subtitle: "Complete Worked Higher Tier Solutions",
    meta: "Matches: edexcel-igcse-4ma1-2h-qp.pdf | Spec: 4MA1",
    instructions: "Verify algebraic factorisation, exact surd signs, and split-interval distance calculations carefully.",
    sections: [
      {
        title: "Q1 Worked Solutions: Algebra & Surds",
        marks: 20,
        body: "(a) Numerator: (2x + 1)(x - 3) [M1]; Denominator: (2x + 1)(2x - 1) [M1]; Cancel (2x + 1) -> (x - 3)/(2x - 1) [A2].\n(b) Multiply top & bottom by (2 + sqrt(5)): (6 + 3sqrt(5) + 2sqrt(5) + 5) / (4 - 5) = (11 + 5sqrt(5)) / (-1) = -11 - 5sqrt(5) [M2][A2].\n(c) x^2 + (2x + 1)^2 = 25 -> 5x^2 + 4x - 24 = 0 -> (5x + 12)(x - 2) = 0 [M3] -> (2, 5) and (-2.4, -3.8) [A3].\n(d) 2(x^2 - 6x) + 11 = 2[(x - 3)^2 - 9] + 11 = 2(x - 3)^2 - 7 [M4] -> minimum turning point (3, -7) [A2].",
      },
      {
        title: "Q2 Worked Solutions: Kinematics Calculus",
        marks: 18,
        body: "(a) v = 3t^2 - 18t + 24 [A2]; a = 6t - 18 [A2].\n(b) 3(t^2 - 6t + 8) = 0 -> 3(t - 2)(t - 4) = 0 -> t = 2 s, 4 s [M2][A2].\n(c) s(0) = 5; s(2) = 8 - 36 + 48 + 5 = 25; s(4) = 64 - 144 + 96 + 5 = 21.\n    Forward: |25 - 5| = 20 m; Reverse: |21 - 25| = 4 m -> Total distance = 24 m [M4][A2].\n(d) Min velocity when dv/dt = a = 0 -> t = 3 s, so acceleration at minimum velocity is 0 m/s^2 [A4].",
      },
      {
        title: "Q3 & Q4 Worked Solutions",
        marks: 32,
        body: "Q3(a) AC^2 = 9.4^2 + 12.6^2 - 2(9.4)(12.6)cos(58) = 88.36 + 158.76 - 125.53 = 121.59 -> AC = 11.0 cm [M2][A1]; Area = 0.5(9.4)(12.6)sin(58) = 50.2 cm^2 [M2][A1].\nQ3(b) sin(BAC)/12.6 = sin(58)/11.03 -> BAC = 75.7 deg [M2][A2].\nQ3(c) Reflex + obtuse angles at centre = 360 deg; inscribed angles are half -> sum = 180 deg [B4].\nQ3(d) Arc = (theta/360)(2 pi)(10) = 14 -> theta = 80.2 deg [M2][A1]; Segment = sector - triangle = 70.0 - 0.5(100)sin(80.2) = 20.7 cm^2 [M2][A1].\nQ4(a) P(RB) + P(BR) = (5/8)(3/7) + (3/8)(5/7) = 30/56 = 15/28 [M3][A2].\nQ4(b) OM = 0.5(a + b); OP = (3/4)OM = (3/8)a + (3/8)b [M3]. AP = OP - a = (-5/8)a + (3/8)b. AQ = k*AP = (1 - 1)a + mu*b => 1 - (5/8)k = 0 -> k = 8/5 -> OQ = (8/5)(3/8)b = (3/5)b [M2][A2].",
      },
    ],
  },
  {
    file: "edexcel-igcse-4ch1-1c-qp.pdf",
    code: "EDEXCEL-4CH1-1C-QP",
    kicker: "Pearson Edexcel Format - International GCSE (9-1)",
    title: "Edexcel IGCSE Chemistry (4CH1) -- Paper 1C",
    subtitle: "Full Theory Practice Paper | Time Allowed: 2 hours",
    meta: "Spec: 4CH1 | Paper 1C | Total Marks: 110 | Ar: H=1, C=12, N=14, O=16, Na=23, S=32, Cl=35.5",
    instructions: "Write balanced symbol equations with state symbols where requested. Show full mole working to secure method marks.",
    sections: [
      {
        title: "Question 1: Bonding, Structure & Properties",
        marks: 16,
        body: "(a) Draw or describe the dot-and-cross outer-shell bonding in MgCl2 and explain why solid MgCl2 does not conduct electricity whereas molten MgCl2 does. [6]\n(b) Explain why diamond has a very high melting point and cannot conduct electricity, while graphite conducts electricity. [6]\n(c) Explain why simple molecular substances like CO2 have low boiling points despite strong covalent bonds inside molecules. [4]",
      },
      {
        title: "Question 2: Stoichiometry, Empirical Formula & Gas Volume",
        marks: 18,
        body: "(a) A compound contains 40.0% C, 6.7% H, and 53.3% O by mass. Find its empirical formula. Given Mr = 180, determine its molecular formula. [6]\n(b) 12.0 g of MgCO3 reacts completely with excess HCl. Calculate the volume of CO2 gas produced at r.t.p. (molar volume = 24 dm^3). [6]\n(c) Calculate the percentage yield if only 2.8 dm^3 of CO2 was collected. [3]\n(d) State two practical reasons why actual yield is below 100%. [3]",
      },
      {
        title: "Question 3: Energetics, Rates & Organic Chemistry",
        marks: 16,
        body: "(a) Explain, in terms of collision theory, why increasing temperature and adding a catalyst both increase the rate of a reaction. [6]\n(b) Using mean bond energies: C-H = 412, O=O = 498, C=O = 805, O-H = 464 kJ/mol. Calculate delta H for complete combustion of methane: CH4 + 2 O2 -> CO2 + 2 H2O. [6]\n(c) Give the displayed formula and chemical test to distinguish ethane from ethene. [4]",
      },
    ],
  },
  {
    file: "edexcel-igcse-4ch1-1c-ms.pdf",
    code: "EDEXCEL-4CH1-1C-MS",
    kicker: "Pearson Edexcel Format - Mark Scheme",
    title: "Edexcel IGCSE Chemistry (4CH1) -- Paper 1C MS",
    subtitle: "Complete Worked Marking Points & Equations",
    meta: "Matches: edexcel-igcse-4ch1-1c-qp.pdf | Spec: 4CH1",
    instructions: "Double-check bond-energy sign conventions (bonds broken - bonds formed) and state symbols.",
    sections: [
      {
        title: "Q1 & Q2 Marking Points",
        marks: 34,
        body: "Q1(a) Mg loses 2e- -> Mg2+; each Cl gains 1e- -> 2 Cl- [B3]; solid ions locked in giant lattice [B1]; molten ions are mobile and carry charge [B2].\nQ1(b) Diamond: giant covalent, 4 strong C-C bonds per C, no delocalised e- [B3]; Graphite: 3 bonds per C leaving 1 delocalised electron per atom free to move [B3].\nQ1(c) Weak intermolecular forces between CO2 molecules require little energy to overcome; covalent bonds do NOT break on boiling [B4].\nQ2(a) Moles: C = 40/12 = 3.33, H = 6.7/1 = 6.7, O = 53.3/16 = 3.33 -> Ratio 1:2:1 -> CH2O (Mr = 30) [M3]; 180/30 = 6 -> Molecular formula C6H12O6 [M2][A1].\nQ2(b) Mr(MgCO3) = 24+12+48 = 84; n = 12/84 = 0.1429 mol [M2]; ratio 1:1 -> V(CO2) = 0.1429 x 24 = 3.43 dm^3 [M2][A2].\nQ2(c) % Yield = (2.8 / 3.43) x 100% = 81.6% [M2][A1].\nQ2(d) Incomplete reaction, gas loss escaping before stoppering, side reactions [B3].",
      },
      {
        title: "Q3 Marking Points: Rates, Energetics & Organic",
        marks: 16,
        body: "(a) Higher temp: particles move faster -> more frequent collisions + much higher proportion have E >= Ea [B3]. Catalyst: provides alternative pathway with LOWER activation energy Ea [B3].\n(b) Bonds broken: 4(412) + 2(498) = 1648 + 996 = 2644 kJ [M2].\n    Bonds formed: 2(805) + 4(464) = 1610 + 1856 = 3466 kJ [M2].\n    delta H = 2644 - 3466 = -822 kJ/mol (exothermic) [M1][A1].\n(c) Add orange bromine water; ethene (C=C double bond) decolourises it to colourless; ethane stays orange [B4].",
      },
    ],
  },
  {
    file: "gcse-math-1ma1-2h-qp.pdf",
    code: "GCSE-1MA1-2H-QP",
    kicker: "GCSE (9-1) Higher Tier - Paper 2 Calculator",
    title: "GCSE Mathematics (1MA1) -- Higher Paper 2",
    subtitle: "Exam-Format Practice Question Paper | Time Allowed: 1 hour 30 minutes",
    meta: "Spec: 1MA1 (Higher) | Calculator Permitted | Total Marks: 80 | Grades 4-9",
    instructions: "Answer all questions. Show every algebraic rearrangement, geometric reason, and unrounded substitution. Give non-exact answers to 3 significant figures.",
    sections: [
      {
        title: "Question 1: Algebraic Fractions, Surds & Simultaneous Equations",
        marks: 20,
        body: "(a) Solve algebraically: 3/(x - 2) + 2/(x + 1) = 4. Give solutions correct to 2 d.p. [7]\n(b) Solve the simultaneous equations: x^2 + y^2 = 25 and y - 2x = 5. [7]\n(c) Express (6 + sqrt(2)) / (3 - sqrt(2)) in the form a + b*sqrt(2) where a and b are rational. [6]",
      },
      {
        title: "Question 2: Circle Theorems & 3D Trigonometry",
        marks: 24,
        body: "(a) A, B, C, D lie on a circle centre O. Angle AOC = 148 deg. Find obtuse angle ABC and reflex angle ADC, justifying each step with formal circle theorem wording. [8]\n(b) A cuboid ABCDEFGH has AB = 12 cm, BC = 9 cm, CG = 8 cm. Calculate the exact length of diagonal AG and the angle AG makes with base plane ABCD. [10]\n(c) Prove that the area of any triangle is (1/2)ab sin C. [6]",
      },
      {
        title: "Question 3: Histograms, Bounds & Inverse Functions",
        marks: 20,
        body: "(a) d = 14.6 (correct to 1 d.p.), t = 2.40 (correct to 3 s.f.). Find the upper and lower bounds of speed v = d/t and state v to an appropriate degree of accuracy. [8]\n(b) Given f(x) = (4x - 3)/(x + 2), find f^-1(x) and solve f^-1(x) = 3. [7]\n(c) Explain why a histogram requires Frequency Density = Frequency / Class Width. [5]",
      },
      {
        title: "Question 4: Vectors & Geometric Proof",
        marks: 16,
        body: "OAB is a triangle with OA = a and OB = b. M is the midpoint of AB. Point P divides OA in ratio 2:1. Prove using vector ratios whether P, M, and an extended point Q satisfy OQ = 2b - a are collinear. [16]",
      },
    ],
  },
  {
    file: "gcse-math-1ma1-2h-ms.pdf",
    code: "GCSE-1MA1-2H-MS",
    kicker: "GCSE (9-1) Higher Tier - Mark Scheme",
    title: "GCSE Mathematics (1MA1) -- Higher Paper 2 MS",
    subtitle: "Complete Worked Marking Points [M1] [A1] [B1]",
    meta: "Matches: gcse-math-1ma1-2h-qp.pdf | Total Marks: 80",
    instructions: "Follow-through accuracy applies only where intermediate expressions are clearly shown.",
    sections: [
      {
        title: "Q1 & Q2 Marking Points",
        marks: 44,
        body: "Q1(a) Multiply by (x-2)(x+1): 3(x+1)+2(x-2) = 4(x^2-x-2) -> 4x^2 - 9x - 7 = 0 [M3]. Quadratic formula -> x = (9 +/- sqrt(193))/8 = 2.86 or -0.61 [M2][A2].\nQ1(b) y = 2x+5 -> x^2 + (2x+5)^2 = 25 -> 5x^2 + 20x = 0 -> 5x(x+4) = 0 -> (-4,-3) and (0,5) [M4][A3].\nQ1(c) Multiply top & bottom by (3+sqrt(2)): (18 + 9*sqrt(2) + 2) / 7 = 20/7 + (9/7)sqrt(2) [M4][A2].\nQ2(a) Angle ABC = 148/2 = 74 deg (angle at centre = 2x circumference) [B4]. Angle ADC = 180 - 74 = 106 deg (opposite angles of cyclic quad) [B4].\nQ2(b) AC = sqrt(12^2+9^2) = 15 cm [M2]. AG = sqrt(15^2+8^2) = 17 cm exact [M3][A1]. tan theta = 8/15 -> theta = 28.1 deg [M2][A2].",
      },
      {
        title: "Q3 & Q4 Marking Points",
        marks: 36,
        body: "Q3(a) v_UB = 14.65 / 2.395 = 6.1169; v_LB = 14.55 / 2.405 = 6.0499 -> both round to 6.1 (2 s.f.) [M4][A4].\nQ3(b) x(y+2)=4y-3 -> y(x-4)=-2x-3 -> f^-1(x) = (2x+3)/(4-x) [M4]; f^-1(x)=3 -> x = 9/5 = 1.8 [M2][A1].\nQ4 OM = (a+b)/2, OP = (2/3)a -> PM = OM - OP = (1/2)b - (1/6)a = (1/6)(3b - a); PQ = 2b - (5/3)a -> compare scalar multiples to show collinearity test rigorously [M8][A8].",
      },
    ],
  },
  {
    file: "gcse-physics-8463-1h-qp.pdf",
    code: "GCSE-8463-1H-QP",
    kicker: "GCSE (9-1) Separate Physics - Higher Paper 1",
    title: "GCSE Physics (8463) -- Higher Paper 1",
    subtitle: "Energy, Electricity, Particle Model & Atomic Structure | 1 hr 45 min",
    meta: "Spec: 8463 Higher | Total Marks: 80 | g = 9.8 N/kg",
    instructions: "Show equation, substitution, and unit for every numerical mark. Convert kW to W, minutes to s, and cm to m.",
    sections: [
      {
        title: "Question 1: Energy Stores, SHC & Efficiency",
        marks: 20,
        body: "(a) A 1.8 kW kettle heats 1.5 kg of water from 20 deg C to 100 deg C (c = 4200 J/kg deg C). If efficiency is 84%, calculate the time required in seconds. [8]\n(b) Evaluate two ways to reduce thermal energy transfer from a house roof using conduction and convection principles. [6]\n(c) Derive the kinetic energy gained when a 600 kg lift accelerates upward from rest over 12 m under net force 1500 N. [6]",
      },
      {
        title: "Question 2: I-V Characteristics & National Grid",
        marks: 24,
        body: "(a) Explain the shape of the I-V graph for a filament lamp using lattice-ion collisions and resistance. [6]\n(b) A 230 V heater draws 8.5 A for 45 minutes. Calculate energy transferred in both J and kWh. [8]\n(c) Explain with P = VI and P_loss = I^2 R why step-up transformers raise grid voltage to 400 kV before long-distance transmission. [10]",
      },
      {
        title: "Question 3: Particle Model & Latent Heat",
        marks: 18,
        body: "(a) A gas of fixed mass is compressed isothermally from volume 0.040 m^3 at 150 kPa to 0.015 m^3. Calculate the new pressure using p1 V1 = p2 V2. [6]\n(b) Define specific latent heat of vaporisation and explain why temperature stays constant during boiling. [6]\n(c) Calculate energy needed to turn 0.25 kg of ice at 0 deg C into water at 0 deg C (L_f = 3.34 x 10^5 J/kg). [6]",
      },
      {
        title: "Question 4: Nuclear Decay & Half-Life",
        marks: 18,
        body: "(a) Write balanced nuclear equations for alpha decay of Radium-226 (Z=88) and beta-minus decay of Carbon-14 (Z=6). [6]\n(b) A radioactive sample falls from 640 Bq to 40 Bq in 120 minutes. Determine the half-life and count rate after 180 minutes. [6]\n(c) Distinguish contamination from irradiation in medical safety. [6]",
      },
    ],
  },
  {
    file: "gcse-physics-8463-1h-ms.pdf",
    code: "GCSE-8463-1H-MS",
    kicker: "GCSE (9-1) Separate Physics - Mark Scheme",
    title: "GCSE Physics (8463) -- Higher Paper 1 MS",
    subtitle: "Complete Marking Points & SI Unit Checks",
    meta: "Matches: gcse-physics-8463-1h-qp.pdf | Total Marks: 80",
    instructions: "Accept equivalent standard-form answers rounded to 2 or 3 s.f.",
    sections: [
      {
        title: "Q1 & Q2 Marking Points",
        marks: 44,
        body: "Q1(a) Q = mc delta T = 1.5 x 4200 x 80 = 504,000 J [M2]. P_useful = 0.84 x 1800 = 1512 W [M2]. t = 504000 / 1512 = 333 s [M2][A2].\nQ1(c) W = Fd = 1500 x 12 = 18,000 J = KE gained [M3][A3].\nQ2(a) Higher current -> more heating -> lattice ions vibrate with larger amplitude -> more frequent electron-ion collisions -> resistance rises -> gradient of I-V curve decreases [B6].\nQ2(b) t = 45 x 60 = 2700 s; E = 230 x 8.5 x 2700 = 5.28 x 10^6 J [M3][A1]. kWh = 1.955 kW x 0.75 h = 1.47 kWh [M2][A2].",
      },
      {
        title: "Q3 & Q4 Marking Points",
        marks: 36,
        body: "Q3(a) p2 = (150 x 0.040) / 0.015 = 400 kPa [M3][A3].\nQ3(c) E = m L = 0.25 x 3.34 x 10^5 = 8.35 x 10^4 J [M3][A3].\nQ4(a) Ra-226(88) -> Rn-222(86) + He-4(2) [B3]; C-14(6) -> N-14(7) + e-0(-1) [B3].\nQ4(b) 640->320->160->80->40 = 4 half-lives in 120 min -> t_1/2 = 30 min [M3]. After 180 min (6 half-lives): 640/64 = 10 Bq [M2][A1].",
      },
    ],
  },
  {
    file: "edexcel-ial-wph11-qp.pdf",
    code: "EDEXCEL-IAL-WPH11-QP",
    kicker: "Pearson Edexcel International A-Level (IAL) - Unit 1",
    title: "Edexcel IAL Physics (WPH11) -- Unit 1 Mechanics",
    subtitle: "Mechanics & Materials | Exam-Format Practice Paper | 1 hr 30 min",
    meta: "Spec: WPH11/01 | Total Marks: 60 | g = 9.81 m/s^2",
    instructions: "Use g = 9.81 m/s^2. Resolve vectors clearly and retain full calculator precision until the final line.",
    sections: [
      {
        title: "Question 1: Inclined Plane, SUVAT & Work-Energy",
        marks: 18,
        body: "(a) A 4.5 kg crate slides down a 26 deg incline of length 6.0 m with constant friction 11 N. Calculate its net acceleration down the slope. [6]\n(b) Starting from rest, find the speed at the bottom using BOTH kinematics (SUVAT) and the work-energy theorem. [8]\n(c) Draw and label the free-body force diagram noting Newton's 3rd Law reaction pair of weight. [4]",
      },
      {
        title: "Question 2: Momentum in 2D & Impulse",
        marks: 14,
        body: "(a) A 0.40 kg puck moving at 5.0 m/s along +x collides with a stationary 0.60 kg puck. The first puck deflects at 3.0 m/s at 30 deg above +x. Calculate the x and y momentum components and velocity magnitude/direction of the second puck. [10]\n(b) Explain why the collision is elastic or inelastic by computing total KE before and after. [4]",
      },
      {
        title: "Question 3: Moments, Centre of Gravity & Equilibrium",
        marks: 12,
        body: "A uniform 4.0 m beam of weight 180 N rests horizontally on supports at A (0.5 m from left) and B (0.5 m from right). A 120 N load stands 1.0 m from the left end. Calculate reactions R_A and R_B, and find how far past B a 200 N child can walk before the beam tips. [12]",
      },
      {
        title: "Question 4: Fluid Dynamics, Stokes' Law & Young Modulus",
        marks: 16,
        body: "(a) State the conditions under which Stokes' Law F = 6 pi eta r v applies. [4]\n(b) Derive terminal velocity v_t for a sphere of radius r and density rho_s falling in fluid of density rho_f and viscosity eta. [6]\n(c) A steel wire of length 2.5 m, diameter 0.80 mm extends by 1.4 mm under 45 N. Calculate stress, strain, and Young modulus E. [6]",
      },
    ],
  },
  {
    file: "edexcel-ial-wph11-ms.pdf",
    code: "EDEXCEL-IAL-WPH11-MS",
    kicker: "Pearson Edexcel IAL - Unit 1 Mark Scheme",
    title: "Edexcel IAL Physics (WPH11) -- Unit 1 MS",
    subtitle: "Complete Derivations & Exact Marking Points",
    meta: "Matches: edexcel-ial-wph11-qp.pdf | g = 9.81 m/s^2",
    instructions: "Check unit conversions (mm -> m) and diameter vs radius carefully.",
    sections: [
      {
        title: "Q1 & Q2 Marking Points",
        marks: 32,
        body: "Q1(a) W_parallel = 4.5 x 9.81 x sin 26 = 19.35 N [M2]. F_net = 19.35 - 11 = 8.35 N [M1]. a = 8.35 / 4.5 = 1.86 m/s^2 [M1][A2].\nQ1(b) SUVAT: v = sqrt(2 x 1.856 x 6.0) = 4.72 m/s [M3][A1]. Work-energy: mgh - f*d = 116.1 - 66 = 50.1 J -> v = sqrt(2 x 50.1 / 4.5) = 4.72 m/s [M3][A1].\nQ2(a) p_ix = 2.00 kg m/s; p_1x = 1.2 cos 30 = 1.039, p_1y = 1.2 sin 30 = 0.600 [M3]. p_2x = 0.961, p_2y = -0.600 -> v_2x = 1.60, v_2y = -1.00 -> |v2| = 1.89 m/s at -32.0 deg [M4][A3].",
      },
      {
        title: "Q3 & Q4 Marking Points",
        marks: 28,
        body: "Q3 Moments about A: R_B(3.0) = 180(1.5) + 120(0.5) = 330 -> R_B = 110 N [M4]; R_A = 300 - 110 = 190 N [A2]. Tipping about B (R_A = 0): 200 x = 180(1.5) -> x = 1.35 m past B (off end! check beam overhang = 0.5 m -> cannot tip!) [M4][A2].\nQ4(c) A = pi*(4.0e-4)^2 = 5.027e-7 m^2 [M2]. Stress = 45/A = 8.95e7 Pa; Strain = 1.4e-3/2.5 = 5.60e-4 [M2]. E = 1.60 x 10^11 Pa [M1][A1].",
      },
    ],
  },
  {
    file: "edexcel-ial-wma11-qp.pdf",
    code: "EDEXCEL-IAL-WMA11-QP",
    kicker: "Pearson Edexcel International A-Level (IAL) - Pure Math 1",
    title: "Edexcel IAL Pure Math 1 (WMA11) -- Unit P1",
    subtitle: "Exam-Format Practice Paper | Time Allowed: 1 hour 30 minutes",
    meta: "Spec: WMA11/01 | Total Marks: 60 | Exact Answers Required",
    instructions: "Show every algebraic step in exact surd/fraction/pi form. Calculators may NOT substitute for calculus proofs.",
    sections: [
      {
        title: "Question 1: Indices, Surds & Discriminant Range",
        marks: 15,
        body: "(a) Simplify (27 x^6 / 8)^(-2/3) fully. [5]\n(b) Given x^2 + kx + (k + 3) = 0 has two distinct real roots, find the exact range of values for k. [6]\n(c) Solve 2^(2x) - 9(2^x) + 8 = 0. [4]",
      },
      {
        title: "Question 2: Coordinate Geometry & Perpendicular Bisectors",
        marks: 15,
        body: "Points P(-2, 5) and Q(6, -1) form diameter endpoints of a line segment. (a) Find the equation of the perpendicular bisector of PQ in the form ax + by + c = 0. [8]\n(b) Find the exact area of the triangle formed by this line and the coordinate axes. [7]",
      },
      {
        title: "Question 3: Differentiation, Tangents & Normals",
        marks: 15,
        body: "Curve C has equation y = 2x^2 - 8*sqrt(x) + 5 (x > 0). (a) Find dy/dx in simplified index form. [5]\n(b) Find the equation of the normal to C at x = 4 in the form y = mx + c. [10]",
      },
      {
        title: "Question 4: Radians, Sector Area & Indefinite Integration",
        marks: 15,
        body: "(a) Sector OAB has radius 9 cm and angle 1.2 rad. Find the exact length of chord AB (to 3 s.f.) and the area of the minor segment shaded between chord AB and arc AB. [8]\n(b) Given f'(x) = 6x^2 - 4/x^2 + 3 and f(1) = 4, find f(x). [7]",
      },
    ],
  },
  {
    file: "edexcel-ial-wma11-ms.pdf",
    code: "EDEXCEL-IAL-WMA11-MS",
    kicker: "Pearson Edexcel IAL - Pure Math 1 Mark Scheme",
    title: "Edexcel IAL Pure Math 1 (WMA11) -- MS",
    subtitle: "Complete Worked Solutions & Marking Points",
    meta: "Matches: edexcel-ial-wma11-qp.pdf | Total Marks: 60",
    instructions: "Always include '+ c' when integrating and keep exact fractions wherever possible.",
    sections: [
      {
        title: "Q1 & Q2 Worked Solutions",
        marks: 30,
        body: "Q1(a) (8 / 27 x^6)^(2/3) = 4 / (9 x^4) [M3][A2].\nQ1(b) k^2 - 4(1)(k+3) > 0 -> k^2 - 4k - 12 > 0 -> (k-6)(k+2) > 0 -> k < -2 or k > 6 [M4][A2].\nQ1(c) Let u = 2^x -> (u-8)(u-1)=0 -> u=8,1 -> x = 3 or x = 0 [M2][A2].\nQ2(a) Midpoint M = (2, 2); m_PQ = -6/8 = -3/4 -> m_perp = 4/3 -> y - 2 = (4/3)(x-2) -> 4x - 3y - 2 = 0 [M5][A3].\nQ2(b) Intercepts: x = 1/2, y = -2/3 -> Area = (1/2)(1/2)(2/3) = 1/6 units^2 [M4][A3].",
      },
      {
        title: "Q3 & Q4 Worked Solutions",
        marks: 30,
        body: "Q3(a) dy/dx = 4x - 4x^(-1/2) [M3][A2].\nQ3(b) At x=4: y = 32 - 16 + 5 = 21; m_tan = 16 - 2 = 14 -> m_norm = -1/14 -> y = (-1/14)x + 149/7 [M6][A4].\nQ4(a) Chord = 2*9*sin(0.6) = 10.2 cm [M3]. Segment = (1/2)(81)(1.2 - sin 1.2) = 40.5(1.2 - 0.9320) = 10.9 cm^2 [M3][A2].\nQ4(b) f(x) = 2x^3 + 4/x + 3x + c; f(1)=4 -> 2+4+3+c=4 -> c=-5 -> f(x)=2x^3 + 4x^-1 + 3x - 5 [M4][A3].",
      },
    ],
  },
];

for (const p of PAPERS) {
  const pdf = buildPdf(p);
  const fullPath = path.join(OUT_DIR, p.file);
  fs.writeFileSync(fullPath, pdf, "binary");
  const sizeKb = (fs.statSync(fullPath).size / 1024).toFixed(1);
  console.log(`Generated ${p.file} (${sizeKb} KB)`);
}
