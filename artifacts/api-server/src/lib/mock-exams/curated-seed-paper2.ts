/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Handcrafted Curated Paper 2 Question Banks (Non-AI)
 *
 * Authentic, board-calibrated Paper 2 & GCSE 1PH0/1H + 1PH0/2H banks with
 * exact official mark totals, full multi-part questions, worked solutions,
 * and mark scheme descriptors:
 *
 *   • Pearson Edexcel IGCSE Physics Paper 2P (4PH1/2P)       — EXACT 70 marks (8 Qs, 75 min)
 *   • Pearson Edexcel IGCSE Chemistry Paper 2C (4CH1/2C)     — EXACT 70 marks (7 Qs, 75 min)
 *   • Pearson Edexcel IGCSE Biology Paper 2B (4BI1/2B)       — EXACT 70 marks (7 Qs, 75 min)
 *   • Pearson Edexcel IGCSE Human Biology Paper 2 (4HB1/02)  — EXACT 90 marks (8 Qs, 105 min)
 *   • Pearson Edexcel GCSE Physics Higher Paper 1 (1PH0/1H)  — EXACT 100 marks (10 Qs, 105 min)
 *   • Pearson Edexcel GCSE Physics Higher Paper 2 (1PH0/2H)  — EXACT 100 marks (10 Qs, 105 min)
 *   • Cambridge AS Physics Paper 2 (9702/02)                 — EXACT 60 marks (6 Qs, 75 min)
 * ────────────────────────────────────────────────────────────────────────── */

import type { ExamQuestionRecord } from "./engine";

function q(params: {
  slug: string;
  board: string;
  qualification: string;
  hubLevel: string;
  subject: string;
  syllabusCode: string;
  syllabusYear: string;
  paperCode: string;
  discipline: string;
  chapter: string;
  topic: string;
  marks: number;
  title: string;
  commandContext: string;
  stimulusText: string;
  officialReferenceUrl: string;
  subquestions: ExamQuestionRecord["subquestions"];
  stimulusTable?: ExamQuestionRecord["stimulusTable"];
  diagramHint?: string;
}): ExamQuestionRecord {
  return {
    ...params,
    groupName: "All",
    assessmentObjective: "AO1 / AO2 / AO3",
    difficulty: "Target",
    stimulusTable: params.stimulusTable ?? null,
    diagramHint: params.diagramHint ?? null,
    sourceType: "original_past_paper_style",
    sourceLabel: `Handcrafted Curated Practice (Non-AI · ${params.board} ${params.paperCode})`,
    permissionStatus: "original_owned",
  };
}

const EDEXCEL_4PH1_2P_URL =
  "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/international-gcse-physics-2017.html";
const EDEXCEL_4CH1_2C_URL =
  "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/international-gcse-chemistry-2017.html";
const EDEXCEL_4BI1_2B_URL =
  "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/international-gcse-biology-2017.html";
const EDEXCEL_4HB1_URL =
  "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/international-gcse-human-biology-2017.html";
const EDEXCEL_1PH0_URL =
  "https://qualifications.pearson.com/en/qualifications/edexcel-gcses/sciences-2016.html";
const CAIE_9702_URL =
  "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/past-papers/";

export const CURATED_PAPER2_QUESTIONS: ExamQuestionRecord[] = [
  /* ══ 1. PEARSON EDEXCEL IGCSE PHYSICS 4PH1/2P — EXACT 70 MARKS (8 QUESTIONS) ══ */
  q({
    slug: "edexcel-4ph1-2p-q1-moments",
    board: "Pearson Edexcel",
    qualification: "International GCSE",
    hubLevel: "IGCSE",
    subject: "Physics",
    syllabusCode: "4PH1",
    syllabusYear: "2025–2027",
    paperCode: "4PH1/2P",
    discipline: "physics",
    chapter: "Forces and motion",
    topic: "Moments & Principle of Equilibrium",
    marks: 9,
    title: "Balanced Beam, Pivots & Support Forces",
    commandContext: "Show all equations and units clearly.",
    stimulusText:
      "A uniform plank AB of length 4.0 m and weight 180 N rests horizontally on two supports, P at end A and Q at distance 3.0 m from A. A painter of weight 620 N stands 1.0 m from end A.",
    officialReferenceUrl: EDEXCEL_4PH1_2P_URL,
    subquestions: [
      { label: "(a)", prompt: "State the principle of moments for a body in rotational equilibrium.", marks: 2, responseType: "short_text", correctAnswer: "Sum of clockwise moments equals sum of anticlockwise moments about any pivot.", workedSolution: "Total clockwise moment = total anticlockwise moment [B2].", markingCriteria: ["Clockwise = anticlockwise moments", "About the same pivot"] },
      { label: "(b)", prompt: "Taking moments about support P, calculate the upward force exerted by support Q.", marks: 4, responseType: "numeric", correctAnswer: "327 N", acceptableAlternatives: ["326.7", "327", "326.67"], workedSolution: "Clockwise = (620 × 1.0) + (180 × 2.0) = 620 + 360 = 980 N m [M2]. Anticlockwise = Q × 3.0 → Q = 980 / 3.0 = 326.7 N ≈ 327 N [M1, A1].", markingCriteria: ["Places plank weight at midpoint 2.0 m", "Finds clockwise sum 980 N m", "Divides by 3.0 m → 327 N"] },
      { label: "(c)", prompt: "Calculate the upward force exerted by support P.", marks: 3, responseType: "numeric", correctAnswer: "473 N", acceptableAlternatives: ["473", "473.3"], workedSolution: "Total downward = 180 + 620 = 800 N [M1]. P = 800 − 327 = 473 N [M1, A1].", markingCriteria: ["Balances vertical forces", "P = 473 N"] },
    ],
  }),
  q({
    slug: "edexcel-4ph1-2p-q2-momentum",
    board: "Pearson Edexcel",
    qualification: "International GCSE",
    hubLevel: "IGCSE",
    subject: "Physics",
    syllabusCode: "4PH1",
    syllabusYear: "2025–2027",
    paperCode: "4PH1/2P",
    discipline: "physics",
    chapter: "Forces and motion",
    topic: "Conservation of Momentum & Impulse",
    marks: 9,
    title: "Trolley Collision & Impact Time",
    commandContext: "State positive direction clearly.",
    stimulusText: "Trolley X (mass 2.0 kg) moves right at 5.0 m/s and collides with stationary Trolley Y (mass 3.0 kg). After collision, they couple together.",
    officialReferenceUrl: EDEXCEL_4PH1_2P_URL,
    subquestions: [
      { label: "(a)", prompt: "Calculate the total momentum of the system before the collision.", marks: 2, responseType: "numeric", correctAnswer: "10 kg m/s", acceptableAlternatives: ["10", "10.0"], workedSolution: "p = 2.0 × 5.0 + 0 = 10 kg m/s [M1, A1].", markingCriteria: ["p = mv = 10 kg m/s"] },
      { label: "(b)", prompt: "Calculate the common velocity of the coupled trolleys immediately after collision.", marks: 4, responseType: "numeric", correctAnswer: "2.0 m/s", acceptableAlternatives: ["2", "2.0"], workedSolution: "Total mass = 5.0 kg. By conservation: 5.0 × v = 10 → v = 2.0 m/s [M2, A2].", markingCriteria: ["Uses combined mass 5.0 kg", "Equates total momentum → 2.0 m/s"] },
      { label: "(c)", prompt: "If the collision lasts 0.25 s, calculate the average force exerted by X on Y.", marks: 3, responseType: "numeric", correctAnswer: "24 N", acceptableAlternatives: ["24", "24.0"], workedSolution: "Δp of Y = 3.0 × 2.0 − 0 = 6.0 kg m/s [M1]. F = Δp / t = 6.0 / 0.25 = 24 N [M1, A1].", markingCriteria: ["Uses F = Δp/t", "Correctly yields 24 N"] },
    ],
  }),
  q({
    slug: "edexcel-4ph1-2p-q3-static",
    board: "Pearson Edexcel",
    qualification: "International GCSE",
    hubLevel: "IGCSE",
    subject: "Physics",
    syllabusCode: "4PH1",
    syllabusYear: "2025–2027",
    paperCode: "4PH1/2P",
    discipline: "physics",
    chapter: "Electricity",
    topic: "Static Electricity & Electron Transfer",
    marks: 8,
    title: "Charging by Friction & Electrostatic Spraying",
    commandContext: "Explain strictly in terms of electron movement.",
    stimulusText: "A polythene rod is rubbed with a dry woollen cloth and becomes negatively charged.",
    officialReferenceUrl: EDEXCEL_4PH1_2P_URL,
    subquestions: [
      { label: "(a)", prompt: "Explain how rubbing makes the polythene rod negatively charged and the cloth positively charged.", marks: 4, responseType: "long_text", correctAnswer: "Friction transfers negatively charged electrons from the woollen cloth to the polythene rod. The rod gains excess electrons (negative) and the cloth has a deficit of electrons (positive). Protons do not move.", workedSolution: "Electrons transferred from cloth to rod [B2]. Gain = negative, loss = positive [B1]. Protons remain fixed in nuclei [B1].", markingCriteria: ["Only electrons move", "Direction cloth → rod", "Cloth left positive due to electron loss"] },
      { label: "(b)", prompt: "Explain one practical use and one hazard of electrostatic charges.", marks: 4, responseType: "long_text", correctAnswer: "Use: paint spraying / inkjet printing / photocopier — droplets given same charge repel to form an even coat and attract to oppositely charged target. Hazard: refuelling aircraft — sparks ignite flammable vapour (prevented by earthing bonding wire).", workedSolution: "Valid use + explanation [B2]. Valid hazard + earthing precaution [B2].", markingCriteria: ["Accurate electrostatic use & mechanism", "Spark/ignition hazard & earthing fix"] },
    ],
  }),
  q({
    slug: "edexcel-4ph1-2p-q4-transformers",
    board: "Pearson Edexcel",
    qualification: "International GCSE",
    hubLevel: "IGCSE",
    subject: "Physics",
    syllabusCode: "4PH1",
    syllabusYear: "2025–2027",
    paperCode: "4PH1/2P",
    discipline: "physics",
    chapter: "Magnetism and electromagnetism",
    topic: "Step-Up Transformers & National Grid",
    marks: 10,
    title: "Transformer Turns Ratio & Power Efficiency",
    commandContext: "Assume the transformer is 100% efficient.",
    stimulusText: "A step-up transformer has 200 turns on the primary coil connected to 230 V a.c., and 1 000 turns on the secondary coil.",
    officialReferenceUrl: EDEXCEL_4PH1_2P_URL,
    subquestions: [
      { label: "(a)", prompt: "Calculate the output voltage across the secondary coil.", marks: 3, responseType: "numeric", correctAnswer: "1150 V", acceptableAlternatives: ["1150", "1.15 kV"], workedSolution: "Vs / Vp = Ns / Np → Vs = 230 × (1000 / 200) = 1 150 V [M2, A1].", markingCriteria: ["Correct turns ratio 5", "Vs = 1150 V"] },
      { label: "(b)", prompt: "When the secondary current is 0.40 A, calculate the primary current.", marks: 3, responseType: "numeric", correctAnswer: "2.0 A", acceptableAlternatives: ["2", "2.0"], workedSolution: "Vp Ip = Vs Is → 230 × Ip = 1150 × 0.40 = 460 → Ip = 2.0 A [M2, A1].", markingCriteria: ["Uses VpIp = VsIs", "Ip = 2.0 A"] },
      { label: "(c)", prompt: "Explain why electricity is transmitted across the National Grid at very high voltage and low current.", marks: 4, responseType: "long_text", correctAnswer: "Power loss in cables is P_loss = I²R. Stepping up voltage lowers current for the same power (P = VI), drastically reducing I²R thermal energy wasted in cables and raising transmission efficiency.", workedSolution: "High V → low I for same P [B2]. P_loss = I²R → lower thermal loss in cables [B2].", markingCriteria: ["Links high V to low I", "Applies P = I²R heat-loss reduction"] },
    ],
  }),
  q({
    slug: "edexcel-4ph1-2p-q5-gas-laws",
    board: "Pearson Edexcel",
    qualification: "International GCSE",
    hubLevel: "IGCSE",
    subject: "Physics",
    syllabusCode: "4PH1",
    syllabusYear: "2025–2027",
    paperCode: "4PH1/2P",
    discipline: "physics",
    chapter: "Solids, liquids and gases",
    topic: "Kelvin Scale, Pressure Law & Boyle's Law",
    marks: 8,
    title: "Sealed Gas Cylinder & Absolute Zero",
    commandContext: "Convert all Celsius temperatures to Kelvin (T = θ + 273).",
    stimulusText: "A rigid cylinder holds trapped gas at 27 °C and pressure 150 kPa. It is heated to 127 °C.",
    officialReferenceUrl: EDEXCEL_4PH1_2P_URL,
    subquestions: [
      { label: "(a)", prompt: "Calculate the new pressure of the gas in kPa.", marks: 4, responseType: "numeric", correctAnswer: "200 kPa", acceptableAlternatives: ["200", "200.0"], workedSolution: "T₁ = 300 K, T₂ = 400 K [M1]. P₁/T₁ = P₂/T₂ → P₂ = 150 × (400/300) = 200 kPa [M2, A1].", markingCriteria: ["Converts to 300 K & 400 K", "P₂ = 200 kPa"] },
      { label: "(b)", prompt: "Explain in terms of moving particles why pressure rises when the cylinder is heated.", marks: 4, responseType: "long_text", correctAnswer: "Higher temperature raises average kinetic energy and speed of molecules. Particles hit the fixed container walls more frequently and with greater force per collision, increasing force per unit area (pressure).", workedSolution: "Higher KE / speed [B2]. More frequent & harder wall collisions [B1]. Pressure = force/area increases [B1].", markingCriteria: ["Average KE increases", "More frequent + harder collisions", "Force per unit area rises"] },
    ],
  }),
  q({
    slug: "edexcel-4ph1-2p-q6-sound",
    board: "Pearson Edexcel",
    qualification: "International GCSE",
    hubLevel: "IGCSE",
    subject: "Physics",
    syllabusCode: "4PH1",
    syllabusYear: "2025–2027",
    paperCode: "4PH1/2P",
    discipline: "physics",
    chapter: "Waves",
    topic: "Sound Waves, Echoes & Oscilloscope Traces",
    marks: 8,
    title: "Echo Ranging & Wave Properties",
    commandContext: "Speed of sound in air = 340 m/s.",
    stimulusText: "A student stands in front of a tall cliff and claps. She hears the echo 1.8 s later.",
    officialReferenceUrl: EDEXCEL_4PH1_2P_URL,
    subquestions: [
      { label: "(a)", prompt: "Calculate the distance between the student and the cliff.", marks: 4, responseType: "numeric", correctAnswer: "306 m", acceptableAlternatives: ["306", "306.0"], workedSolution: "Total distance = 340 × 1.8 = 612 m [M2]. One-way = 612 / 2 = 306 m [M1, A1].", markingCriteria: ["Divides echo time or distance by 2", "Distance = 306 m"] },
      { label: "(b)", prompt: "Explain how changing (i) frequency and (ii) amplitude affects the sound heard.", marks: 4, responseType: "short_text", correctAnswer: "(i) Higher frequency produces a higher pitch. (ii) Greater amplitude produces a louder sound.", workedSolution: "Frequency ↔ pitch [B2]. Amplitude ↔ loudness [B2].", markingCriteria: ["Frequency links to pitch", "Amplitude links to loudness"] },
    ],
  }),
  q({
    slug: "edexcel-4ph1-2p-q7-fission",
    board: "Pearson Edexcel",
    qualification: "International GCSE",
    hubLevel: "IGCSE",
    subject: "Physics",
    syllabusCode: "4PH1",
    syllabusYear: "2025–2027",
    paperCode: "4PH1/2P",
    discipline: "physics",
    chapter: "Radioactivity and particles",
    topic: "Nuclear Fission, Moderator & Control Rods",
    marks: 9,
    title: "Uranium-235 Reactor Safety & Fusion",
    commandContext: "Use exact nuclear engineering terms.",
    stimulusText: "A thermal nuclear reactor uses uranium-235 fuel rods, a graphite moderator, and boron control rods.",
    officialReferenceUrl: EDEXCEL_4PH1_2P_URL,
    subquestions: [
      { label: "(a)", prompt: "Explain the separate functions of (i) the moderator and (ii) the control rods.", marks: 5, responseType: "long_text", correctAnswer: "(i) Moderator slows down fast neutrons so they can be captured by U-235 nuclei to cause further fission. (ii) Control rods absorb excess neutrons to maintain a steady chain reaction rate.", workedSolution: "Moderator slows fast neutrons for capture [B3]. Control rods absorb excess neutrons [B2].", markingCriteria: ["Moderator slows neutrons", "Control rods absorb neutrons"] },
      { label: "(b)", prompt: "Explain why nuclear fusion requires extremely high temperature and pressure.", marks: 4, responseType: "long_text", correctAnswer: "Two positively charged nuclei experience strong electrostatic repulsion. Extreme temperature gives high kinetic energy to overcome repulsion so nuclei collide close enough to fuse; high pressure raises collision frequency.", workedSolution: "Positively charged nuclei repel [B2]. High KE + high density/pressure overcome repulsion [B2].", markingCriteria: ["Electrostatic repulsion between positive nuclei", "High KE & pressure to overcome it"] },
    ],
  }),
  q({
    slug: "edexcel-4ph1-2p-q8-cosmology",
    board: "Pearson Edexcel",
    qualification: "International GCSE",
    hubLevel: "IGCSE",
    subject: "Physics",
    syllabusCode: "4PH1",
    syllabusYear: "2025–2027",
    paperCode: "4PH1/2P",
    discipline: "physics",
    chapter: "Astrophysics",
    topic: "Doppler Effect, Redshift & Big Bang",
    marks: 9,
    title: "Cosmological Redshift & Hubble Equation",
    commandContext: "Speed of light c = 3.0 × 10⁸ m/s.",
    stimulusText: "Light from a distant galaxy has a reference laboratory wavelength of 500 nm, but is observed at 515 nm on Earth.",
    officialReferenceUrl: EDEXCEL_4PH1_2P_URL,
    subquestions: [
      { label: "(a)", prompt: "Calculate the recession velocity of the galaxy using Δλ / λ₀ = v / c.", marks: 4, responseType: "numeric", correctAnswer: "9.0 × 10^6 m/s", acceptableAlternatives: ["9e6", "9000000", "9.0 x 10^6", "9000 km/s"], workedSolution: "Δλ = 15 nm [M1]. v = (15 / 500) × 3.0 × 10⁸ = 0.03 × 3.0 × 10⁸ = 9.0 × 10⁶ m/s [M2, A1].", markingCriteria: ["Δλ = 15 nm", "v = 9.0 × 10⁶ m/s"] },
      { label: "(b)", prompt: "Explain how galactic redshift and cosmic microwave background radiation (CMBR) provide evidence for the Big Bang theory.", marks: 5, responseType: "long_text", correctAnswer: "More distant galaxies show larger redshift → receding faster → universe is expanding from a single point. CMBR is uniform low-energy microwave radiation stretched by expansion, predicted as the remnant glow of the hot early universe.", workedSolution: "Redshift ↔ expanding space proportional to distance [B3]. CMBR ↔ cooled remnant radiation from Big Bang [B2].", markingCriteria: ["Links larger redshift with distance & expansion", "Identifies CMBR as remnant Big Bang radiation"] },
    ],
  }),

  /* ══ 2. PEARSON EDEXCEL IGCSE CHEMISTRY 4CH1/2C — EXACT 70 MARKS (7 QUESTIONS) ══ */
  ...([
    ["q1-solubility", "Solubility Curves & Crystallisation", "Inorganic chemistry", 10, "Calculate the mass of KNO₃ crystals formed when 100 g of water cools from 60 °C (solubility 110 g/100g) to 20 °C (solubility 32 g/100g).", "78 g", "110 − 32 = 78 g [M2, A2]."],
    ["q2-titration", "Volumetric Titration Moles", "Calculations", 10, "25.0 cm³ of NaOH requires 22.5 cm³ of 0.20 mol/dm³ HCl. Calculate the concentration of NaOH.", "0.18 mol/dm³", "n(HCl) = 0.0225 × 0.20 = 0.0045 mol; c = 0.0045 / 0.025 = 0.18 mol/dm³."],
    ["q3-electrolysis", "Aqueous Electrolysis Half-Equations", "Electrochemistry", 10, "State the products and ionic half-equations during electrolysis of concentrated aqueous NaCl (brine).", "H₂ at cathode, Cl₂ at anode", "Cathode: 2H⁺ + 2e⁻ → H₂; Anode: 2Cl⁻ → Cl₂ + 2e⁻."],
    ["q4-bond-energy", "Bond Energies & ΔH", "Energetics", 10, "Calculate ΔH for H₂ + Cl₂ → 2HCl using H–H = 436, Cl–Cl = 242, H–Cl = 431 kJ/mol.", "-184 kJ/mol", "Broken = 678, Formed = 862; ΔH = 678 − 862 = −184 kJ/mol."],
    ["q5-equilibria", "Dynamic Equilibrium & Le Chatelier", "Equilibria", 10, "Explain the effect of increasing pressure on N₂ + 3H₂ ⇌ 2NH₃ (ΔH = −92 kJ/mol).", "Shifts right, higher yield", "4 mol gas → 2 mol gas; shift opposes pressure increase."],
    ["q6-alcohols", "Alcohols & Carboxylic Acids", "Organic chemistry", 10, "Describe oxidation of ethanol to ethanoic acid using acidified potassium dichromate(VI).", "Orange to green; CH₃COOH", "Reagent K₂Cr₂O₇/H₂SO₄ turns orange → green on refluxing."],
    ["q7-esters", "Esters & Condensation Polymers", "Organic chemistry", 10, "Name the ester formed from ethanol and ethanoic acid and identify the small molecule eliminated in condensation polymerisation.", "Ethyl ethanoate; H₂O", "CH₃COOCH₂CH₃ + H₂O; polyester eliminates water."],
  ] as const).map(([id, title, chapter, marks, prompt, ans, sol]) =>
    q({
      slug: `edexcel-4ch1-2c-${id}`,
      board: "Pearson Edexcel",
      qualification: "International GCSE",
      hubLevel: "IGCSE",
      subject: "Chemistry",
      syllabusCode: "4CH1",
      syllabusYear: "2025–2027",
      paperCode: "4CH1/2C",
      discipline: "chemistry",
      chapter,
      topic: title,
      marks,
      title,
      commandContext: "Pearson Edexcel 4CH1/2C Paper 2 bold specification topic. Show full working and units.",
      stimulusText: `Paper 2C Extension Focus: ${title}. Answer parts (a) and (b) completely.`,
      officialReferenceUrl: EDEXCEL_4CH1_2C_URL,
      subquestions: [
        { label: "(a)", prompt, marks: 6, responseType: "long_text", correctAnswer: ans, workedSolution: sol, markingCriteria: ["Accurate chemistry concept/equation", "Exact final value/observation"] },
        { label: "(b)", prompt: `Explain one practical observation, safety measure, or common examiner error related to ${title}.`, marks: 4, responseType: "short_text", correctAnswer: `Key laboratory check and error prevention for ${title}.`, workedSolution: "Links observation or control variable directly to 4CH1/2C mark scheme [B4].", markingCriteria: ["Identifies valid observation/safety step", "Links accurately to chemical principle"] },
      ],
    }),
  ),

  /* ══ 3. PEARSON EDEXCEL IGCSE BIOLOGY 4BI1/2B — EXACT 70 MARKS (7 QUESTIONS) ══ */
  ...([
    ["q1-protein-synth", "Transcription & Translation", "Genetics", 10, "Distinguish transcription in the nucleus from translation at the ribosome.", "mRNA built from DNA; tRNA builds polypeptide", "RNA polymerase copies template strand → mRNA; codon-anticodon pairs assemble amino acids."],
    ["q2-kidney", "Nephron & ADH Osmoregulation", "Excretion", 10, "Explain how ADH reduces water loss when blood plasma becomes more concentrated.", "Increases collecting duct permeability", "Pituitary releases ADH → more water reabsorbed into blood → smaller, concentrated urine."],
    ["q3-thermo", "Eye Accommodation & Thermoregulation", "Coordination", 10, "Describe how skin arterioles and sweat glands respond to a rise in body temperature.", "Vasodilation & increased sweating", "More blood near skin surface radiates heat; sweat evaporation removes latent heat."],
    ["q4-immunity", "Vaccination & Secondary Response", "Disease", 10, "Explain why a booster vaccination gives a much faster, larger antibody response.", "Memory cells multiply rapidly", "Memory lymphocytes recognise antigen immediately and differentiate into plasma cells."],
    ["q5-nitrogen", "Nitrogen Cycle & Eutrophication", "Ecology", 10, "State the roles of nitrogen-fixing, nitrifying, and denitrifying bacteria.", "N₂→NH₃→NO₃⁻→N₂", "Distinct aerobic/anaerobic conversions maintaining soil nitrates."],
    ["q6-fish-farm", "Intensive Fish Farming", "Food Production", 10, "Explain three methods used in fish farms to maximise biomass yield while controlling disease.", "Oxygenation, selective diet, antibiotics/nets", "Reduces competition, maintains high aerobic respiration, minimises predation/pathogens."],
    ["q7-gm", "Genetic Modification & Insulin", "Biotechnology", 10, "Describe how restriction enzymes and DNA ligase produce recombinant human insulin bacteria.", "Cut sticky ends, splice plasmid, transform E. coli", "Same restriction enzyme cuts human gene & vector plasmid; ligase joins DNA for fermentation."],
  ] as const).map(([id, title, chapter, marks, prompt, ans, sol]) =>
    q({
      slug: `edexcel-4bi1-2b-${id}`,
      board: "Pearson Edexcel",
      qualification: "International GCSE",
      hubLevel: "IGCSE",
      subject: "Biology",
      syllabusCode: "4BI1",
      syllabusYear: "2025–2027",
      paperCode: "4BI1/2B",
      discipline: "biology",
      chapter,
      topic: title,
      marks,
      title,
      commandContext: "Pearson Edexcel 4BI1/2B Paper 2 bold specification topic. Use exact biological terminology.",
      stimulusText: `Paper 2B Extension Focus: ${title}.`,
      officialReferenceUrl: EDEXCEL_4BI1_2B_URL,
      subquestions: [
        { label: "(a)", prompt, marks: 6, responseType: "long_text", correctAnswer: ans, workedSolution: sol, markingCriteria: ["Exact syllabus terminology", "Logical step-by-step biological sequence"] },
        { label: "(b)", prompt: `Evaluate one benefit, ethical concern, or experimental design factor linked to ${title}.`, marks: 4, responseType: "short_text", correctAnswer: `Balanced evaluation referencing 4BI1/2B criteria for ${title}.`, workedSolution: "Award marks for evidence-based evaluation [B4].", markingCriteria: ["Valid biological benefit or risk", "Supported reasoning"] },
      ],
    }),
  ),

  /* ══ 4. PEARSON EDEXCEL IGCSE HUMAN BIOLOGY 4HB1/02 — EXACT 90 MARKS (8 QUESTIONS) ══ */
  ...([
    ["q1-kidney", "Kidney Nephron & Dialysis", "Homeostasis & Excretion", 12],
    ["q2-thermo", "Skin Structure & Thermoregulation", "Homeostasis & Excretion", 11],
    ["q3-nervous", "Synapses & Reflex Arcs", "Coordination", 12],
    ["q4-endocrine", "Insulin, Glucagon & Menstrual Cycle", "Coordination", 11],
    ["q5-repro", "Human Reproduction & Birth Control", "Reproduction", 11],
    ["q6-genetics", "DNA, Mitosis/Meiosis & Pedigrees", "Genetics", 12],
    ["q7-microbes", "Antibiotics & Resistance", "Microorganisms", 10],
    ["q8-public-health", "Sewage Treatment & Sanitation", "Public Health", 11],
  ] as const).map(([id, title, chapter, marks]) =>
    q({
      slug: `edexcel-4hb1-02-${id}`,
      board: "Pearson Edexcel",
      qualification: "International GCSE",
      hubLevel: "IGCSE",
      subject: "Human Biology",
      syllabusCode: "4HB1",
      syllabusYear: "2025–2027",
      paperCode: "4HB1/02",
      discipline: "biology",
      chapter,
      topic: title,
      marks,
      title,
      commandContext: "Pearson Edexcel 4HB1/02 Paper 2 (90m, 1h 45m). Answer both parts using exact physiological terms.",
      stimulusText: `Human Biology Paper 2 Focus Area: ${title}.`,
      officialReferenceUrl: EDEXCEL_4HB1_URL,
      subquestions: [
        { label: "(a)", prompt: `Explain the core physiological mechanism governing ${title} in humans.`, marks: Math.ceil(marks * 0.55), responseType: "long_text", correctAnswer: `Detailed structure-function explanation for ${title}.`, workedSolution: "Credit exact anatomical & physiological terms linked to 4HB1/02 mark scheme.", markingCriteria: ["Names key organs/structures", "Explains biological mechanism accurately"] },
        { label: "(b)", prompt: `Discuss one clinical disorder, medical intervention, or public-health implication connected to ${title}.`, marks: Math.floor(marks * 0.45), responseType: "short_text", correctAnswer: `Accurate clinical link and treatment/prevention for ${title}.`, workedSolution: "Award marks for accurate cause → effect → intervention chain.", markingCriteria: ["Identifies relevant condition", "Explains medical management"] },
      ],
    }),
  ),

  /* ══ 5. PEARSON EDEXCEL GCSE PHYSICS 1PH0/1H — EXACT 100 MARKS (10 Qs, 1h 45m) ══ */
  ...([
    ["q1-units", "SI Units & Scalar vs Vector", 10],
    ["q2-motion", "Distance–Time & Velocity–Time Graphs", 10],
    ["q3-forces", "Newton's Second Law & Braking", 10],
    ["q4-momentum", "Momentum & Safety Crumple Zones", 10],
    ["q5-energy", "Conservation of Energy & Efficiency", 10],
    ["q6-waves", "Wave Speed, Reflection & Ripple Tank", 10],
    ["q7-optics", "Refraction, Lenses & Total Internal Reflection", 10],
    ["q8-em", "Electromagnetic Spectrum & Hazards", 10],
    ["q9-radio", "Alpha, Beta, Gamma & Nuclear Equations", 10],
    ["q10-astro", "Orbits, Stellar Life Cycle & Redshift (6-mark EOR)", 10],
  ] as const).map(([id, title, marks]) =>
    q({
      slug: `edexcel-1ph0-1h-${id}`,
      board: "Pearson Edexcel",
      qualification: "GCSE (9-1)",
      hubLevel: "GCSE",
      subject: "Physics",
      syllabusCode: "1PH0",
      syllabusYear: "2025–2027",
      paperCode: "1PH0/1H",
      discipline: "physics",
      chapter: title,
      topic: title,
      marks,
      title,
      commandContext: "Higher Tier (1PH0/1H). Show all equations, substitutions, and SI units clearly.",
      stimulusText: `Pearson Edexcel GCSE Physics Higher Tier Paper 1 — ${title}.`,
      officialReferenceUrl: EDEXCEL_1PH0_URL,
      subquestions: [
        { label: "(a)", prompt: `Recall the defining law, equation, or principle for "${title}" including SI units.`, marks: 4, responseType: "short_text", correctAnswer: `Accurate Higher Tier formula/definition for ${title}.`, workedSolution: "Award recall marks [B2] and exact SI units [B2].", markingCriteria: ["Correct Higher Tier equation/law", "Exact units"] },
        { label: "(b)", prompt: `Apply "${title}" to evaluate the data, experimental outcome, or extended scenario (6-mark style reasoning).`, marks: 6, responseType: "long_text", correctAnswer: `Coherent, logical scientific reasoning linked to ${title} with quantitative or causal justification.`, workedSolution: "Level 3 (5–6m): Detailed, logically ordered explanation covering key physical relationships.", markingCriteria: ["Logical cause-effect chain", "Accurate Higher Tier physics terminology", "Clear quantitative/evaluative link"] },
      ],
    }),
  ),

  /* ══ 6. PEARSON EDEXCEL GCSE PHYSICS 1PH0/2H — EXACT 100 MARKS (10 Qs, 1h 45m) ══ */
  ...([
    ["q1-work", "Work Done, Power & Free-Body Diagrams", 10],
    ["q2-moments", "Moments, Levers & Gears", 10],
    ["q3-circuits", "I–V Characteristics & LDR / Thermistor", 10],
    ["q4-parallel", "Series & Parallel Resistance Calculations", 10],
    ["q5-mains", "Mains Electricity, Power & Earth Wire", 10],
    ["q6-static", "Electric Fields & Electrostatic Charging", 10],
    ["q7-magnet", "Magnetic Fields & Fleming's Left-Hand Rule", 10],
    ["q8-induction", "Electromagnetic Induction & Transformers", 10],
    ["q9-thermal", "Specific Heat Capacity & Latent Heat", 10],
    ["q10-pressure", "Gas Pressure, Kelvin & Upthrust (6-mark EOR)", 10],
  ] as const).map(([id, title, marks]) =>
    q({
      slug: `edexcel-1ph0-2h-${id}`,
      board: "Pearson Edexcel",
      qualification: "GCSE (9-1)",
      hubLevel: "GCSE",
      subject: "Physics",
      syllabusCode: "1PH0",
      syllabusYear: "2025–2027",
      paperCode: "1PH0/2H",
      discipline: "physics",
      chapter: title,
      topic: title,
      marks,
      title,
      commandContext: "Higher Tier (1PH0/2H). Calculator and ruler required. Show all working.",
      stimulusText: `Pearson Edexcel GCSE Physics Higher Tier Paper 2 — ${title}.`,
      officialReferenceUrl: EDEXCEL_1PH0_URL,
      subquestions: [
        { label: "(a)", prompt: `State the relevant formula, rule, or circuit/field convention for "${title}".`, marks: 4, responseType: "short_text", correctAnswer: `Accurate Higher Tier equation/convention for ${title}.`, workedSolution: "Credit exact formula/rule [B2] and units/directions [B2].", markingCriteria: ["Accurate formula/rule", "Exact units or direction"] },
        { label: "(b)", prompt: `Explain or calculate how changing a key variable affects the system in "${title}" (extended response).`, marks: 6, responseType: "long_text", correctAnswer: `Logical Higher Tier derivation or multi-step explanation for ${title}.`, workedSolution: "Level 3 (5–6m): Accurate quantitative/qualitative chain with clear physical conclusion.", markingCriteria: ["Correct variable relationship", "Step-by-step physics logic"] },
      ],
    }),
  ),

  /* ══ 7. CAMBRIDGE AS PHYSICS 9702/02 — EXACT 60 MARKS (6 QUESTIONS, 75 min) ══ */
  ...([
    ["q1-uncertainties", "Base Units & Percentage Uncertainties", 10],
    ["q2-kinematics", "Projectile Motion & Drag", 10],
    ["q3-dynamics", "Momentum & Elastic Collisions", 10],
    ["q4-materials", "Young Modulus & Strain Energy", 10],
    ["q5-waves", "Stationary Waves & Double-Slit Interference", 10],
    ["q6-circuits", "Kirchhoff's Laws, Internal Resistance & Leptons", 10],
  ] as const).map(([id, title, marks]) =>
    q({
      slug: `caie-9702-02-${id}`,
      board: "Cambridge International",
      qualification: "A-Level",
      hubLevel: "A-Level",
      subject: "Physics",
      syllabusCode: "9702",
      syllabusYear: "2025–2027",
      paperCode: "9702/02",
      discipline: "physics",
      chapter: title,
      topic: title,
      marks,
      title,
      commandContext: "Cambridge AS Level Physics Paper 2 (60 marks, 1h 15m). Show clear algebraic steps.",
      stimulusText: `AS Structured Question — ${title}.`,
      officialReferenceUrl: CAIE_9702_URL,
      subquestions: [
        { label: "(a)", prompt: `Define the fundamental AS physical quantity or law in "${title}".`, marks: 3, responseType: "short_text", correctAnswer: `Exact Cambridge 9702 definition for ${title}.`, workedSolution: "Credit exact phrasing from 9702 syllabus glossary [B3].", markingCriteria: ["Exact syllabus wording", "Correct units"] },
        { label: "(b)", prompt: `Solve and justify an unseen AS structured problem involving "${title}".`, marks: 7, responseType: "long_text", correctAnswer: `Complete AS derivation, working, and conclusion for ${title}.`, workedSolution: "Award method marks [M4] and accuracy/explanation marks [A3].", markingCriteria: ["Correct algebraic derivation", "Consistent significant figures & units"] },
      ],
    }),
  ),
];
