/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Board-Isolated Curriculum Catalog
 * Strictly separates examination boards and specification codes across:
 *   - IGCSE / GCSE (Cambridge International, Pearson Edexcel, AQA, OCR)
 *   - A-Level / IAL (Cambridge International, Pearson Edexcel, AQA, OCR)
 *   - SSC (NCTB English Version)
 *   - HSC (NCTB English Version)
 * Every official portal URL points directly to the genuine board page.
 * Zero fabricated past papers or mixed specifications.
 * ────────────────────────────────────────────────────────────────────────── */

export type HubLevel = "IGCSE" | "A-Level" | "SSC" | "HSC";

export interface CurriculumTopic {
  id: string;
  code: string;
  title: string;
  summary: string;
  keyFormulas?: string[];
  subtopics: string[];
  examTip: string;
}

export interface CurriculumSubject {
  id: string;
  name: string;
  qualification:
    | "GCSE"
    | "International GCSE"
    | "A-Level"
    | "International A-Level"
    | "SSC (English Version)"
    | "HSC (English Version)";
  board:
    | "Cambridge International"
    | "Pearson Edexcel"
    | "AQA"
    | "OCR"
    | "NCTB (Bangladesh)";
  specCode: string;
  tierLabel: string;
  officialSpecUrl: string;
  officialPapersUrl: string;
  linkedPaperQuery: string;
  topics: CurriculumTopic[];
}

export const CURRICULUM_CATALOG: Record<HubLevel, CurriculumSubject[]> = {
  IGCSE: [
    {
      id: "caie-igcse-0625",
      name: "Physics",
      qualification: "International GCSE",
      board: "Cambridge International",
      specCode: "0625",
      tierLabel: "Core & Extended",
      officialSpecUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-physics-0625/",
      officialPapersUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-physics-0625/past-papers/",
      linkedPaperQuery: "0625",
      topics: [
        {
          id: "0625-1",
          code: "1.1–1.8",
          title: "Motion, Forces and Energy",
          summary: "Kinematics graphs, resultant forces, moments, momentum, work, power, and efficiency.",
          keyFormulas: ["v = s / t", "a = (v - u) / t", "F = m a", "p = m v", "W = F d", "KE = ½ m v²"],
          subtopics: ["Distance-time & speed-time graphs", "Hooke's law & limit of proportionality", "Moments & equilibrium", "Conservation of momentum", "Energy resources & efficiency"],
          examTip: "Convert mass to kg, distance to m, and time to s before substituting into any energy or momentum equation.",
        },
        {
          id: "0625-2",
          code: "2.1–2.3",
          title: "Thermal Physics",
          summary: "Kinetic particle model, gas laws, specific heat capacity, and thermal energy transfer.",
          keyFormulas: ["p₁ V₁ = p₂ V₂", "Q = m c ΔT"],
          subtopics: ["Brownian motion & gas pressure", "Thermal expansion", "Conduction, convection & radiation", "Specific heat capacity experiments"],
          examTip: "For gas pressure answers, explicitly state: more frequent collisions per unit area against container walls.",
        },
        {
          id: "0625-3",
          code: "3.1–3.4",
          title: "Waves, Light and Sound",
          summary: "Transverse vs longitudinal waves, reflection, refraction, TIR, lenses, and electromagnetic spectrum.",
          keyFormulas: ["v = f λ", "n = sin i / sin r", "sin c = 1 / n"],
          subtopics: ["Ripple tank behaviour", "Total internal reflection & optical fibres", "Converging lens ray diagrams", "EM spectrum hazards & uses"],
          examTip: "Draw rays entering a glass block bending TOWARDS the normal; label both angles from the normal, never the surface.",
        },
        {
          id: "0625-4",
          code: "4.1–4.5",
          title: "Electricity and Magnetism",
          summary: "Current, potential difference, resistance, series/parallel circuits, motors, transformers, and induction.",
          keyFormulas: ["Q = I t", "V = I R", "P = I V = I² R", "V_p / V_s = N_p / N_s"],
          subtopics: ["I-V characteristics", "Potential dividers & sensors", "Left-hand motor rule", "Electromagnetic induction & transformers"],
          examTip: "In parallel circuits, state that combined resistance is always less than the smallest individual branch resistor.",
        },
      ],
    },
    {
      id: "caie-igcse-0580",
      name: "Mathematics",
      qualification: "International GCSE",
      board: "Cambridge International",
      specCode: "0580",
      tierLabel: "Core & Extended",
      officialSpecUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-mathematics-0580/",
      officialPapersUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-mathematics-0580/past-papers/",
      linkedPaperQuery: "0580",
      topics: [
        {
          id: "0580-1",
          code: "E2",
          title: "Algebra, Functions and Graphs",
          summary: "Quadratics, algebraic fractions, simultaneous equations, composite/inverse functions, and differentiation.",
          keyFormulas: ["x = (-b ± √(b² - 4ac)) / 2a", "dy/dx of a xⁿ = a n xⁿ⁻¹"],
          subtopics: ["Completing the square", "Rearranging formulae", "Direct & inverse proportion", "Turning points & gradients"],
          examTip: "Never cancel individual terms in algebraic fractions — factorise numerator and denominator completely first.",
        },
        {
          id: "0580-2",
          code: "E6",
          title: "Trigonometry and Bearings",
          summary: "Right-angled trig, sine/cosine rules, triangle area, 3D trigonometry, and bearings.",
          keyFormulas: ["a / sin A = b / sin B", "a² = b² + c² - 2 b c cos A", "Area = ½ a b sin C"],
          subtopics: ["Exact values & quadrants", "Ambiguous case of sine rule", "3D diagonals & angles with planes"],
          examTip: "Keep full calculator accuracy during intermediate steps and round only your final answer to 3 s.f. (1 d.p. for angles).",
        },
      ],
    },
    {
      id: "edexcel-igcse-4ph1",
      name: "Physics",
      qualification: "International GCSE",
      board: "Pearson Edexcel",
      specCode: "4PH1",
      tierLabel: "Paper 1P & 2P",
      officialSpecUrl:
        "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/international-gcse-physics-2017.html",
      officialPapersUrl:
        "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
      linkedPaperQuery: "4PH1",
      topics: [
        {
          id: "4ph1-1",
          code: "Section 1",
          title: "Forces and Motion",
          summary: "SUVAT kinematics, stopping distances, Newton's laws, momentum, and moments.",
          keyFormulas: ["v² = u² + 2 a s", "F = (mv - mu) / t", "Moment = F × d⊥"],
          subtopics: ["Velocity-time area & gradient", "Crumple zones & impulse", "Centre of gravity & beam supports"],
          examTip: "Pearson Edexcel 4PH1 uses g = 10 N/kg unless stated otherwise — always check the front cover formula sheet.",
        },
        {
          id: "4ph1-2",
          code: "Section 2 & 4",
          title: "Electricity and Energy Transfers",
          summary: "Mains electricity, domestic safety, energy efficiency, conduction/convection, and work.",
          keyFormulas: ["E = I V t", "Efficiency = (Useful / Total) × 100%"],
          subtopics: ["Fuses, earthing & double insulation", "Thermal insulation design", "Power stations & renewables"],
          examTip: "Always show E = I × V × t with time converted to seconds, even for 1-mark substitution checks.",
        },
      ],
    },
    {
      id: "edexcel-gcse-1ma1",
      name: "Mathematics",
      qualification: "GCSE",
      board: "Pearson Edexcel",
      specCode: "1MA1",
      tierLabel: "Higher (Grades 4–9)",
      officialSpecUrl:
        "https://qualifications.pearson.com/en/qualifications/edexcel-gcses/mathematics-2015.html",
      officialPapersUrl:
        "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
      linkedPaperQuery: "1MA1",
      topics: [
        {
          id: "1ma1-1",
          code: "Higher A",
          title: "Algebraic Fractions, Surds & Simultaneous Equations",
          summary: "Linear-quadratic intersections, rationalising denominators, and inverse functions.",
          keyFormulas: ["(a + b)(a - b) = a² - b²"],
          subtopics: ["Algebraic proof", "Upper & lower bounds", "Quadratic inequalities"],
          examTip: "Write exact bounds using half the smallest unit of rounding (e.g. 14.6 to 1 d.p. → [14.55, 14.65)).",
        },
        {
          id: "1ma1-2",
          code: "Higher G",
          title: "Circle Theorems & Vectors",
          summary: "Formal geometric justifications and vector collinearity proofs.",
          keyFormulas: ["Angle at centre = 2 × angle at circumference"],
          subtopics: ["Alternate segment theorem", "Cyclic quadrilaterals", "Scalar multiples for parallel vectors"],
          examTip: "To prove collinearity, show PQ = k · QR AND explicitly write 'both share point Q'.",
        },
      ],
    },
    {
      id: "aqa-gcse-8463",
      name: "Physics",
      qualification: "GCSE",
      board: "AQA",
      specCode: "8463",
      tierLabel: "Higher Separate Science",
      officialSpecUrl: "https://www.aqa.org.uk/subjects/science/gcse/physics-8463",
      officialPapersUrl:
        "https://www.aqa.org.uk/subjects/science/gcse/physics-8463/assessment-resources",
      linkedPaperQuery: "8463",
      topics: [
        {
          id: "8463-1",
          code: "4.1–4.2",
          title: "Energy & National Grid Electricity",
          summary: "Specific heat capacity, insulation, filament lamp I-V behaviour, and transformers.",
          keyFormulas: ["ΔE = m c Δθ", "P = I² R", "E = P t"],
          subtopics: ["Efficiency & energy dissipation", "Required practical: SHC & I-V curves", "Step-up vs step-down grid efficiency"],
          examTip: "Link filament lamp resistance rise directly to increased lattice-ion vibration causing more frequent electron collisions.",
        },
        {
          id: "8463-2",
          code: "4.3–4.4",
          title: "Particle Model & Atomic Structure",
          summary: "Density, latent heat, gas pressure, nuclear equations, and half-life.",
          keyFormulas: ["ρ = m / V", "E = m L"],
          subtopics: ["Internal energy during phase change", "Alpha, beta & gamma decay equations", "Irradiation vs contamination"],
          examTip: "State explicitly that during boiling, thermal energy breaks intermolecular bonds — kinetic energy (temperature) stays constant.",
        },
      ],
    },
    {
      id: "ocr-gcse-j277",
      name: "Computer Science",
      qualification: "GCSE",
      board: "OCR",
      specCode: "J277",
      tierLabel: "Components 01 & 02",
      officialSpecUrl:
        "https://www.ocr.org.uk/qualifications/gcse/computer-science-j277-from-2020/",
      officialPapersUrl:
        "https://www.ocr.org.uk/qualifications/gcse/computer-science-j277-from-2020/assessment/",
      linkedPaperQuery: "Computer Science",
      topics: [
        {
          id: "j277-1",
          code: "1.1–1.2",
          title: "Systems Architecture & Data Representation",
          summary: "Von Neumann CPU registers, fetch-decode-execute cycle, binary, hex, and compression.",
          subtopics: ["ALU, CU, MAR, MDR, PC, ACC", "Clock speed, cache & cores", "Lossy vs lossless compression"],
          examTip: "Use exact register acronyms (MAR holds address, MDR holds data/instruction fetched from RAM).",
        },
      ],
    },
  ],
  "A-Level": [
    {
      id: "caie-alevel-9702",
      name: "Physics",
      qualification: "A-Level",
      board: "Cambridge International",
      specCode: "9702",
      tierLabel: "AS & A2 (Papers 1–5)",
      officialSpecUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/",
      officialPapersUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/past-papers/",
      linkedPaperQuery: "9702",
      topics: [
        {
          id: "9702-1",
          code: "AS 1–4",
          title: "Kinematics, Dynamics & Materials",
          summary: "Uncertainties, vector projectile motion, momentum conservation, and Young modulus.",
          keyFormulas: ["E = σ / ε = (F L) / (A x)", "Δx / x = Δa / a + Δb / b"],
          subtopics: ["Percentage uncertainty propagation", "Resolving forces on inclined planes", "Stress-strain elastic/plastic regions"],
          examTip: "Always quote final calculated quantities to the same number of significant figures as the least precise raw reading.",
        },
        {
          id: "9702-2",
          code: "AS 8–10",
          title: "Superposition & DC Circuits",
          summary: "Stationary waves, double-slit interference, diffraction gratings, and Kirchhoff's laws.",
          keyFormulas: ["λ = a x / D", "d sin θ = n λ", "V = E - I r"],
          subtopics: ["Path difference vs phase difference", "Internal resistance & lost volts", "Potentiometer null method"],
          examTip: "State 'coherent sources maintain a constant phase difference' for full interference marks.",
        },
      ],
    },
    {
      id: "caie-alevel-9709",
      name: "Mathematics",
      qualification: "A-Level",
      board: "Cambridge International",
      specCode: "9709",
      tierLabel: "Pure 1, Pure 3, Mech & Stats",
      officialSpecUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-mathematics-9709/",
      officialPapersUrl:
        "https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-mathematics-9709/past-papers/",
      linkedPaperQuery: "9709",
      topics: [
        {
          id: "9709-1",
          code: "P1",
          title: "Quadratics, Series, Trigonometry & Calculus",
          summary: "Discriminants, binomial expansion, circular measure, differentiation, and definite integration.",
          keyFormulas: ["s = r θ", "A = ½ r² θ", "V = π ∫ y² dx"],
          subtopics: ["Exact trig identities", "Chain rule & normal lines", "Volume of revolution about axes"],
          examTip: "Switch calculators to RADIANS before every circular measure or calculus trigonometric question.",
        },
      ],
    },
    {
      id: "edexcel-ial-wph11",
      name: "Physics",
      qualification: "International A-Level",
      board: "Pearson Edexcel",
      specCode: "WPH11",
      tierLabel: "Unit 1 Mechanics & Materials",
      officialSpecUrl:
        "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/physics-2018.html",
      officialPapersUrl:
        "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
      linkedPaperQuery: "WPH11",
      topics: [
        {
          id: "wph11-1",
          code: "Topic 1",
          title: "Mechanics, 2D Momentum & Moments",
          summary: "Inclined planes, Newton's 3rd Law pairs, 2D vector collisions, and tipping equilibrium.",
          keyFormulas: ["Σ F_x = m a_x", "W = F s cos θ", "p = m v"],
          subtopics: ["Free-body diagrams", "Elastic vs inelastic KE test", "Support reactions & tipping points"],
          examTip: "Newton's 3rd Law pairs MUST be the same type of force, equal magnitude, opposite direction, acting on two DIFFERENT bodies.",
        },
        {
          id: "wph11-2",
          code: "Topic 2",
          title: "Fluid Flow, Stokes' Law & Materials",
          summary: "Laminar vs turbulent flow, terminal velocity derivation, viscosity, and Young modulus.",
          keyFormulas: ["F = 6 π η r v", "U = ρ_f V g"],
          subtopics: ["Upthrust + drag = weight derivation", "Temperature effect on viscosity", "Area under force-extension graph"],
          examTip: "Always halve diameter to get radius BEFORE squaring in A = π r².",
        },
      ],
    },
    {
      id: "edexcel-ial-wma11",
      name: "Mathematics (Pure 1)",
      qualification: "International A-Level",
      specCode: "WMA11",
      board: "Pearson Edexcel",
      tierLabel: "Unit P1 (IAL)",
      officialSpecUrl:
        "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/mathematics-2018.html",
      officialPapersUrl:
        "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
      linkedPaperQuery: "WMA11",
      topics: [
        {
          id: "wma11-1",
          code: "P1",
          title: "Indices, Coordinate Geometry & Calculus",
          summary: "Fractional indices, discriminant ranges, perpendicular bisectors, tangents/normals, and integration.",
          keyFormulas: ["m₁ m₂ = -1", "b² - 4ac > 0", "∫ xⁿ dx = xⁿ⁺¹/(n+1) + c"],
          subtopics: ["Disguised quadratics", "Exact surd rationalisation", "Recovering constants from f'(x)"],
          examTip: "Always show the '+ c' constant of integration and substitute the given coordinate to prove its value.",
        },
      ],
    },
    {
      id: "aqa-alevel-7408",
      name: "Physics",
      qualification: "A-Level",
      board: "AQA",
      specCode: "7408",
      tierLabel: "Papers 1, 2 & 3",
      officialSpecUrl: "https://www.aqa.org.uk/subjects/science/as-and-a-level/physics-7408",
      officialPapersUrl:
        "https://www.aqa.org.uk/subjects/science/as-and-a-level/physics-7408/assessment-resources",
      linkedPaperQuery: "Physics",
      topics: [
        {
          id: "7408-1",
          code: "3.2",
          title: "Particles, Radiation & Quantum Phenomena",
          summary: "Quarks, leptons, Feynman diagrams, photoelectric effect, and wave-particle duality.",
          keyFormulas: ["h f = φ + E_k(max)", "λ = h / (m v)"],
          subtopics: ["Baryon & lepton conservation laws", "Stopping potential", "Energy levels & electron diffraction"],
          examTip: "Explain threshold frequency using one-to-one photon-electron energy transfer — wave theory cannot explain instantaneous emission.",
        },
      ],
    },
    {
      id: "ocr-alevel-h420",
      name: "Biology A",
      qualification: "A-Level",
      board: "OCR",
      specCode: "H420",
      tierLabel: "Modules 1–6",
      officialSpecUrl: "https://www.ocr.org.uk/qualifications/as-and-a-level/biology-a-h020-h420-from-2015/",
      officialPapersUrl: "https://www.ocr.org.uk/qualifications/as-and-a-level/biology-a-h020-h420-from-2015/assessment/",
      linkedPaperQuery: "Biology",
      topics: [
        {
          id: "h420-1",
          code: "Module 2",
          title: "Biological Membranes, Enzymes & Division",
          summary: "Fluid mosaic model, enzyme kinetics, mitotic index, and stem-cell differentiation.",
          subtopics: ["Water potential & osmosis", "Competitive vs non-competitive inhibition", "Meiosis & independent assortment"],
          examTip: "Specify hydrogen/ionic/disulfide bonds when discussing denaturation of tertiary protein structure.",
        },
      ],
    },
  ],
  SSC: [
    {
      id: "nctb-ssc-136",
      name: "Physics",
      qualification: "SSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "SSC-136",
      tierLabel: "CQ (50) + MCQ (25) + Practical (25)",
      officialSpecUrl: "https://nctb.gov.bd/",
      officialPapersUrl: "https://www.educationboard.gov.bd/",
      linkedPaperQuery: "SSC Physics",
      topics: [
        {
          id: "ssc136-1",
          code: "Ch 2–3",
          title: "Motion & Force",
          summary: "Scalar/vector quantities, equations of motion, Newton's laws, momentum conservation, and friction.",
          keyFormulas: ["v = u + at", "s = ut + ½at²", "v² = u² + 2as", "F = ma", "m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂"],
          subtopics: ["Distance-time & velocity-time graph analysis", "Falling bodies & acceleration due to gravity", "Recoil velocity & collision CQ problems", "Rolling vs sliding friction"],
          examTip: "In Creative Questions (CQ), state the given values with SI units first, then write the formula before substituting numbers to protect method marks in (c) and (d).",
        },
        {
          id: "ssc136-2",
          code: "Ch 4",
          title: "Work, Power and Energy",
          summary: "Mechanical work, kinetic & potential energy conservation, efficiency, and biomass/renewable sources.",
          keyFormulas: ["W = Fs cos θ", "E_k = ½mv²", "E_p = mgh", "P = W / t", "η = (Output / Input) × 100%"],
          subtopics: ["Transformation of energy in falling objects", "Pump power & motor efficiency calculations", "Nuclear & renewable power comparison"],
          examTip: "For height-ratio CQ (d) questions, equate total mechanical energy at the top to E_k + E_p at height x instead of guessing intermediate velocities.",
        },
        {
          id: "ssc136-3",
          code: "Ch 11",
          title: "Current Electricity",
          summary: "Ohm's law, series & parallel equivalent resistance, electrical power, and kilowatt-hour billing.",
          keyFormulas: ["V = IR", "R_s = R₁ + R₂", "1/R_p = 1/R₁ + 1/R₂", "P = VI = V²/R", "Unit (kWh) = (P × t) / 1000"],
          subtopics: ["Mixed-network equivalent resistance", "Branch current division", "Household fuse & earthing safety", "Monthly electricity bill CQ"],
          examTip: "Draw the simplified circuit after combining each parallel branch so examiners can verify your intermediate R_p steps.",
        },
      ],
    },
    {
      id: "nctb-ssc-109",
      name: "Mathematics",
      qualification: "SSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "SSC-109",
      tierLabel: "CQ (70) + MCQ (30)",
      officialSpecUrl: "https://nctb.gov.bd/",
      officialPapersUrl: "https://www.educationboard.gov.bd/",
      linkedPaperQuery: "SSC Math",
      topics: [
        {
          id: "ssc109-1",
          code: "Ch 3 & 4",
          title: "Algebraic Expressions, Exponents & Logarithms",
          summary: "Factorization, remainder/factor theorems, laws of indices, and logarithmic equations.",
          keyFormulas: ["(a + b)³ = a³ + b³ + 3ab(a + b)", "log_a(MN) = log_a M + log_a N", "log_a(Mⁿ) = n log_a M"],
          subtopics: ["Proving identities with a + 1/a substitutions", "Factor theorem for cubic polynomials", "Base-change proofs in logarithms"],
          examTip: "State the domain restriction (base > 0, base ≠ 1, argument > 0) whenever solving logarithmic equations.",
        },
        {
          id: "ssc109-2",
          code: "Ch 9 & 10",
          title: "Trigonometric Ratios, Distance & Elevation",
          summary: "Exact trig identities, angle of elevation/depression, and multi-triangle height problems.",
          keyFormulas: ["sin²θ + cos²θ = 1", "sec²θ - tan²θ = 1", "cosec²θ - cot²θ = 1"],
          subtopics: ["Standard angle values (0°–90°)", "Broken tree & tower shadow CQ problems", "Dual observation point heights"],
          examTip: "Sketch a clean labelled right-angled triangle with the angle of elevation marked from the horizontal before writing any tan/sin/cos ratio.",
        },
      ],
    },
    {
      id: "nctb-ssc-137",
      name: "Chemistry",
      qualification: "SSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "SSC-137",
      tierLabel: "CQ (50) + MCQ (25) + Practical (25)",
      officialSpecUrl: "https://nctb.gov.bd/",
      officialPapersUrl: "https://www.educationboard.gov.bd/",
      linkedPaperQuery: "SSC Chemistry",
      topics: [
        {
          id: "ssc137-1",
          code: "Ch 6",
          title: "Concept of Mole and Chemical Counting",
          summary: "Avogadro's number, molar volume, molarity, limiting reactant, percentage composition, and empirical formula.",
          keyFormulas: ["n = m / M = V(L) / 22.4", "S = (1000 × w) / (M × V_mL)"],
          subtopics: ["STP gas volume conversions", "Limiting reactant identification", "Empirical & molecular formula derivation"],
          examTip: "Always balance the chemical equation FIRST — every limiting-reactant and percentage-yield CQ depends on mole ratios.",
        },
        {
          id: "ssc137-2",
          code: "Ch 7 & 11",
          title: "Chemical Reactions & Mineral Resources (Fossil)",
          summary: "Redox oxidation numbers, Le Chatelier's principle, hydrocarbons, alcohols, and organic acids.",
          subtopics: ["Oxidation-reduction half-equations", "Temperature & pressure equilibrium shifts", "Alkane, alkene & alkyne distinction tests"],
          examTip: "Clearly separate oxidation (loss of e⁻) and reduction (gain of e⁻) when justifying redox reactions in CQ (c)/(d).",
        },
      ],
    },
  ],
  HSC: [
    {
      id: "nctb-hsc-174",
      name: "Physics 1st Paper",
      qualification: "HSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "HSC-174",
      tierLabel: "CQ (50) + MCQ (25) + Practical (25)",
      officialSpecUrl: "https://nctb.gov.bd/",
      officialPapersUrl: "https://www.educationboard.gov.bd/",
      linkedPaperQuery: "HSC Physics",
      topics: [
        {
          id: "hsc174-1",
          code: "Ch 2",
          title: "Vectors",
          summary: "Vector resolution, river-boat kinematics, dot/cross products, gradient, divergence, and curl.",
          keyFormulas: ["R = √(P² + Q² + 2PQ cos α)", "A · B = AB cos θ", "|A × B| = AB sin θ"],
          subtopics: ["Shortest-time vs shortest-path river crossing", "Rain-umbrella relative velocity", "Area of parallelogram & triangle via cross product", "Irrotational & solenoidal vector fields"],
          examTip: "Verify the angle α between tail-to-tail vectors before computing resultant magnitude or shortest-path angle cos α = −u/v.",
        },
        {
          id: "hsc174-2",
          code: "Ch 4",
          title: "Newtonian Mechanics",
          summary: "Torque, moment of inertia, parallel/perpendicular axis theorems, angular momentum, and road banking.",
          keyFormulas: ["τ = I α", "L = I ω", "tan θ = v² / (r g)", "K_rot = ½ I ω²"],
          subtopics: ["Moment of inertia of rod, disc & ring", "Conservation of angular momentum", "Banking angle & safe cornering speed", "Elastic vs inelastic collision formulas"],
          examTip: "Always state whether the banking angle includes friction; if smooth road is specified, use tan θ = v² / (rg) directly.",
        },
        {
          id: "hsc174-3",
          code: "Ch 8",
          title: "Periodic Motion",
          summary: "Simple harmonic motion (SHM), differential equation derivation, energy exchange, and simple pendulums.",
          keyFormulas: ["d²x/dt² + ω²x = 0", "T = 2π √(L / g)", "v = ω √(A² - x²)"],
          subtopics: ["Phase & epoch interpretation", "Seconds pendulum length & time-gain/loss", "Variation of T with altitude/depth/lift acceleration"],
          examTip: "Show how g_eff changes when a pendulum moves to a hill or inside an accelerating elevator before computing lost/gained seconds per day.",
        },
      ],
    },
    {
      id: "nctb-hsc-265",
      name: "Higher Mathematics 1st Paper",
      qualification: "HSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "HSC-265",
      tierLabel: "CQ (50) + MCQ (25) + Practical (25)",
      officialSpecUrl: "https://nctb.gov.bd/",
      officialPapersUrl: "https://www.educationboard.gov.bd/",
      linkedPaperQuery: "HSC Math",
      topics: [
        {
          id: "hsc265-1",
          code: "Ch 1",
          title: "Matrices and Determinants",
          summary: "Matrix multiplication, inverse via adjoint/cofactor, Cramer's rule, and determinant properties.",
          keyFormulas: ["A⁻¹ = (1 / |A|) adj(A)", "x = D_x / D"],
          subtopics: ["Singular vs non-singular matrices", "Symmetric & skew-symmetric decomposition", "Row/column operations to factor determinants"],
          examTip: "Always confirm |A| ≠ 0 explicitly before inverting a matrix or invoking Cramer's rule.",
        },
        {
          id: "hsc265-2",
          code: "Ch 9 & 10",
          title: "Differentiation & Integration",
          summary: "Limits, L'Hôpital-free algebraic limits, chain/implicit differentiation, maxima-minima, and definite area integrals.",
          keyFormulas: ["lim (sin x / x) = 1", "∫ u dv = uv − ∫ v du"],
          subtopics: ["Tangent & normal equations", "Local maxima/minima via second derivative test", "Integration by substitution & parts", "Area bounded by curves"],
          examTip: "Remember to change BOTH limits of integration whenever you perform a u-substitution in a definite integral.",
        },
      ],
    },
    {
      id: "nctb-hsc-176",
      name: "Chemistry 1st Paper",
      qualification: "HSC (English Version)",
      board: "NCTB (Bangladesh)",
      specCode: "HSC-176",
      tierLabel: "CQ (50) + MCQ (25) + Practical (25)",
      officialSpecUrl: "https://nctb.gov.bd/",
      officialPapersUrl: "https://www.educationboard.gov.bd/",
      linkedPaperQuery: "HSC Chemistry",
      topics: [
        {
          id: "hsc176-1",
          code: "Ch 2",
          title: "Qualitative Chemistry",
          summary: "Quantum numbers, Bohr atomic model, Hydrogen spectra (Rydberg), solubility product (K_sp), and common-ion effect.",
          keyFormulas: ["1/λ = R_H (1/n₁² − 1/n₂²)", "K_sp = [A^m+]^n [B^n−]^m"],
          subtopics: ["Allowed quantum number sets (n, l, m, s)", "Precipitation prediction via K_ip vs K_sp", "Flame test colours & cation/anion confirmation"],
          examTip: "Compare Ionic Product (K_ip) directly against K_sp and state 'K_ip > K_sp, therefore precipitation occurs' for full marks.",
        },
        {
          id: "hsc176-2",
          code: "Ch 4",
          title: "Chemical Changes",
          summary: "Rate laws, activation energy, K_p vs K_c equilibrium, pH of weak acids/bases, buffer solutions, and Hess's law.",
          keyFormulas: ["K_p = K_c (RT)^Δn", "pH = pK_a + log([Salt]/[Acid])"],
          subtopics: ["Derivation of K_p/K_c relation", "Henderson-Hasselbalch buffer calculations", "Enthalpy of neutralization & bond energy"],
          examTip: "Double-check the value of Δn using ONLY gaseous moles (n_products(g) − n_reactants(g)), ignoring solids and liquids.",
        },
      ],
    },
  ],
};
