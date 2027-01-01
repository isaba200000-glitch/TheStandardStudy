/* ───────────────────────────────────────────────────────────────────────────
 * TheStandardStudy — Verified Official Chapter Lists (Researched 2025–2028)
 * Strictly board-isolated specifications:
 *   • Cambridge IGCSE Physics (0625 — 2026–2028): 6 topics incl. Space physics
 *   • Pearson Edexcel IGCSE Physics (4PH1): 8 topics incl. Astrophysics
 *   • AQA GCSE Physics (8463): 8 topics incl. Space physics (Triple only)
 *   • Cambridge AS & A Level Physics (9702 — 2025–2027): all 25 topics
 *   • Pearson Edexcel IGCSE English Language B (4EB1): 3 Paper 1 sections + Spoken
 *   • Cambridge AS & A Level English Language (9093): Papers 1–4
 *   • Pearson Edexcel IAL English Language (WEN01–WEN04): Units 1–4
 *   • NCTB SSC Physics (136 — 14 ch), Chemistry (137 — 12 ch), Biology (138 — 14 ch)
 *   • NCTB HSC Physics 1st Paper (174 — 10 ch), 2nd Paper (175 — 11 ch incl. Astronomy)
 *
 * Total detailed chapters in this module: 118+ verified syllabus chapters.
 * ────────────────────────────────────────────────────────────────────────── */

export interface ResearchedTopic {
  id: string;
  code: string;
  title: string;
  titleBn?: string;
  summary: string;
  keyFormulas?: string[];
  subtopics: string[];
  examTip: string;
  cqFocus?: string;
}

export const RESEARCHED_SYLLABUS_TOPICS: Record<string, ResearchedTopic[]> = {
  /* ── 1. Cambridge IGCSE Physics (0625 — 2026–2028) — 6 topics ─────────── */
  "caie-igcse-0625": [
    {
      id: "0625-1",
      code: "Topic 1",
      title: "Motion, forces and energy",
      summary: "Measurement, speed-time graphs, Newton's laws, momentum, moments, density, energy stores, work, power, and pressure.",
      keyFormulas: ["v = s/t", "a = (v−u)/t", "F = ma", "p = mv", "ρ = m/V", "W = Fd", "P = E/t"],
      subtopics: ["1.1 Physical quantities & measurement", "1.2 Motion & graphs", "1.3 Mass & weight", "1.4 Density", "1.5 Forces, springs & moments", "1.6 Momentum (Extended)", "1.7 Energy, work & power", "1.8 Pressure"],
      examTip: "Always state whether a graph gradient gives speed (d-t) or acceleration (v-t), and area under v-t gives distance.",
    },
    {
      id: "0625-2",
      code: "Topic 2",
      title: "Thermal physics",
      summary: "Kinetic particle model, gas laws, thermal expansion, specific heat capacity, phase changes, conduction, convection, and radiation.",
      keyFormulas: ["p₁V₁ = p₂V₂", "E = mcΔθ", "L = E/m"],
      subtopics: ["2.1 Kinetic particle model of matter", "2.2 Thermal properties & temperature", "2.3 Transfer of thermal energy"],
      examTip: "Convert Celsius to Kelvin (+273) in pressure-volume and kinetic energy explanations.",
    },
    {
      id: "0625-3",
      code: "Topic 3",
      title: "Waves",
      summary: "Wave properties, reflection, refraction, Snell's law, total internal reflection, converging/diverging lenses, electromagnetic spectrum, and sound.",
      keyFormulas: ["v = fλ", "n = sin(i)/sin(r)", "sin(c) = 1/n", "T = 1/f"],
      subtopics: ["3.1 General properties of waves", "3.2 Light & lenses", "3.3 Electromagnetic spectrum", "3.4 Sound & ultrasound"],
      examTip: "Draw rays from the object tip through the optical centre and principal focus, marking arrows on every ray.",
    },
    {
      id: "0625-4",
      code: "Topic 4",
      title: "Electricity and magnetism",
      summary: "Magnetic fields, static charge, current/p.d./resistance, series & parallel circuits, potential dividers, electrical safety, motors, generators, and transformers.",
      keyFormulas: ["I = Q/t", "V = IR", "P = IV = I²R", "E = IVt", "Vₚ/Vₛ = Nₚ/Nₛ"],
      subtopics: ["4.1 Simple phenomena of magnetism", "4.2 Electrical quantities", "4.3 Electric circuits", "4.4 Electrical safety", "4.5 Electromagnetic effects"],
      examTip: "For transformers, always check Nₚ and Nₛ match primary and secondary coils before calculating output voltage.",
    },
    {
      id: "0625-5",
      code: "Topic 5",
      title: "Nuclear physics",
      summary: "Atomic nucleus structure, isotopes, fission/fusion, background radiation, alpha/beta/gamma properties, decay equations, half-life, and safety.",
      keyFormulas: ["A = Z + N", "Half-life decay: N = N₀ / 2ⁿ"],
      subtopics: ["5.1 The nuclear model of the atom", "5.2 Radioactivity & half-life"],
      examTip: "Subtract background count rate BEFORE calculating half-life from experimental count-rate tables.",
    },
    {
      id: "0625-6",
      code: "Topic 6",
      title: "Space physics",
      summary: "Earth & Solar System motion, orbital speed, life cycle of stars, light-years, redshift, Cosmic Microwave Background (CMB), and Hubble's law.",
      keyFormulas: ["v = 2πr / T", "v = H₀d", "t ≈ 1/H₀"],
      subtopics: ["6.1 Earth and the Solar System", "6.2 Stars and the Universe (light-year, redshift, CMB, Hubble constant)"],
      examTip: "Explain BOTH redshift of distant galaxies and CMB radiation as independent evidence supporting the Big Bang theory.",
    },
  ],

  /* ── 2. Pearson Edexcel IGCSE Physics (4PH1) — 8 topics ───────────────── */
  "edexcel-igcse-4ph1": [
    {
      id: "4ph1-1",
      code: "Topic 1",
      title: "Forces and motion",
      summary: "Movement & position, forces, shape, Newton's laws, stopping distance, momentum, and moments.",
      keyFormulas: ["v² = u² + 2as", "F = ma", "p = mv", "Moment = F × d"],
      subtopics: ["Units & kinematics graphs", "Forces & Hooke's law", "Momentum & collisions", "Turning effects & equilibrium"],
      examTip: "Pearson Edexcel 4PH1 specifies g = 10 N/kg unless stated otherwise — read the formula sheet carefully.",
    },
    {
      id: "4ph1-2",
      code: "Topic 2",
      title: "Electricity",
      summary: "Mains electricity, fuses/earthing, voltage, current, resistance, I-V graphs, charge, and static electricity.",
      keyFormulas: ["E = IVt", "Q = It", "V = IR", "P = IV"],
      subtopics: ["Mains safety & insulation", "Energy & power in circuits", "Series & parallel networks", "Electric charge & electrostatic uses"],
      examTip: "Distinguish double insulation (plastic casing, no earth needed) from an earth wire redirecting fault current.",
    },
    {
      id: "4ph1-3",
      code: "Topic 3",
      title: "Waves",
      summary: "Transverse/longitudinal waves, EM spectrum, reflection, refraction, critical angle, TIR, and sound waves.",
      keyFormulas: ["v = fλ", "n = sin(i)/sin(r)", "sin(c) = 1/n"],
      subtopics: ["Wave properties & Doppler effect", "Electromagnetic spectrum risks", "Light refraction & fibre optics", "Sound & oscilloscope traces"],
      examTip: "On oscilloscope traces, convert time-base ms/div into seconds before computing frequency f = 1/T.",
    },
    {
      id: "4ph1-4",
      code: "Topic 4",
      title: "Energy resources and energy transfers",
      summary: "Energy stores, efficiency, conduction/convection/radiation, work, power, and electricity generation.",
      keyFormulas: ["Efficiency = (useful / total) × 100%", "W = Fd", "GPE = mgh", "KE = ½mv²"],
      subtopics: ["Conservation & Sankey diagrams", "Thermal energy transfer", "Work done & power", "Renewable vs non-renewable resources"],
      examTip: "Remember Sankey diagram arrow widths must stay proportional to energy values in joules.",
    },
    {
      id: "4ph1-5",
      code: "Topic 5",
      title: "Solids, liquids and gases",
      summary: "Density, fluid pressure, phase changes, specific heat capacity, Kelvin scale, and ideal gas laws.",
      keyFormulas: ["ρ = m/V", "p = hρg", "p₁/T₁ = p₂/T₂", "p₁V₁ = p₂V₂", "ΔQ = mcΔT"],
      subtopics: ["Density & liquid pressure", "Changes of state", "Specific heat capacity (Paper 2P)", "Ideal gas molecules & Kelvin"],
      examTip: "Always convert °C to K (T = °C + 273) whenever applying p₁/T₁ = p₂/T₂.",
    },
    {
      id: "4ph1-6",
      code: "Topic 6",
      title: "Magnetism and electromagnetism",
      summary: "Magnetic fields, solenoids, Fleming's left-hand rule, DC motors, electromagnetic induction, and transformers.",
      keyFormulas: ["Vₚ/Vₛ = nₚ/nₛ", "VₚIₚ = VₛIₛ"],
      subtopics: ["Permanent & induced magnets", "Motor effect & left-hand rule", "Electromagnetic induction", "Step-up / step-down transformers"],
      examTip: "Use Fleming's LEFT-hand rule for motors (force produced) and Lenz's/Faraday's law wording for generators.",
    },
    {
      id: "4ph1-7",
      code: "Topic 7",
      title: "Radioactivity and particles",
      summary: "Atomic structure, ionising radiation, decay equations, half-life, nuclear fission reactors, and fusion.",
      keyFormulas: ["A_initial = A_products", "Z_initial = Z_products"],
      subtopics: ["Atomic isotopes", "Alpha, beta & gamma", "Half-life & contamination", "Fission control rods & moderator"],
      examTip: "State clearly that the moderator slows neutrons while control rods absorb neutrons.",
    },
    {
      id: "4ph1-8",
      code: "Topic 8",
      title: "Astrophysics",
      summary: "Orbital motion, stellar evolution & HR diagram, absolute magnitude, Doppler redshift, CMB, and Big Bang theory.",
      keyFormulas: ["v = 2πr / T", "(λ−λ₀)/λ₀ = v/c"],
      subtopics: ["8.1 Motion in the universe (orbits & gravity)", "8.2 Stellar evolution (main sequence, red giant, supernova, neutron star/black hole)", "8.3 Cosmology (redshift, CMB, Big Bang)"],
      examTip: "Quote exact stellar mass thresholds conceptually: Sun-like stars end as white dwarfs; massive stars collapse to neutron stars or black holes.",
    },
  ],

  /* ── 3. AQA GCSE Physics (8463) — 8 topics ────────────────────────────── */
  "aqa-gcse-8463": [
    {
      id: "8463-1",
      code: "Topic 1",
      title: "Energy",
      summary: "Energy stores & transfers, KE/GPE/elastic, specific heat capacity required practical, power, efficiency, and resources (Paper 1).",
      keyFormulas: ["Eₖ = ½mv²", "Eₚ = mgh", "ΔE = mcΔθ", "P = E/t"],
      subtopics: ["Energy stores & systems", "SHC practical", "Power & efficiency", "National & global energy resources"],
      examTip: "Never write 'energy is used up' — write 'energy is dissipated to the thermal store of the surroundings'.",
    },
    {
      id: "8463-2",
      code: "Topic 2",
      title: "Electricity",
      summary: "Circuits, I-V characteristics, LDR/thermistor, domestic mains, National Grid, and static electric fields (Paper 1).",
      keyFormulas: ["Q = It", "V = IR", "P = VI = I²R", "E = QV"],
      subtopics: ["Standard circuit symbols", "Required practical: resistance & I-V", "Domestic mains & National Grid", "Static electricity (Triple)"],
      examTip: "Explain National Grid high voltage = low current = lower I²R thermal loss in cables.",
    },
    {
      id: "8463-3",
      code: "Topic 3",
      title: "Particle model of matter",
      summary: "Density required practical, internal energy, specific latent heat, and gas pressure/volume (Paper 1).",
      keyFormulas: ["ρ = m/V", "E = mL", "pV = constant"],
      subtopics: ["States of matter & density", "Internal energy & phase plateaus", "Specific latent heat", "Gas motion & pressure (Triple)"],
      examTip: "During boiling or melting, kinetic energy stays constant while potential energy increases.",
    },
    {
      id: "8463-4",
      code: "Topic 4",
      title: "Atomic structure",
      summary: "Atomic models, plum pudding vs nuclear, isotopes, alpha/beta/gamma decay, half-life, fission, and fusion (Paper 1).",
      subtopics: ["Development of the atomic model", "Nuclear decay equations", "Irradiation vs contamination", "Fission & fusion (Triple)"],
      examTip: "Contamination means radioactive material is ON/IN an object; irradiation means exposure to waves/particles.",
    },
    {
      id: "8463-5",
      code: "Topic 5",
      title: "Forces",
      summary: "Scalars/vectors, moments, gears, fluid pressure, motion graphs, SUVAT, Newton's laws, stopping distance, and momentum (Paper 2).",
      keyFormulas: ["W = mg", "F = ke", "v²−u² = 2as", "p = mv", "F = Δp/Δt"],
      subtopics: ["Forces & elasticity", "Moments, levers & gears (Triple)", "Pressure in fluids (Triple)", "Kinematics, Newton's laws & momentum"],
      examTip: "In airbag/crumple-zone questions, explicitly write 'increases collision time t, reducing rate of change of momentum'.",
    },
    {
      id: "8463-6",
      code: "Topic 6",
      title: "Waves",
      summary: "Ripple tank practical, EM waves, reflection/refraction, lenses, colour, sound/ultrasound, and black-body radiation (Paper 2).",
      keyFormulas: ["v = fλ", "T = 1/f", "M = image height / object height"],
      subtopics: ["Transverse & longitudinal waves", "EM spectrum & Leslie cube", "Lenses & ray diagrams (Triple)", "Sound, seismic waves & black bodies (Triple)"],
      examTip: "Remember: waves transfer energy and information, NOT matter.",
    },
    {
      id: "8463-7",
      code: "Topic 7",
      title: "Magnetism and electromagnetism",
      summary: "Magnetic fields, solenoids, Fleming's left-hand rule, electric motors, loudspeakers, generators, and transformers (Paper 2).",
      keyFormulas: ["F = BIl", "Vₚ/Vₛ = nₚ/nₛ"],
      subtopics: ["Poles & magnetic flux density", "Motor effect (Higher)", "Generator effect & microphones (Triple)", "Transformers (Triple)"],
      examTip: "Always specify whether the coil cuts magnetic field lines at right angles for maximum force.",
    },
    {
      id: "8463-8",
      code: "Topic 8",
      title: "Space physics (Triple only)",
      summary: "Solar system formation, star life cycle, orbital motion & satellites, redshift, Big Bang, and dark matter/energy (Paper 2).",
      subtopics: ["Formation of the Solar System", "Life cycle of stars & fusion of heavy elements", "Circular orbits (changing velocity, constant speed)", "Redshift & accelerating universe"],
      examTip: "Explain why satellites accelerate even at constant speed: velocity changes continuously because direction changes.",
    },
  ],

  /* ── 4. Cambridge AS & A Level Physics (9702 — 2025–2027) — 25 topics ── */
  "caie-alevel-9702": [
    { id: "9702-1", code: "AS 1", title: "Physical quantities and units", summary: "SI base units, homogeneity, prefixes, random/systematic errors, uncertainties, scalars and vectors.", subtopics: ["SI base units", "Uncertainties & percentage error", "Vector resolution"], examTip: "Combine percentage uncertainties when multiplying or dividing quantities." },
    { id: "9702-2", code: "AS 2", title: "Kinematics", summary: "SUVAT equations, displacement/velocity/acceleration graphs, free fall, and projectile motion.", keyFormulas: ["v = u + at", "s = ut + ½at²", "v² = u² + 2as"], subtopics: ["Linear motion graphs", "Projectile components", "Determining g experimentally"], examTip: "Treat horizontal (a = 0) and vertical (a = −9.81 m/s²) components completely independently." },
    { id: "9702-3", code: "AS 3", title: "Dynamics", summary: "Momentum, Newton's laws, drag, terminal velocity, and elastic vs inelastic collisions.", keyFormulas: ["F = Δp/Δt", "u₁ − u₂ = v₂ − v₁ (elastic)"], subtopics: ["Impulse & momentum conservation", "Non-uniform acceleration", "Collision analysis"], examTip: "For elastic collisions, check relative speed of approach equals relative speed of separation." },
    { id: "9702-4", code: "AS 4", title: "Forces, density and pressure", summary: "Turning effects, couples, torque, equilibrium triangle of forces, density, and upthrust.", keyFormulas: ["p = hρg", "F_upthrust = ρVg"], subtopics: ["Equilibrium conditions", "Torque of a couple", "Hydrostatic pressure & Archimedes"], examTip: "A couple requires two equal, opposite, parallel forces producing pure rotation." },
    { id: "9702-5", code: "AS 5", title: "Work, energy and power", summary: "Work-energy principle, gravitational potential, kinetic energy, efficiency, and power.", keyFormulas: ["P = Fv", "ΔEₚ = mgΔh"], subtopics: ["Energy conservation", "Efficiency calculations", "Mechanical power P = Fv"], examTip: "Use P = Fv directly for vehicles moving at constant speed against drag." },
    { id: "9702-6", code: "AS 6", title: "Deformation of solids", summary: "Stress, strain, Young modulus, elastic vs plastic deformation, and area under force-extension graphs.", keyFormulas: ["E = σ/ε = FL/Ax", "W = ½Fx"], subtopics: ["Hooke's law & elastic limit", "Young modulus experiment", "Hysteresis & loading/unloading"], examTip: "State units of Young modulus (Pa or N m⁻²) and watch mm/cm² conversions." },
    { id: "9702-7", code: "AS 7", title: "Waves", summary: "Progressive waves, phase difference, intensity ∝ amplitude², Doppler effect, EM spectrum, and polarisation.", keyFormulas: ["I ∝ A²", "f₀ = fₛv/(v ± vₛ)", "I = I₀cos²θ"], subtopics: ["CRO & phase difference", "Sound Doppler shift", "Malus's law polarisation"], examTip: "Only transverse waves can be polarised — never sound waves." },
    { id: "9702-8", code: "AS 8", title: "Superposition", summary: "Stationary waves, diffraction, Young's double-slit interference, and diffraction gratings.", keyFormulas: ["λ = ax/D", "d sinθ = nλ"], subtopics: ["Nodes & antinodes", "Double-slit fringe spacing", "Diffraction grating max order"], examTip: "Round down max order n = d/λ to the nearest integer — never round up." },
    { id: "9702-9", code: "AS 9", title: "Electricity", summary: "Charge drift velocity I = Anvq, p.d./e.m.f., resistivity, I-V curves, and power.", keyFormulas: ["I = Anvq", "R = ρL/A"], subtopics: ["Drift velocity model", "Ohm's law & filament lamps", "Resistivity"], examTip: "Clearly separate e.m.f. (work done per unit charge by source) from p.d. (in external circuit)." },
    { id: "9702-10", code: "AS 10", title: "D.C. circuits", summary: "Kirchhoff's 1st & 2nd laws, internal resistance, potential dividers, and potentiometer nulls.", keyFormulas: ["V = E − Ir", "V_out = V_in × R₂/(R₁+R₂)"], subtopics: ["Internal resistance", "Kirchhoff loop equations", "LDR/thermistor dividers"], examTip: "Link Kirchhoff's 1st law to conservation of charge and 2nd law to conservation of energy." },
    { id: "9702-11", code: "AS 11", title: "Particle physics", summary: "Nuclear scattering, fundamental leptons & quarks, beta⁺/beta⁻ decay, and conservation laws.", subtopics: ["Rutherford alpha scattering", "Hadrons (baryons/mesons) vs leptons", "Quark flavour changes in β decay"], examTip: "In β⁻ decay a down quark changes to an up quark emitting e⁻ and antineutrino." },
    { id: "9702-12", code: "A2 12", title: "Motion in a circle", summary: "Radians, angular velocity ω, centripetal acceleration, and banked/vertical circular motion.", keyFormulas: ["v = rω", "a = rω² = v²/r", "F = mrω²"], subtopics: ["Radian measure", "Centripetal force vectors", "Conical pendulum & vertical loops"], examTip: "Centripetal force is NOT a new force — identify gravity, tension, or friction providing it." },
    { id: "9702-13", code: "A2 13", title: "Gravitational fields", summary: "Newton's law of gravitation, field strength, gravitational potential, and geostationary orbits.", keyFormulas: ["F = GMm/r²", "φ = −GM/r"], subtopics: ["Point-mass fields", "Potential energy U = −GMm/r", "Escape velocity & satellites"], examTip: "Remember gravitational potential φ is always negative because zero is defined at infinity." },
    { id: "9702-14", code: "A2 14", title: "Temperature", summary: "Thermal equilibrium, thermodynamic Kelvin scale, specific heat capacity, and latent heat.", keyFormulas: ["T/K = θ/°C + 273.15", "Q = mcΔT"], subtopics: ["Absolute zero", "Electrical SHC method", "Latent heat of fusion/vaporisation"], examTip: "Absolute zero is where all substances have minimum internal energy, not zero mass." },
    { id: "9702-15", code: "A2 15", title: "Ideal gases", summary: "Mole calculations, ideal gas equation pV = nRT, kinetic theory derivation, and r.m.s. speed.", keyFormulas: ["pV = nRT = NkT", "pV = ⅓Nm<c²>", "Eₖ = 3/2 kT"], subtopics: ["Assumptions of kinetic theory", "Mean translational KE", "Molecular speed calculations"], examTip: "Watch units: T in K, p in Pa, V in m³ whenever substituting into pV = nRT." },
    { id: "9702-16", code: "A2 16", title: "Thermodynamics", summary: "First law of thermodynamics ΔU = q + W, internal energy, and work done by/on expanding gases.", keyFormulas: ["W = pΔV", "ΔU = q + W"], subtopics: ["Sign conventions", "Isothermal & isobaric processes", "Internal energy of ideal gas"], examTip: "Clearly state whether work W is done ON the gas (+W) or BY the gas (−W) in ΔU = q + W." },
    { id: "9702-17", code: "A2 17", title: "Oscillations", summary: "Simple harmonic motion (SHM), a = −ω²x, energy graphs, damping, and resonance.", keyFormulas: ["a = −ω²x", "x = x₀sin(ωt)", "v = ±ω√(x₀²−x²)"], subtopics: ["Defining SHM", "Phase & energy exchange", "Critical damping & forced resonance"], examTip: "Always state BOTH parts of SHM: acceleration proportional to displacement AND directed towards equilibrium." },
    { id: "9702-18", code: "A2 18", title: "Electric fields", summary: "Uniform & radial fields, Coulomb's law, electric potential, and work in electric fields.", keyFormulas: ["E = ΔV/Δd", "F = Qq/(4πε₀r²)", "V = Q/(4πε₀r)"], subtopics: ["Parallel plate deflection", "Inverse-square Coulomb law", "Potential gradients"], examTip: "Electric field lines run perpendicular to equipotential surfaces." },
    { id: "9702-19", code: "A2 19", title: "Capacitance", summary: "C = Q/V, series/parallel combinations, stored energy ½QV, and RC exponential discharge.", keyFormulas: ["E = ½CV² = ½QV", "x = x₀e^(−t/RC)"], subtopics: ["Capacitor networks", "Time constant τ = RC", "Half-time of discharge"], examTip: "Energy stored equals ½CV² (NOT CV²) because voltage builds up linearly during charging." },
    { id: "9702-20", code: "A2 20", title: "Magnetic fields", summary: "Flux density B, F = BIl sinθ, Hall voltage, velocity selector, electromagnetic induction, and Faraday/Lenz laws.", keyFormulas: ["F = BQv sinθ", "V_H = BI/(ntq)", "E = −NΔΦ/Δt"], subtopics: ["Hall probe derivation", "Charged particle circular paths", "Magnetic flux linkage & Lenz's law"], examTip: "In circular motion of an electron in a B-field, equate BQv = mv²/r to find momentum or radius." },
    { id: "9702-21", code: "A2 21", title: "Alternating currents", summary: "Sinusoidal AC, r.m.s. values, power, half/full-wave rectification, and smoothing capacitors.", keyFormulas: ["V_rms = V₀/√2", "P_mean = ½P₀"], subtopics: ["r.m.s. definitions", "Bridge rectifier circuits", "Capacitor smoothing ripple"], examTip: "Larger RC time constant produces smaller ripple voltage across a smoothing capacitor." },
    { id: "9702-22", code: "A2 22", title: "Quantum physics", summary: "Photons, photoelectric effect, Einstein's equation, wave-particle duality, de Broglie λ, and line spectra.", keyFormulas: ["E = hf", "hf = Φ + ½mv_max²", "λ = h/p"], subtopics: ["Threshold frequency & stopping potential", "Electron diffraction", "Emission & absorption spectra"], examTip: "Explain why intensity raises photocurrent (more photons/s) but NOT max KE (fixed hf)." },
    { id: "9702-23", code: "A2 23", title: "Nuclear physics", summary: "Mass defect, E = mc², binding energy per nucleon, fission/fusion, and exponential decay N = N₀e^(−λt).", keyFormulas: ["ΔE = Δmc²", "A = λN", "t½ = ln(2)/λ"], subtopics: ["Binding energy curve", "Decay constant λ", "Activity calculations"], examTip: "Convert unified atomic mass units (u) using 1 u = 1.66×10⁻²⁷ kg before E = mc²." },
    { id: "9702-24", code: "A2 24", title: "Medical physics", summary: "Ultrasound piezoelectric transducers, acoustic impedance, X-ray attenuation, CT scans, and PET tracers.", keyFormulas: ["Z = ρc", "I = I₀e^(−μx)"], subtopics: ["Ultrasound reflection ratio", "X-ray spectrum & attenuation", "PET gamma pair detection"], examTip: "Explain why coupling gel eliminates air gap impedance mismatch in ultrasound." },
    { id: "9702-25", code: "A2 25", title: "Astronomy and cosmology", summary: "Luminosity, inverse-square radiant flux, standard candles, Wien's law, Stefan-Boltzmann law, and Hubble's law.", keyFormulas: ["F = L/(4πd²)", "L = 4πr²σT⁴", "λ_maxT = const", "v = H₀d"], subtopics: ["Radiant flux & standard candles", "Black-body stellar radius", "Cosmological redshift & expansion"], examTip: "Convert wavelengths to metres and luminosity to watts before computing stellar radius." },
  ],

  /* ── 5. English Language Qualifications (Strictly Board-Isolated) ─────── */
  "edexcel-igcse-4eb1": [
    {
      id: "4eb1-secA",
      code: "Section A",
      title: "Reading (40 marks · 2 unseen texts)",
      summary: "Comprehension, implicit inference, comparison of writer's methods, and language/structure analysis across two unseen non-fiction extracts.",
      subtopics: ["Retrieving explicit details", "Inference & writer's perspective", "Comparing Tone & Devices across Text 1 & 2", "PEEL/PETAL paragraph structure"],
      examTip: "Do NOT spend more than 65 minutes on Section A — keep time for Sections B and C inside the 3-hour paper.",
    },
    {
      id: "4eb1-secB",
      code: "Section B",
      title: "Reading and Writing — Directed Writing (30 marks)",
      summary: "Re-shape ideas from BOTH source texts into a transactional form: speech, article, letter, leaflet, or report.",
      subtopics: ["Audience, Purpose & Form (APF)", "Selecting & synthesising points from both texts", "Persuasive rhetoric & tone control", "Technical accuracy & punctuation"],
      examTip: "Synthesise ideas in your own words — copying sentences verbatim loses AO1/AO5 marks.",
    },
    {
      id: "4eb1-secC",
      code: "Section C",
      title: "Writing — Composition (30 marks)",
      summary: "Extended single-task writing: choose ONE from Discursive/Argumentative, Narrative, or Descriptive writing (approx. 400 words).",
      subtopics: ["Discursive balance & counter-arguments", "Narrative arc & pacing", "Sensory imagery & zoomed description", "Varied sentence structures"],
      examTip: "Plan 5 minutes before writing; reserve 5 minutes at the end to proofread tenses, commas, and homophones.",
    },
    {
      id: "4eb1-spoken",
      code: "Optional",
      title: "Spoken Language Endorsement (4EB1/E)",
      summary: "Separate endorsement awarding Pass, Merit, or Distinction via individual presentation and responding to questions.",
      subtopics: ["Structured presentation delivery", "Sophisticated vocabulary", "Handling follow-up questions"],
      examTip: "Practice answering spontaneous questions clearly without reading off notes.",
    },
  ],
  "caie-alevel-9093": [
    { id: "9093-p1", code: "Paper 1", title: "Reading (2h 15m · 50 marks)", summary: "Directed response writing (max 200 words) + comparative linguistic analysis and text analysis.", subtopics: ["Register & audience adaptation", "Form, structure & language", "Comparative analysis of genre"], examTip: "Embed precise terms (deixis, modality, semantic field, cohesion) directly in analysis." },
    { id: "9093-p2", code: "Paper 2", title: "Writing (2h · 50 marks)", summary: "Shorter writing with reflective commentary + extended writing (imaginative/persuasive/discursive).", subtopics: ["Reflective commentary craft", "Persuasive/discursive structure", "Narrative voice & style"], examTip: "In reflective commentary, justify WHY you chose specific syntax or lexical choices." },
    { id: "9093-p3", code: "Paper 3", title: "Language Analysis (2h 15m · 50 marks)", summary: "Section A: Language Change (1500–present with n-gram/word-sketch data); Section B: Child Language Acquisition.", subtopics: ["Diachronic change & standardisation", "Phonological/lexical/grammatical development", "Theorists (Chomsky, Skinner, Bruner, Vygotsky)"], examTip: "Always reference exact lines/data from the provided corpus/n-gram chart." },
    { id: "9093-p4", code: "Paper 4", title: "Language Topics (2h 15m · 50 marks)", summary: "Section A: English in the World; Section B: Language and the Self (identity, thought, social groups).", subtopics: ["Kachru's Three Circles", "Linguistic imperialism & lingua franca", "Sapir-Whorf, sociolect & idiolect"], examTip: "Balance opposing linguistic viewpoints critically before forming your conclusion." },
  ],
  "edexcel-ial-wen01": [
    { id: "wen01", code: "WEN01", title: "Language: Context and Identity (AS)", summary: "How context, audience, purpose, mode, and identity shape spoken and written English texts.", subtopics: ["Mode & register frameworks", "Power & identity in discourse", "Language frameworks analysis"], examTip: "Anchor every analytical point to a contextual factor (audience, setting, purpose)." },
    { id: "wen02", code: "WEN02", title: "Language in Transition (AS)", summary: "Global varieties of English, World Englishes, pidgins/creoles, and digital/social language evolution.", subtopics: ["Global spread of English", "Standard vs regional varieties", "Data-driven evaluation"], examTip: "Evaluate attitudes to non-standard varieties neutrally using linguistic evidence." },
    { id: "wen03", code: "WEN03", title: "Crafting Language (A2)", summary: "Writing for a specific genre, audience, and purpose paired with rigorous evaluative commentary.", subtopics: ["Genre conventions & craft", "Linguistic manipulation", "Evaluative commentary"], examTip: "Compare your draft choices against real published exemplars in your commentary." },
    { id: "wen04", code: "WEN04", title: "Investigating Language (A2)", summary: "Independent-style data analysis across topics: Global English, Language & Power, Journalism, or Child Language.", subtopics: ["Corpus & transcript analysis", "Methodology & ethics", "Academic report synthesis"], examTip: "Quote statistical/transcript evidence before making any generalisation." },
  ],

  /* ── 6. NCTB SSC Physics (136) — 14 chapters ──────────────────────────── */
  "nctb-ssc-136": [
    { id: "ssc136-1", code: "Ch 1", title: "Physical Quantities and Measurement", titleBn: "ভৌত রাশি এবং পরিমাপ", summary: "SI units, vernier calipers, screw gauge, dimensions, and measurement error.", keyFormulas: ["Least count = 1 MSD − 1 VSD", "Error % = (|Δx|/x)×100%"], subtopics: ["Fundamental vs derived quantities", "Vernier scale reading", "Screw gauge pitch & zero error"], examTip: "Check sign of zero error before recording final diameter.", cqFocus: "CQ (Ga/Gha): Calculate volume/percentage error from vernier/screw gauge readings." },
    { id: "ssc136-2", code: "Ch 2", title: "Motion", titleBn: "গতি", summary: "Scalar/vector, equations of motion, free fall, and distance-time / velocity-time graphs.", keyFormulas: ["v = u + at", "s = ut + ½at²", "v² = u² + 2as"], subtopics: ["Uniform vs non-uniform acceleration", "Vertical free-fall (g = 9.8 m/s²)", "Graph gradient & area"], examTip: "Use u = 0 when dropped from rest and v = 0 at maximum height.", cqFocus: "CQ: Multi-stage car braking or ball throw comparison (meeting point/time)." },
    { id: "ssc136-3", code: "Ch 3", title: "Force", titleBn: "বল", summary: "Inertia, Newton's 3 laws, momentum conservation, collisions, and friction.", keyFormulas: ["F = ma", "m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂", "f = μN"], subtopics: ["Balanced vs unbalanced forces", "Recoil & collision math", "Reducing/increasing friction"], examTip: "Take opposite directions as negative velocity in collision equations.", cqFocus: "CQ: Verify whether a collision preserves kinetic energy (elastic vs inelastic)." },
    { id: "ssc136-4", code: "Ch 4", title: "Work, Power and Energy", titleBn: "কাজ, ক্ষমতা ও শক্তি", summary: "Mechanical work, kinetic & potential energy, conservation principle, efficiency, and power.", keyFormulas: ["W = Fs", "Eₖ = ½mv²", "Eₚ = mgh", "η = (P_out/P_in)×100%"], subtopics: ["Energy transformations", "Efficiency of motors/pumps", "Power in watts & hp"], examTip: "Remember 1 hp = 746 W in Bangladesh board pump CQs.", cqFocus: "CQ: Show total mechanical energy remains constant at 3 heights." },
    { id: "ssc136-5", code: "Ch 5", title: "States of Matter and Pressure", titleBn: "পদার্থের অবস্থা ও চাপ", summary: "Pressure, liquid pressure, Pascal's hydraulic press, Archimedes' principle, buoyancy, and Hooke's law.", keyFormulas: ["P = F/A = hρg", "F₁/A₁ = F₂/A₂", "Y = FL/(Al)"], subtopics: ["Hydraulic lift calculations", "Float vs sink buoyancy", "Stress, strain & Young modulus"], examTip: "Convert cm² to m² (divide by 10,000) before calculating hydraulic pressure.", cqFocus: "CQ: Determine if an object floats or sinks by comparing weight vs displaced liquid weight." },
    { id: "ssc136-6", code: "Ch 6", title: "Effect of Heat on Matter", titleBn: "বস্তুর ওপর তাপের প্রভাব", summary: "Temperature scales, thermal expansion (α, β, γ), specific heat capacity, and calorimetry.", keyFormulas: ["C/5 = (F−32)/9 = (K−273)/5", "Q = msΔθ", "γ = 3α"], subtopics: ["Linear/area/volume expansion", "Heat lost = heat gained", "Latent heat phase change"], examTip: "Always convert temperature change cleanly; Δ1°C = Δ1 K.", cqFocus: "CQ: Calorimetry mixture equilibrium temperature or railway gap expansion." },
    { id: "ssc136-7", code: "Ch 7", title: "Waves and Sound", titleBn: "তরঙ্গ ও শব্দ", summary: "Transverse/longitudinal waves, v = fλ, echoes, minimum echo distance, and ultrasound.", keyFormulas: ["v = fλ", "d = vt/2", "v(T) ≈ 330 + 0.6T"], subtopics: ["Echo timing & temperature", "Audible range (20 Hz–20 kHz)", "Ultrasound & noise pollution"], examTip: "Use v = 330 + 0.6T (or value given in stem) and divide total echo travel distance by 2.", cqFocus: "CQ: Decide whether a person hears an echo based on minimum 0.1 s persistence." },
    { id: "ssc136-8", code: "Ch 8", title: "Reflection of Light", titleBn: "আলোর প্রতিফলন", summary: "Laws of reflection, plane & spherical mirrors, mirror equation, magnification, and ray diagrams.", keyFormulas: ["1/v + 1/u = 1/f", "m = −v/u = l'/l"], subtopics: ["Concave vs convex image positions", "Sign conventions", "Real vs virtual magnification"], examTip: "Draw neat pencil ray diagrams with arrows showing exact focal point F and centre C.", cqFocus: "CQ: Determine nature, position, and size of image in concave/convex mirror." },
    { id: "ssc136-9", code: "Ch 9", title: "Refraction of Light", titleBn: "আলোর প্রতিসরণ", summary: "Snell's law, refractive index, critical angle, TIR, optical fibres, lenses, and power of lens.", keyFormulas: ["η = sin(i)/sin(r)", "P = 1/f(m) [D]"], subtopics: ["Total internal reflection & mirage", "Convex/concave lens diagrams", "Myopia & hypermetropia correction"], examTip: "Convert focal length f from cm to metres BEFORE calculating lens power in dioptres (D).", cqFocus: "CQ: Calculate required lens power for a student with eye defect." },
    { id: "ssc136-10", code: "Ch 10", title: "Static Electricity", titleBn: "স্থির বিদ্যুৎ", summary: "Charging by friction/induction, electroscope, Coulomb's law, electric field, and electric potential.", keyFormulas: ["F = C(q₁q₂)/d²", "E = F/q", "V = W/q"], subtopics: ["Gold-leaf electroscope", "Neutral point between charges", "Capacitors & safety"], examTip: "Remember Coulomb constant C = 9×10⁹ N·m²/C² and convert cm to m.", cqFocus: "CQ: Locate zero-intensity point between two like/unlike charges." },
    { id: "ssc136-11", code: "Ch 11", title: "Current Electricity", titleBn: "চল বিদ্যুৎ", summary: "Ohm's law, resistance, resistivity, series/parallel circuits, power, and kWh electricity bills.", keyFormulas: ["V = IR", "R = ρL/A", "P = VI = V²/R", "Unit (kWh) = (P_W × t_h)/1000"], subtopics: ["Equivalent resistance", "Branch currents & voltage drops", "Household electricity bill"], examTip: "Calculate series and parallel blocks step-by-step and double-check total current.", cqFocus: "CQ: Compute total current, branch voltage, and monthly electricity bill." },
    { id: "ssc136-12", code: "Ch 12", title: "Magnetic Effect of Current", titleBn: "বিদ্যুতের চৌম্বক ক্রিয়া", summary: "Magnetic field around wire/solenoid, electromagnet, DC motor, induction, generator, and transformer.", keyFormulas: ["Eₚ/Eₛ = nₚ/nₛ = Iₛ/Iₚ"], subtopics: ["Right-hand thumb rule", "Solenoid & DC motor", "Step-up/step-down transformer"], examTip: "Check ideal transformer inverse current ratio: higher voltage means lower current.", cqFocus: "CQ: Transformer secondary voltage, current, and transmission power loss." },
    { id: "ssc136-13", code: "Ch 13", title: "Modern Physics and Electronics", titleBn: "আধুনিক পদার্থবিজ্ঞান ও ইলেকট্রনিক্স", summary: "Radioactivity, alpha/beta/gamma rays, half-life, p-n junction diodes, transistors, and ICT basics.", subtopics: ["Radioactive decay properties", "Half-life & carbon dating", "Semiconductor diode rectification"], examTip: "Distinguish analogue vs digital signals cleanly in CQ (Kha).", cqFocus: "CQ: Compare penetrating power or explain diode forward/reverse bias." },
    { id: "ssc136-14", code: "Ch 14", title: "Physics to Save Life", titleBn: "জীবন বাঁচাতে পদার্থবিজ্ঞান", summary: "X-rays, ultrasonography, CT scan, MRI, ECG, endoscopy, and radiotherapy in healthcare.", subtopics: ["Diagnostic imaging physics", "Optical fibre endoscopy", "Radiation safety in hospitals"], examTip: "Link each medical device directly to the physics wave/field behind it (e.g., MRI = magnetic field + radio waves).", cqFocus: "CQ: Recommend the safest imaging test (ultrasound vs X-ray) with justification." },
  ],

  /* ── 7. NCTB SSC Chemistry (137) — 12 chapters ────────────────────────── */
  "nctb-ssc-137": [
    { id: "ssc137-1", code: "Ch 1", title: "Concept of Chemistry", titleBn: "রসায়নের ধারণা", summary: "Scope of chemistry, lab safety symbols, and scientific investigation method.", subtopics: ["Everyday chemistry", "Hazard warning symbols", "Research steps"], examTip: "Memorise hazard pictograms (corrosive, flammable, toxic) for MCQ." },
    { id: "ssc137-2", code: "Ch 2", title: "States of Matter", titleBn: "পদার্থের অবস্থা", summary: "Kinetic theory, diffusion, effusion, boiling/melting curves, and sublimation.", subtopics: ["Graham's diffusion rate vs molar mass", "Heating/cooling curves", "Subliming substances (NH₄Cl, I₂, camphor)"], examTip: "Lighter gases (lower Mr) diffuse and effuse faster.", cqFocus: "CQ: Compare diffusion time of NH₃ vs HCl inside a glass tube." },
    { id: "ssc137-3", code: "Ch 3", title: "Structure of Matter", titleBn: "পদার্থের গঠন", summary: "Atomic particles, Rutherford & Bohr models, electronic configuration, and isotopes.", subtopics: ["s, p, d subshell filling", "Isotope medical uses", "Relative atomic mass calculation"], examTip: "Follow Aufbau order (4s fills before 3d) for transition elements like Cr (24) & Cu (29).", cqFocus: "CQ: Compute average relative atomic mass from isotope percentages." },
    { id: "ssc137-4", code: "Ch 4", title: "Periodic Table", titleBn: "পর্যায় সারণি", summary: "Finding group & period from electronic configuration, atomic radius, ionisation energy, and electronegativity.", subtopics: ["Periodic trends across period & group", "Alkali metals, halogens & noble gases", "Exceptions & anomalies"], examTip: "State atomic radius decreases left-to-right because nuclear charge increases on the same shell." },
    { id: "ssc137-5", code: "Ch 5", title: "Chemical Bond", titleBn: "রাসায়নিক বন্ধন", summary: "Octet/duplet rules, ionic, covalent, and metallic bonds, solubility, and electrical conductivity.", subtopics: ["Lewis dot-cross structures", "Polar vs non-polar covalent", "Why ionic compounds conduct when molten"], examTip: "Show ion charges in square brackets for every ionic bonding diagram." },
    { id: "ssc137-6", code: "Ch 6", title: "Concept of Mole and Chemical Counting", titleBn: "মোলের ধারণা ও রাসায়নিক গণনা", summary: "Avogadro number, molar volume (22.4 L at STP), molarity, empirical/molecular formula, and limiting reagent.", keyFormulas: ["n = W/M = V(STP)/22.4 = S×V(L)"], subtopics: ["Percentage composition", "Limiting reactant calculations", "Molarity preparation"], examTip: "Check STP (22.4 L/mol) vs RTP (24 L/mol) wording carefully.", cqFocus: "CQ: Identify limiting reactant and calculate leftover excess mass." },
    { id: "ssc137-7", code: "Ch 7", title: "Chemical Reactions", titleBn: "রাসায়নিক বিক্রিয়া", summary: "Redox, oxidation numbers, Le Chatelier's principle, reversible equilibrium, and reaction rate.", subtopics: ["Identifying oxidising/reducing agents", "Temperature/pressure/concentration shifts", "Real-life redox (rusting, combustion)"], examTip: "Calculate exact oxidation number of the central atom before labelling oxidation/reduction." },
    { id: "ssc137-8", code: "Ch 8", title: "Chemistry and Energy", titleBn: "রসায়ন ও শক্তি", summary: "Exothermic/endothermic ΔH from bond energies, electrochemical cells, and electrolysis.", keyFormulas: ["ΔH = E_broken − E_formed"], subtopics: ["Bond energy enthalpy math", "Galvanic cell vs electrolytic cell", "Brine & electroplating"], examTip: "Always include negative sign (−) for exothermic ΔH and positive (+) for endothermic." },
    { id: "ssc137-9", code: "Ch 9", title: "Acid-Base Balance", titleBn: "এসিড-ক্ষারক সমতা", summary: "Strong/weak acids & bases, pH scale, indicators, neutralisation, salts, and acid rain.", subtopics: ["pH colour changes", "Neutralisation & antacids", "Hard vs soft water"], examTip: "Match the right salt preparation method to soluble vs insoluble bases." },
    { id: "ssc137-10", code: "Ch 10", title: "Mineral Resources: Metal-Nonmetal", titleBn: "খনিজ সম্পদ: ধাতু-অধাতু", summary: "Ores, extraction of iron/aluminium/copper, alloys, rust prevention, sulfur & Contact process.", subtopics: ["Blast furnace reactions", "Electrolysis of bauxite", "Contact process conditions"], examTip: "Memorise exact catalyst V₂O₅ for Contact process and Fe for Haber process." },
    { id: "ssc137-11", code: "Ch 11", title: "Mineral Resources: Fossils", titleBn: "খনিজ সম্পদ: জীবাশ্ম", summary: "Hydrocarbons, alkanes, alkenes, alkynes, alcohols, aldehydes, carboxylic acids, and polymers.", subtopics: ["Fractional distillation", "Bromine water & KMnO₄ tests", "PVC, polythene & condensation polymers"], examTip: "Show every C-H bond explicitly when drawing structural formulas." },
    { id: "ssc137-12", code: "Ch 12", title: "Chemistry in Our Lives", titleBn: "আমাদের জীবনে রসায়ন", summary: "Baking powder, vinegar, soap/detergent cleaning action, bleach, urea, and food safety.", subtopics: ["Soap micelle mechanism", "Bleaching powder reaction", "Urea fertilizer production"], examTip: "Contrast soap (fails in hard water) with detergent (works cleanly in hard water)." },
  ],

  /* ── 8. NCTB SSC Biology (138) — 14 chapters ──────────────────────────── */
  "nctb-ssc-138": [
    { id: "ssc138-1", code: "Ch 1", title: "Lesson on Life", titleBn: "জীবন পাঠ", summary: "Branches of biology, Five-Kingdom classification, and binomial nomenclature.", subtopics: ["Whittaker/Margulis kingdoms", "ICZN/ICBN naming rules", "Scientific names of common species"], examTip: "Always underline genus and species separately when handwriting scientific names." },
    { id: "ssc138-2", code: "Ch 2", title: "Cells and Tissues of Organisms", titleBn: "জীবকোষ ও টিস্যু", summary: "Plant vs animal cell organelles, parenchyma/collenchyma/sclerenchyma, xylem/phloem, and animal tissues.", subtopics: ["Mitochondria, chloroplast, nucleus", "Simple vs complex plant tissues", "Epithelial, connective, muscular, nerve tissue"], examTip: "Draw neat labelled pencil diagrams for organelle and tissue comparison CQs." },
    { id: "ssc138-3", code: "Ch 3", title: "Cell Division", titleBn: "কোষ বিভাজন", summary: "Amitosis, mitosis stages (PMAT), meiosis significance, and chromosomal continuity.", subtopics: ["Prophase–Telophase steps", "Crossing over in meiosis", "Role of mitosis in growth & repair"], examTip: "Explain why meiosis maintains constant chromosome number across generations." },
    { id: "ssc138-4", code: "Ch 4", title: "Bioenergetics", titleBn: "জীবনীশক্তি", summary: "ATP, photosynthesis light & dark reactions, C3/C4 plants, aerobic & anaerobic respiration.", subtopics: ["Light-dependent photolysis", "Calvin cycle summary", "Glycolysis & Krebs energy yield"], examTip: "Write balanced photosynthesis and respiration equations with state/condition arrows." },
    { id: "ssc138-5", code: "Ch 5", title: "Food, Nutrition and Digestion", titleBn: "খাদ্য, পুষ্টি এবং পরিপাক", summary: "Macronutrients, vitamins, BMI/BMR, plant mineral deficiency, human digestive tract, and enzymes.", subtopics: ["BMR & BMI calculations", "Salivary/gastric/pancreatic enzymes", "Digestive disorders"], examTip: "Specify both units (kg, m) cleanly in BMI = mass / height²." },
    { id: "ssc138-6", code: "Ch 6", title: "Transport in Organisms", titleBn: "জীবে পরিবহন", summary: "Transpiration, xylem ascent of sap, human heart anatomy, blood groups, and cardiovascular diseases.", subtopics: ["Open/close of stomata", "Four heart chambers & valves", "ABO blood group compatibility"], examTip: "Label superior/inferior vena cava, aorta, and valves cleanly on heart diagrams." },
    { id: "ssc138-7", code: "Ch 7", title: "Exchange of Gases", titleBn: "গ্যাসীয় বিনিময়", summary: "Plant gas exchange, human respiratory system, alveoli mechanics, asthma, pneumonia, and TB.", subtopics: ["Inspiration vs expiration", "Alveolus diffusion features", "Smoking & respiratory risk"], examTip: "Include large surface area, thin one-cell wall, and dense capillaries for alveoli." },
    { id: "ssc138-8", code: "Ch 8", title: "Excretion Process", titleBn: "রেচন প্রক্রিয়া", summary: "Kidney structure, nephron ultrafiltration & reabsorption, osmoregulation, dialysis, and stones.", subtopics: ["Glomerulus & Bowman's capsule", "Dialysis vs kidney transplant", "Preventing kidney disease"], examTip: "Memorise exact nephron path: afferent arteriole → glomerulus → PCT → Loop of Henle → DCT." },
    { id: "ssc138-9", code: "Ch 9", title: "Firmness and Locomotion", titleBn: "দৃঢ়তা প্রদান ও চলন", summary: "Human skeleton, cartilage, synovial joints, antagonistic muscles, osteoporosis, and arthritis.", subtopics: ["Biceps/triceps antagonism", "Tendon vs ligament", "Bone care & disorders"], examTip: "Ligaments join bone to bone; tendons join muscle to bone." },
    { id: "ssc138-10", code: "Ch 10", title: "Coordination", titleBn: "সমন্বয়", summary: "Plant hormones (auxin, gibberellin), brain, neurons, reflex arc, endocrine glands, and diabetes.", subtopics: ["Phototropism & auxin", "Sensory/relay/motor reflex arc", "Pituitary, thyroid, pancreas hormones"], examTip: "Trace stimulus → receptor → sensory neuron → CNS → motor neuron → effector." },
    { id: "ssc138-11", code: "Ch 11", title: "Reproduction in Organisms", titleBn: "জীবের প্রজনন", summary: "Flower anatomy, pollination, double fertilisation, human reproduction, placenta, and AIDS.", subtopics: ["Self vs cross pollination", "Embryo sac & fertilisation", "Hormonal regulation"], examTip: "Draw longitudinal section of an ideal flower for CQ (Ga)." },
    { id: "ssc138-12", code: "Ch 12", title: "Heredity and Evolution", titleBn: "জীবের বংশগতি ও বিবর্তন", summary: "DNA/RNA structure, chromosomes, sex determination, colour blindness, thalassaemia, and Darwinism.", subtopics: ["Double helix base pairing", "XX/XY sex inheritance", "Natural selection steps"], examTip: "Use clean Punnett squares for every sex-linked disorder CQ." },
    { id: "ssc138-13", code: "Ch 13", title: "Environment of Life", titleBn: "জীবের পরিবেশ", summary: "Ecosystem components, food chains/webs, energy pyramid, symbiosis, and biodiversity conservation.", subtopics: ["10% energy transfer rule", "Mutualism/commensalism/parasitism", "Deforestation & pollution"], examTip: "Draw upright energy pyramid showing producers at the base." },
    { id: "ssc138-14", code: "Ch 14", title: "Biotechnology", titleBn: "জীবপ্রযুক্তি", summary: "Tissue culture steps, recombinant DNA (GMOs), insulin synthesis, and bioethics.", subtopics: ["Explant → callus → plantlet", "Plasmid vector gene transfer", "Pros/risks of GMO crops"], examTip: "Mention restriction enzyme (cuts DNA) and DNA ligase (joins DNA)." },
  ],

  /* ── 9. NCTB HSC Physics 1st Paper (174) — 10 chapters ────────────────── */
  "nctb-hsc-174": [
    { id: "hsc174-1", code: "Ch 1", title: "Physical World and Measurement", titleBn: "ভৌত জগৎ ও পরিমাপ", summary: "Scope of physics, dimensional analysis, significant figures, vernier/spherometer, and percentage errors.", subtopics: ["Dimensions of constants", "Absolute/relative error propagation", "Spherometer radius of curvature"], examTip: "Verify dimensional consistency of both sides in CQ (Ga) derivations." },
    { id: "hsc174-2", code: "Ch 2", title: "Vector", titleBn: "ভেক্টর", summary: "Parallelogram law, dot & cross products, boat-river crossing, rain-umbrella angle, gradient, divergence, curl.", keyFormulas: ["R = √(P²+Q²+2PQcosα)", "A·B = ABcosθ", "A×B = ABsinθ n̂"], subtopics: ["Shortest path vs shortest time river crossing", "Relative rain velocity", "Unit vector & vector calculus"], examTip: "In river crossing, shortest time needs θ = 90°; shortest path needs cosθ = −u/v.", cqFocus: "CQ: Compare time taken for straight-across vs minimum-time boat paths." },
    { id: "hsc174-3", code: "Ch 3", title: "Dynamics", titleBn: "গতিবিদ্যা", summary: "Calculus kinematics, projectiles, range/height/flight time, and circular acceleration.", keyFormulas: ["R = v₀²sin(2θ)/g", "H = v₀²sin²θ/(2g)", "T = 2v₀sinθ/g"], subtopics: ["Projectile clearing a wall/goalpost", "Parametric trajectory equation", "Velocity vector at any time t"], examTip: "Check whether angle θ is measured with the horizontal or vertical axis!" },
    { id: "hsc174-4", code: "Ch 4", title: "Newtonian Mechanics", titleBn: "নিউটনিয়ান বলবিদ্যা", summary: "Impulse, collisions, moment of inertia, parallel/perpendicular axis theorems, torque, angular momentum, banking.", keyFormulas: ["τ = Iα", "L = Iω", "tanθ = v²/(rg)"], subtopics: ["Road banking safe speed", "Moments of inertia of rod/disc/ring", "Conservation of angular momentum"], examTip: "Use tanθ = v²/(rg) for frictionless banked curves; add μ terms when friction is included." },
    { id: "hsc174-5", code: "Ch 5", title: "Work, Energy and Power", titleBn: "কাজ, শক্তি ও ক্ষমতা", summary: "Variable force integration, spring energy, conservative/non-conservative forces, pump efficiency.", keyFormulas: ["W = ∫F·dx", "U = ½kx²", "P = mghη⁻¹/t"], subtopics: ["Work done emptying a half/full tank", "Inclined plane work & friction", "Power & efficiency comparison"], examTip: "For emptying a cylindrical tank, always take centre-of-mass depth h_avg = (top + bottom)/2." },
    { id: "hsc174-6", code: "Ch 6", title: "Gravitation and Gravity", titleBn: "মহাকর্ষ ও অভিকর্ষ", summary: "Kepler's laws, variation of g with altitude/depth/latitude, potential, orbital & escape velocity.", keyFormulas: ["g' = g(1−2h/R)", "vₑ = √(2gR)", "T² ∝ R³"], subtopics: ["Geostationary satellite height", "Escape velocity vs orbital velocity", "Altitude where g halves"], examTip: "Use exact formula g' = g(R/(R+h))² whenever h is NOT negligible compared to R." },
    { id: "hsc174-7", code: "Ch 7", title: "Structural Properties of Matter", titleBn: "পদার্থের গাঠনিক ধর্ম", summary: "Elasticity, Young/bulk/rigidity modulus, Poisson's ratio, surface tension, capillary rise, viscosity & Stokes' law.", keyFormulas: ["σ = Δr/r ÷ ΔL/L", "h = 2Tcosθ/(rρg)", "F = 6πηrv"], subtopics: ["Capillary action & liquid drops", "Terminal velocity in viscous fluid", "Elastic potential energy density"], examTip: "Watch radius vs diameter units in Stokes' law and capillary equations." },
    { id: "hsc174-8", code: "Ch 8", title: "Periodic Motion", titleBn: "পর্যাবৃত্ত গতি", summary: "SHM differential equation, phase, energy, spring combinations, and simple pendulum (seconds pendulum).", keyFormulas: ["d²x/dt² + ω²x = 0", "T = 2π√(L/g)", "T_sec = 2 s"], subtopics: ["Series vs parallel springs", "Time gain/loss of pendulum on mountain/mine", "Kinetic vs potential energy crossing"], examTip: "A seconds pendulum always has period T = 2 s (half-swing = 1 s)." },
    { id: "hsc174-9", code: "Ch 9", title: "Wave", titleBn: "তরঙ্গ", summary: "Progressive wave equation, intensity, decibel level, standing waves, open/closed pipes, and beats.", keyFormulas: ["y = A sin(2π/λ(vt−x))", "β = 10 log₁₀(I/I₀)", "f_beat = |f₁−f₂|"], subtopics: ["Finding frequency change from waxing/filing tuning fork", "Sound intensity level in dB", "Pipe harmonics"], examTip: "Recall I₀ = 10⁻¹² W/m² threshold of hearing in every decibel problem." },
    { id: "hsc174-10", code: "Ch 10", title: "Ideal Gas and Kinetic Theory of Gases", titleBn: "আদর্শ গ্যাস ও গ্যাসের গতিতত্ত্ব", summary: "Gas laws, r.m.s. speed, degrees of freedom, mean free path, dew point, and relative humidity.", keyFormulas: ["c_rms = √(3RT/M)", "RH = (f/F)×100%"], subtopics: ["Relative humidity & Glaisher chart", "Air bubble volume rising in lake", "Kinetic energy of monatomic/diatomic gases"], examTip: "Express molar mass M in kg/mol (e.g., O₂ = 0.032 kg/mol) inside √(3RT/M)." },
  ],

  /* ── 10. NCTB HSC Physics 2nd Paper (175) — 11 chapters ───────────────── */
  "nctb-hsc-175": [
    { id: "hsc175-1", code: "Ch 1", title: "Thermodynamics", titleBn: "তাপগতিবিদ্যা", summary: "Zeroth/1st/2nd laws, isothermal & adiabatic processes, Carnot engine, efficiency, and entropy.", keyFormulas: ["dQ = dU + dW", "PV^γ = const", "η = 1 − T₂/T₁", "ΔS = dQ/T"], subtopics: ["Carnot cycle work & efficiency", "Entropy change in phase/temperature change", "Adiabatic expansion cooling"], examTip: "Convert BOTH temperatures to Kelvin before computing Carnot efficiency." },
    { id: "hsc175-2", code: "Ch 2", title: "Static Electricity", titleBn: "স্থির তড়িৎ", summary: "Coulomb's law, electric field & Gauss's law, electric dipole, potential, and capacitors.", keyFormulas: ["E = σ/ε₀", "C = ε₀A/d", "U = ½CV²"], subtopics: ["Series/parallel capacitors", "Work moving charge on square corners", "Electric dipole torque"], examTip: "Check vector angles carefully when summing electric field intensities at a corner." },
    { id: "hsc175-3", code: "Ch 3", title: "Current Electricity", titleBn: "চল তড়িৎ", summary: "Kirchhoff's laws, Wheatstone bridge, meter bridge, potentiometer, shunt, and Joule heating.", keyFormulas: ["P/Q = R/S", "S = G/(n−1)", "H = I²Rt"], subtopics: ["Ammeter/voltmeter conversion", "Balanced Wheatstone bridge", "Kirchhoff multi-loop systems"], examTip: "To convert a galvanometer to an ammeter, attach a LOW-resistance shunt in parallel." },
    { id: "hsc175-4", code: "Ch 4", title: "Magnetic Effect of Current and Magnetism", titleBn: "তড়িৎ প্রবাহের চৌম্বক ক্রিয়া ও চুম্বকত্ব", summary: "Biot-Savart law, Ampere's law, Lorentz force, Hall effect, earth's magnetism, and hysteresis.", keyFormulas: ["B = μ₀I/(2πr)", "F = qvB sinθ", "tanδ = V/H"], subtopics: ["Magnetic field at centre of coil", "Dip angle & horizontal component", "Dia/para/ferromagnetic materials"], examTip: "Always use the horizontal component B_H when calculating vertical deflection." },
    { id: "hsc175-5", code: "Ch 5", title: "Electromagnetic Induction and AC", titleBn: "তাড়িতচৌম্বক আবেশ ও পরিবর্তী প্রবাহ", summary: "Faraday & Lenz laws, self/mutual inductance, AC generator, RMS, and ideal transformers.", keyFormulas: ["ε = −L dI/dt", "I_rms = I₀/√2"], subtopics: ["Induced e.m.f. in rotating coil", "Mean vs RMS AC current", "Eddy currents & lamination"], examTip: "Don't confuse peak value I₀ with RMS value I_rms = I₀/√2." },
    { id: "hsc175-6", code: "Ch 6", title: "Geometrical Optics", titleBn: "জ্যামিতিক আলোকবিজ্ঞান", summary: "Prisms, minimum deviation, dispersion, lens maker's equation, microscopes, and telescopes.", keyFormulas: ["μ = sin((A+δₘ)/2)/sin(A/2)", "1/f = (μ−1)(1/R₁−1/R₂)"], subtopics: ["Compound microscope magnification", "Astronomical telescope length", "Critical angle in prisms"], examTip: "Draw the two-stage ray path for compound microscopes and state tube length L." },
    { id: "hsc175-7", code: "Ch 7", title: "Physical Optics", titleBn: "ভৌত আলোকবিজ্ঞান", summary: "Wavefront, Huygens' principle, Young's double-slit interference, single-slit diffraction, grating, and polarisation.", keyFormulas: ["β = λD/d", "d sinθ = nλ"], subtopics: ["Bright/dark fringe width", "Diffraction minima condition", "Brewster's polarising angle"], examTip: "Notice double-slit separation uses 'd' (mm) while grating constant uses 'd = 1/N'." },
    { id: "hsc175-8", code: "Ch 8", title: "Introduction to Modern Physics", titleBn: "আধুনিক পদার্থবিজ্ঞানের সূচনা", summary: "Special relativity (time dilation, length contraction, mass), photoelectric effect, Compton shift, and de Broglie waves.", keyFormulas: ["t = t₀/√(1−v²/c²)", "hf = W₀ + K_max", "Δλ = h(1−cosθ)/(m₀c)"], subtopics: ["Twin paradox & relativistic mass", "Work function & threshold wavelength", "Compton scattering"], examTip: "Use 1 eV = 1.6×10⁻¹⁹ J to convert work functions before solving photoelectric questions." },
    { id: "hsc175-9", code: "Ch 9", title: "Atomic Model and Nuclear Physics", titleBn: "পরমাণুর মডেল ও নিউক্লিয়ার পদার্থবিজ্ঞান", summary: "Bohr radius & energy levels, hydrogen spectrum, radioactive decay, half-life, mean life, and binding energy.", keyFormulas: ["N = N₀e^(−λt)", "T½ = 0.693/λ", "τ = 1/λ"], subtopics: ["Lyman/Balmer/Paschen series", "Decay fraction after time t", "Mass defect & nuclear energy"], examTip: "Check whether the question gives percentage remaining OR percentage decayed!" },
    { id: "hsc175-10", code: "Ch 10", title: "Semiconductor and Electronics", titleBn: "সেমিকন্ডাক্টর ও ইলেকট্রনিক্স", summary: "Intrinsic/extrinsic semiconductors, p-n junction, rectifiers, BJT transistors (α, β), and logic gates.", keyFormulas: ["β = α/(1−α)", "I_E = I_B + I_C"], subtopics: ["Common-emitter amplifier gain", "AND/OR/NOT/NAND/NOR truth tables", "De Morgan's theorems"], examTip: "Verify truth tables row-by-row for combined logic gate circuits in CQ (Ga/Gha)." },
    { id: "hsc175-11", code: "Ch 11", title: "Astronomy / Astrophysics", titleBn: "জ্যোতির্বিজ্ঞান", summary: "Celestial sphere, telescopes, solar system, stellar life cycle, Schwarzschild radius, Hubble's law, and Big Bang.", keyFormulas: ["R_s = 2GM/c²", "v = H₀d"], subtopics: ["Event horizon & black holes", "Redshift & expanding universe", "Age of the Universe (1/H₀)"], examTip: "Match Hubble constant units (km/s/Mpc) cleanly when estimating galaxy distances." },
  ],

  /* ── 11. NCTB SSC General Mathematics (109) — 17 chapters ──────────────── */
  "nctb-ssc-109": [
    { id: "ssc109-1", code: "Ch 1", title: "Real Numbers", titleBn: "বাস্তব সংখ্যা", summary: "Rational/irrational numbers, recurring decimals, and √2/√3 irrationality proofs.", subtopics: ["Decimal fractions", "Recurring decimal conversion", "Proof by contradiction"], examTip: "Write each divisibility step explicitly when proving √p is irrational." },
    { id: "ssc109-2", code: "Ch 2", title: "Sets and Functions", titleBn: "সেট ও ফাংশন", summary: "Set builder/roster methods, Venn diagrams, power sets, domain/range, and one-to-one functions.", subtopics: ["Union/intersection/complement", "Cartesian product A×B", "Evaluating f(x) & inverse"], examTip: "Show 2ⁿ elements check clearly for power set P(A) CQs." },
    { id: "ssc109-3", code: "Ch 3", title: "Algebraic Expressions", titleBn: "বীজগাণিতিক রাশি", summary: "Square/cube identities, factorisation, remainder theorem, and factor theorem.", keyFormulas: ["(a+b)² = a²+2ab+b²", "a³+b³ = (a+b)(a²−ab+b²)"], subtopics: ["Proving identities with x+1/x", "Cubic factorisation", "Remainder theorem"], examTip: "Check sign carefully when substituting x = −a into P(x)." },
    { id: "ssc109-4", code: "Ch 4", title: "Exponents and Logarithms", titleBn: "সূচক ও লগারিদম", summary: "Laws of indices, base-10/natural logs, mantissa, characteristic, and scientific notation.", keyFormulas: ["log(ab) = log a + log b", "logₐ(aˣ) = x"], subtopics: ["Index equations", "Log simplification proofs", "Scientific notation"], examTip: "Always state the base restriction (a > 0, a ≠ 1) in log proofs." },
    { id: "ssc109-5", code: "Ch 5", title: "Equations in One Variable", titleBn: "এক চলকবিশিষ্ট সমীকরণ", summary: "Linear and quadratic word problems, solution sets, and algebraic modelling.", subtopics: ["Fraction equations", "Age/speed/digit word problems", "Checking extraneous roots"], examTip: "Substitute your solved root back into denominators to reject division by zero." },
    { id: "ssc109-6", code: "Ch 6", title: "Lines, Angles and Triangles", titleBn: "রেখা, কোণ ও ত্রিভুজ", summary: "Parallel line angles, triangle congruence, inequalities, and angle-sum theorems.", subtopics: ["Alternate/corresponding angles", "SSS/SAS/ASA congruence", "Triangle inequality"], examTip: "State Particular Enunciation, Construction, and Proof neatly in every theorem." },
    { id: "ssc109-7", code: "Ch 7", title: "Practical Geometry", titleBn: "ব্যবহারিক জ্যামিতি", summary: "Compass-and-ruler constructions of triangles, quadrilaterals, and parallelograms.", subtopics: ["Constructing from base/angles/perimeter", "Trapezium & rhombus constructions"], examTip: "Leave light compass construction arcs visible for full board marks." },
    { id: "ssc109-8", code: "Ch 8", title: "Circle", titleBn: "বৃত্ত", summary: "Chords, inscribed angles, cyclic quadrilaterals, and tangent-radius theorems.", subtopics: ["Central angle = 2 × inscribed angle", "Opposite angles of cyclic quad = 180°", "Equal tangents from external point"], examTip: "Label centre O and every radius explicitly before citing equality." },
    { id: "ssc109-9", code: "Ch 9", title: "Trigonometric Ratios", titleBn: "ত্রিকোণমিতিক অনুপাত", summary: "Exact values (0°–90°), Pythagorean identities, and proving trig equations.", keyFormulas: ["sin²θ + cos²θ = 1", "1 + tan²θ = sec²θ"], subtopics: ["Exact table values", "LHS = RHS identity proofs", "Solving acute angle θ"], examTip: "Convert tan/cot/sec/cosec into sin and cos first when stuck on a proof." },
    { id: "ssc109-10", code: "Ch 10", title: "Distance and Elevation", titleBn: "দূরত্ব ও উচ্চতা", summary: "Angles of elevation and depression for towers, trees, hills, and rivers.", subtopics: ["Two-point tower problems", "Broken tree geometry", "Shadow length comparisons"], examTip: "Draw a crisp right-triangle diagram showing ground horizontal and angle labels." },
    { id: "ssc109-11", code: "Ch 11", title: "Algebraic Ratio and Proportion", titleBn: "বীজগাণিতিক অনুপাত ও সমানুপাত", summary: "Componendo-dividendo, continued proportion, and ratio word problems.", subtopics: ["Componendo & dividendo method", "k-method proofs", "Investment/mixture ratios"], examTip: "The k-method (x = bk, y = ck) solves almost every ratio proof cleanly." },
    { id: "ssc109-12", code: "Ch 12", title: "Simple Simultaneous Equations in Two Variables", titleBn: "দুই চলকবিশিষ্ট সরল সহসমীকরণ", summary: "Consistency criteria, substitution, elimination, cross-multiplication, and graphs.", subtopics: ["Unique vs infinite vs no solution", "Cross-multiplication formula", "Graph intersection point"], examTip: "Plot at least 3 clean integer coordinate pairs per line on graph paper." },
    { id: "ssc109-13", code: "Ch 13", title: "Finite Series", titleBn: "সসীম ধারা", summary: "Arithmetic and geometric progressions, nth term, and partial sums.", keyFormulas: ["Sₙ = n/2[2a+(n−1)d]", "Sₙ = a(rⁿ−1)/(r−1)"], subtopics: ["Finding a and d or r", "Sum of first n natural/square/cube numbers"], examTip: "Check whether r > 1 or r < 1 before picking the GP sum formula." },
    { id: "ssc109-14", code: "Ch 14", title: "Ratio, Similarity and Symmetry", titleBn: "অনুপাত, সদৃশতা ও প্রতিসমতা", summary: "Basic proportionality theorem, similar triangles, Pythagoras theorem, and rotational symmetry.", subtopics: ["Thales theorem", "Similar area ratio = (side ratio)²", "Line & rotational symmetry"], examTip: "Match corresponding vertices in exact order when stating similarity." },
    { id: "ssc109-15", code: "Ch 15", title: "Area Related Theorems and Constructions", titleBn: "ক্ষেত্রফল সম্পর্কিত উপপাদ্য ও সম্পাদ্য", summary: "Triangles/parallelograms on same base & parallels, and area-preserving constructions.", subtopics: ["Equal-area polygon transformation", "Pythagoras theorem area proof"], examTip: "Keep parallel lines accurate with a set-square during construction." },
    { id: "ssc109-16", code: "Ch 16", title: "Mensuration", titleBn: "পরিমিতি", summary: "Area/perimeter of triangles, quadrilaterals, circles, sectors, cylinders, cones, and spheres.", keyFormulas: ["V_cyl = πr²h", "V_cone = ⅓πr²h", "V_sphere = ⁴⁄₃πr³"], subtopics: ["Hollow cylinder & pipe metal volume", "Road/path around rectangular field"], examTip: "Write exact π = 3.1416 and final units (cm² / m³) in every answer." },
    { id: "ssc109-17", code: "Ch 17", title: "Statistics", titleBn: "পরিসংখ্যান", summary: "Frequency distributions, assumed mean, median, mode, frequency polygon, histogram, and ogive.", keyFormulas: ["x̄ = a + (Σfᵢuᵢ/N)×h", "Median = L + (N/2−F_c)×h/f_m"], subtopics: ["Short-cut mean table", "Ogive curve reading", "Histogram vs frequency polygon"], examTip: "Verify cumulative frequency sum matches total N before computing median." },
  ],

  /* ── 12. NCTB SSC Higher Mathematics (126) — 14 chapters ──────────────── */
  "nctb-ssc-126": [
    { id: "ssc126-1", code: "Ch 1", title: "Sets and Functions", titleBn: "সেট ও ফাংশন", summary: "De Morgan's laws, inverse functions, one-one/onto mapping, and domain-range restrictions.", subtopics: ["De Morgan proofs", "Finding f⁻¹(x)", "Piecewise/rational domains"], examTip: "Check denominator ≠ 0 and radicand ≥ 0 when computing domain." },
    { id: "ssc126-2", code: "Ch 2", title: "Algebraic Expressions", titleBn: "বীজগাণিতিক রাশি", summary: "Cyclic/symmetric polynomials, partial fractions, and factor theorem.", subtopics: ["Factoring a³+b³+c³−3abc", "Four types of partial fractions"], examTip: "Split repeated linear factors as A/(x−a) + B/(x−a)²." },
    { id: "ssc126-3", code: "Ch 3", title: "Geometry", titleBn: "জ্যামিতি", summary: "Orthogonal projections, Apollonius theorem, nine-point circle, and Ptolemy's theorem.", subtopics: ["Apollonius median theorem", "Circumcentre, incentre & orthocentre"], examTip: "Memorise Apollonius theorem AB² + AC² = 2(AD² + BD²) for CQ (Ga)." },
    { id: "ssc126-4", code: "Ch 4", title: "Geometric Constructions", titleBn: "জ্যামিতিক অঙ্কন", summary: "Constructing triangles using medians, altitude, vertical angle, and tangents/circles.", subtopics: ["Tangent to circle", "Circumcircle & incircle construction"], examTip: "Bisect two angles accurately when finding the incentre." },
    { id: "ssc126-5", code: "Ch 5", title: "Equation", titleBn: "সমীকরণ", summary: "Quadratic formula, discriminant analysis, radical equations, and quadratic graphs.", keyFormulas: ["x = (−b ± √(b²−4ac))/(2a)"], subtopics: ["Nature of roots", "Solving √ equations", "Simultaneous quadratic systems"], examTip: "Always test solutions of radical equations inside the ORIGINAL equation." },
    { id: "ssc126-6", code: "Ch 6", title: "Inequality", titleBn: "অসমতা", summary: "Linear inequalities in 1 and 2 variables, number-line plotting, and word problems.", subtopics: ["Reversing inequality sign when dividing by −", "Graphing half-planes"], examTip: "Use solid vs hollow circles cleanly on number lines." },
    { id: "ssc126-7", code: "Ch 7", title: "Infinite Series", titleBn: "অসীম ধারা", summary: "Geometric series convergence condition |r| < 1 and sum to infinity.", keyFormulas: ["S_∞ = a / (1 − r),  |r| < 1"], subtopics: ["Range of x for convergence", "Converting recurring decimals via GP"], examTip: "Always state |r| < 1 explicitly before claiming S_∞ exists." },
    { id: "ssc126-8", code: "Ch 8", title: "Trigonometry", titleBn: "ত্রিকোণমিতি", summary: "Radian measure, arc length, sector area, quadrant signs (ASTC), and general angles.", keyFormulas: ["s = rθ", "A = ½r²θ"], subtopics: ["Degree-radian conversion", "All-Sin-Tan-Cos quadrant signs", "Clock-hand angle math"], examTip: "Remember θ MUST be in radians for s = rθ and A = ½r²θ." },
    { id: "ssc126-9", code: "Ch 9", title: "Exponential and Logarithmic Functions", titleBn: "সূচকীয় ও লগারিদমীয় ফাংশন", summary: "Fractional indices, change of base, exponential graphs, and domain/range.", keyFormulas: ["logₐb = log_c(b)/log_c(a)"], subtopics: ["Solving exponential/log systems", "Graphing y = aˣ and y = logₐx"], examTip: "Check log argument > 0 after solving any logarithmic equation." },
    { id: "ssc126-10", code: "Ch 10", title: "Binomial Expansion", titleBn: "দ্বিপদী বিস্তৃতি", summary: "Pascal's triangle, general term T_{r+1}, middle terms, and numerical approximations.", keyFormulas: ["T_{r+1} = ⁿCᵣ aⁿ⁻ʳ bʳ"], subtopics: ["Coefficient of xᵏ", "x-independent term", "Approximating (1.02)⁵"], examTip: "Watch negative signs on b carefully inside (−bx)ʳ." },
    { id: "ssc126-11", code: "Ch 11", title: "Coordinate Geometry", titleBn: "স্থানাঙ্ক জ্যামিতি", summary: "Distance, triangle/polygon area (shoelace formula), slope, straight line equations, and collinearity.", keyFormulas: ["d = √((x₂−x₁)²+(y₂−y₁)²)", "y−y₁ = m(x−x₁)"], subtopics: ["Collinearity via slope", "Shoelace area formula", "Intersection of lines"], examTip: "Order vertices anti-clockwise so shoelace polygon area stays positive." },
    { id: "ssc126-12", code: "Ch 12", title: "Plane Vectors", titleBn: "সমতলীয় ভেক্টর", summary: "Vector addition, triangle/parallelogram laws, position vectors, and geometric vector proofs.", subtopics: ["Midpoint theorem by vectors", "Collinearity & parallel proof"], examTip: "Always keep vector arrows or underline notation consistent throughout." },
    { id: "ssc126-13", code: "Ch 13", title: "Solid Geometry", titleBn: "ঘন জ্যামিতি", summary: "Surface area and volume of prisms, pyramids, cones, spheres, cylinders, and capsules.", subtopics: ["Frustum & slant height l = √(h²+r²)", "Composite solids"], examTip: "Distinguish curved surface area from total surface area (adding base circle)." },
    { id: "ssc126-14", code: "Ch 14", title: "Probability", titleBn: "সম্ভাবনা", summary: "Sample spaces, probability trees, coins, dice, cards, and independent events.", keyFormulas: ["P(E) = n(E)/n(S)"], subtopics: ["Tree diagrams", "At-least-one probability = 1 − P(none)"], examTip: "Verify total probabilities across all tree branches sum to exactly 1." },
  ],

  /* ── 13. NCTB SSC ICT (154) — 6 chapters ──────────────────────────────── */
  "nctb-ssc-154": [
    { id: "ssc154-1", code: "Ch 1", title: "ICT and Our Bangladesh", titleBn: "তথ্য ও যোগাযোগ প্রযুক্তি এবং আমাদের বাংলাদেশ", summary: "Digital Bangladesh, e-learning, e-governance, e-health, e-commerce, and pioneers of ICT.", subtopics: ["Charles Babbage, Ada Lovelace, Tim Berners-Lee", "e-Services in Bangladesh"], examTip: "Pair real Bangladesh public service examples (e-Porcha, telemedicine) in answers." },
    { id: "ssc154-2", code: "Ch 2", title: "Computer and User Security", titleBn: "কম্পিউটার ও কম্পিউটার ব্যবহারকারীর নিরাপত্তা", summary: "OS updates, antivirus, strong passwords, piracy, cybercrime, and hardware troubleshooting.", subtopics: ["Malware & firewall protection", "Copyright vs piracy", "Basic PC troubleshooting"], examTip: "List concrete password rules (length, mixed case, symbols, 2FA)." },
    { id: "ssc154-3", code: "Ch 3", title: "Internet in My Education", titleBn: "আমার শিক্ষায় ইন্টারনেট", summary: "Digital content, e-books, safe browsing, search operators, and online learning platforms.", subtopics: ["PDF/e-book readers", "Evaluating credible online sources"], examTip: "Explain benefits of multimedia digital content for visual learners." },
    { id: "ssc154-4", code: "Ch 4", title: "My Writing and Accounts", titleBn: "আমার লেখালেখি ও হিসাব", summary: "Word processing formatting, tables, headers/footers, and spreadsheet formulas/charts.", keyFormulas: ["=SUM(A1:A10)", "=AVERAGE(B1:B10)", "=IF(...)"], subtopics: ["Page layout & styles", "Spreadsheet cell referencing & graphs"], examTip: "Every spreadsheet formula MUST begin with an equals sign (=)." },
    { id: "ssc154-5", code: "Ch 5", title: "Multimedia and Graphics", titleBn: "মাল্টিমিডিয়া ও গ্রাফিক্স", summary: "Presentation slides, animations, transitions, vector vs raster graphics, and photo editing.", subtopics: ["Slide design best practices", "Layers, crop & brightness tools"], examTip: "Keep text concise per slide — rely on visual hierarchy." },
    { id: "ssc154-6", code: "Ch 6", title: "Use of Database", titleBn: "ডাটাবেজের ব্যবহার", summary: "Tables, fields, records, primary keys, queries, sorting, filtering, and reports.", subtopics: ["Data types (Text/Number/Date/Currency)", "SQL/query criteria & relationships"], examTip: "Pick a unique, non-null column (like Roll/ID) as the Primary Key." },
  ],

  /* ── 14. NCTB HSC Chemistry 1st Paper (176) — 5 chapters ──────────────── */
  "nctb-hsc-176": [
    { id: "hsc176-1", code: "Ch 1", title: "Safe Use of Laboratory", titleBn: "ল্যাবরেটরির নিরাপদ ব্যবহার", summary: "Lab glassware, analytical balance, primary/secondary standard substances, and safety rules.", subtopics: ["Volumetric flask & pipette accuracy", "Bunsen burner zones", "First aid & waste disposal"], examTip: "Always specify why Na₂CO₃ is a primary standard while NaOH/KMnO₄ are secondary." },
    { id: "hsc176-2", code: "Ch 2", title: "Qualitative Chemistry", titleBn: "গুণগত রসায়ন", summary: "Quantum numbers, Bohr model, Hydrogen spectrum (Rydberg), K_sp, common-ion effect, and chromatography.", keyFormulas: ["1/λ = R_H(1/n₁²−1/n₂²)", "K_sp = [Aᵐ⁺]ⁿ[Bⁿ⁻]ᵐ"], subtopics: ["Allowed (n, l, m, s) sets", "Flame test colours", "K_ip vs K_sp precipitation"], examTip: "Explicitly compare K_ip > K_sp before concluding whether a precipitate forms." },
    { id: "hsc176-3", code: "Ch 3", title: "Periodic Properties and Chemical Bonding", titleBn: "মৌলের পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন", summary: "s/p/d/f block elements, hybridisation (sp, sp², sp³), VSEPR shapes, Fajan's rules, and H-bonding.", subtopics: ["Ionisation energy & electron affinity anomalies", "Lone-pair bond angle compression", "Polarisability & Fajan's rules"], examTip: "Explain why H₂O (104.5°) < NH₃ (107°) < CH₄ (109.5°) using lone-pair repulsion." },
    { id: "hsc176-4", code: "Ch 4", title: "Chemical Changes", titleBn: "রাসায়নিক পরিবর্তন", summary: "Reaction kinetics, Arrhenius equation, K_p vs K_c, Ostwald dilution, pH, buffers, and Hess's law.", keyFormulas: ["K_p = K_c(RT)^Δn", "pH = pKₐ + log([Salt]/[Acid])"], subtopics: ["Le Chatelier industrial Haber/Contact", "Buffer mechanism", "Enthalpy of neutralisation"], examTip: "Use only GASEOUS moles when computing Δn = n_p(g) − n_r(g)." },
    { id: "hsc176-5", code: "Ch 5", title: "Vocational / Applied Chemistry", titleBn: "কর্মমুখী রসায়ন", summary: "Food preservation, vinegar production, dairy/milk chemistry, toiletries, glass, and detergents.", subtopics: ["Vinegar & citric acid preservation", "Emulsions & suspensions", "Soap vs synthetic detergent"], examTip: "Explain how weak organic acids lower pH to inhibit microbial growth." },
  ],

  /* ── 15. NCTB HSC Chemistry 2nd Paper (177) — 5 chapters ──────────────── */
  "nctb-hsc-177": [
    { id: "hsc177-1", code: "Ch 1", title: "Environmental Chemistry", titleBn: "পরিবেশ রসায়ন", summary: "Gas laws, Dalton's partial pressure, Graham's diffusion, van der Waals equation, acid-base theories, BOD/COD.", keyFormulas: ["PV = nRT", "(P + an²/V²)(V−nb) = nRT"], subtopics: ["Arrhenius/Brønsted-Lowry/Lewis acids", "Greenhouse & ozone chemistry", "Water hardness & BOD/COD"], examTip: "Keep R = 0.0821 L·atm/(mol·K) when P is in atm and V is in litres." },
    { id: "hsc177-2", code: "Ch 2", title: "Organic Chemistry", titleBn: "জৈব রসায়ন", summary: "IUPAC naming, isomerism, Markovnikov rule, SN1/SN2, aromatic electrophilic substitution, and functional tests.", subtopics: ["Optical/geometrical isomerism", "Ortho/para vs meta directors", "Lucas, Tollens, Fehling & iodoform tests"], examTip: "Memorise reagent + condition + temperature for every major organic conversion." },
    { id: "hsc177-3", code: "Ch 3", title: "Quantitative Chemistry", titleBn: "পরিমাণগত রসায়ন", summary: "Molarity/molality, percentage purity, acid-base & redox titrations, iodometry, and Beer-Lambert law.", keyFormulas: ["V₁S₁e₁ = V₂S₂e₂", "A = εcl"], subtopics: ["Balancing KMnO₄/K₂Cr₂O₇ redox half-equations", "Indicator selection curves"], examTip: "Write exact equivalence factor 'e' (electrons transferred or H⁺/OH⁻) clearly." },
    { id: "hsc177-4", code: "Ch 4", title: "Electrochemistry", titleBn: "তড়িৎ রসায়ন", summary: "Conductance, Faraday's electrolysis laws, electrochemical series, Nernst equation, and fuel/Li-ion cells.", keyFormulas: ["W = ZIt = (MIt)/(nF)", "E = E° − (0.0592/n)log Q"], subtopics: ["Predicting spontaneity via E°_cell", "Storage batteries & corrosion protection"], examTip: "Always check E°_cell = E°_cathode − E°_anode (both written as reduction potentials)." },
    { id: "hsc177-5", code: "Ch 5", title: "Economic Chemistry", titleBn: "অর্থনৈতিক রসায়ন", summary: "Coal/natural gas reserves of BD, urea, cement, ceramic, paper, leather tanning, and nano-chemistry.", subtopics: ["Urea plant reactions", "Effluent treatment (ETP)", "Recycling & green chemistry"], examTip: "Connect industrial chemistry stems to environmental mitigation (ETP/recycling)." },
  ],

  /* ── 16. NCTB HSC Biology 1st Paper / Botany (178) — 12 chapters ──────── */
  "nctb-hsc-178": [
    { id: "hsc178-1", code: "Ch 1", title: "Cell and Its Structure", titleBn: "কোষ ও এর গঠন", summary: "Fluid-mosaic membrane, mitochondria, chloroplast, nucleus, DNA replication, transcription, and translation.", subtopics: ["Semi-conservative DNA replication", "Genetic code & codon table", "Prokaryote vs eukaryote"], examTip: "Draw neat double-helix & mRNA-ribosome diagrams in CQ (Ga)." },
    { id: "hsc178-2", code: "Ch 2", title: "Cell Division", titleBn: "কোষ বিভাজন", summary: "Cell cycle, mitosis stages, meiosis I (Prophase I sub-stages: leptotene–diakinesis), and crossing over.", subtopics: ["Pachytene chiasmata & crossing over", "Mitosis vs meiosis table"], examTip: "Keep all 5 Prophase I sub-stages in exact order (L-Z-P-D-D)." },
    { id: "hsc178-3", code: "Ch 3", title: "Cell Chemistry", titleBn: "কোষ রসায়ন", summary: "Carbohydrates, amino acids, proteins, lipids, and enzyme lock-and-key / induced-fit mechanisms.", subtopics: ["Reducing vs non-reducing sugars", "Peptide & ester bonds", "Enzyme inhibitors"], examTip: "Distinguish starch (α-glucose), cellulose (β-glucose), and glycogen cleanly." },
    { id: "hsc178-4", code: "Ch 4", title: "Microorganisms", titleBn: "অণুজীব", summary: "Virus lytic/lysogenic cycles, dengue/HIV/TMV, bacteria structure, malaria life cycle (Plasmodium).", subtopics: ["Bacteriophage T2 multiplication", "Plasmodium hepatic & erythrocytic cycle"], examTip: "Draw labelled arrow-flow life cycles for virus and Plasmodium CQs." },
    { id: "hsc178-5", code: "Ch 5", title: "Algae and Fungi", titleBn: "শৈবাল ও ছত্রাক", summary: "Ulothrix, Agaricus, late blight of potato, lichen symbiosis, and economic importance.", subtopics: ["Algae vs fungi table", "Fruiting body of Agaricus", "Symbiotic lichen types"], examTip: "Label pileus, gill, stipe, and annulus accurately on Agaricus diagram." },
    { id: "hsc178-6", code: "Ch 6", title: "Bryophyta and Pteridophyta", titleBn: "ব্রায়োফাইটা ও টেরিডোফাইটা", summary: "Riccia thallus, Pteris fern anatomy, sporophyte/gametophyte, and alternation of generations.", subtopics: ["Prothallus of Pteris", "Bryophyte vs pteridophyte traits"], examTip: "Explain why bryophytes are called 'amphibians of the plant kingdom'." },
    { id: "hsc178-7", code: "Ch 7", title: "Gymnosperm and Angiosperm", titleBn: "নগ্নবীজী ও আবৃতবীজী উদ্ভিদ", summary: "Cycas coralloid root & reproduction, Poaceae and Malvaceae floral formulas/diagrams.", subtopics: ["Cycas vs angiosperms", "Floral diagram & floral formula"], examTip: "Memorise exact floral formula symbols (+, ⊕, K, C, A, G) for Poaceae & Malvaceae." },
    { id: "hsc178-8", code: "Ch 8", title: "Tissue and Tissue System", titleBn: "টিস্যু ও টিস্যুতন্ত্র", summary: "Meristem, epidermal/ground/vascular systems, monocot vs dicot root and stem cross-sections.", subtopics: ["Open vs closed vascular bundles", "Radial/conjoint/concentric arrangement"], examTip: "Compare monocot vs dicot stem cleanly by scattered vs ringed vascular bundles." },
    { id: "hsc178-9", code: "Ch 9", title: "Plant Physiology", titleBn: "উদ্ভিদ শারীরতত্ত্ব", summary: "Mineral uptake, stomatal transpiration, C3/C4 photosynthesis, glycolysis, Krebs cycle, and ETS.", subtopics: ["Hatch-Slack C4 pathway", "ATP yield per glucose", "Fermentation"], examTip: "Memorise total aerobic ATP tally and exact site of each cycle (cytosol vs matrix vs cristae)." },
    { id: "hsc178-10", code: "Ch 10", title: "Plant Reproduction", titleBn: "উদ্ভিদ প্রজনন", summary: "Micro/megasporogenesis, double fertilisation, triple fusion, endosperm, and parthenogenesis.", subtopics: ["Embryo sac 8-nuclei stage", "Artificial hybridisation"], examTip: "Note: synergid + egg (2n zygote) + polar nuclei (3n endosperm) = double fertilisation." },
    { id: "hsc178-11", code: "Ch 11", title: "Biotechnology", titleBn: "জীবপ্রযুক্তি", summary: "Plant tissue culture, micropropagation, recombinant DNA, plasmid cloning, genome sequencing, and GMOs.", subtopics: ["Restriction enzyme + ligase", "Golden rice & Bt crops", "Insulin synthesis"], examTip: "Number every recombinant DNA step chronologically in CQ (Ga)." },
    { id: "hsc178-12", code: "Ch 12", title: "Environment, Distribution and Conservation of Organisms", titleBn: "জীবের পরিবেশ, বিস্তার ও সংরক্ষণ", summary: "Biomes of Bangladesh (Sundarbans), adaptations, biodiversity hotspots, in-situ & ex-situ conservation.", subtopics: ["Hydrophyte/xerophyte/halophyte adaptations", "Endemic & endangered species"], examTip: "Cite Sundarbans pneumatophores and viviparous germination for halophyte CQs." },
  ],

  /* ── 17. NCTB HSC Biology 2nd Paper / Zoology (179) — 12 chapters ─────── */
  "nctb-hsc-179": [
    { id: "hsc179-1", code: "Ch 1", title: "Animal Diversity and Classification", titleBn: "প্রাণীর বিভিন্নতা ও শ্রেণিবিন্যাস", summary: "Symmetry, coelom, segmentation, major invertebrate phyla, and vertebrate classes under Chordata.", subtopics: ["Porifera to Echinodermata traits", "Chordata diagnostic features"], examTip: "Always state the 3 fundamental Chordata traits: notochord, dorsal nerve cord, pharyngeal slits." },
    { id: "hsc179-2", code: "Ch 2", title: "Introduction to Animals", titleBn: "প্রাণীর পরিচিতি", summary: "Hydra (cnidocyte, locomotion, symbiosis), Grasshopper (ommatidium, trachea), and Rohu fish (heart, gills, swim bladder).", subtopics: ["Hydra nematocyst discharge", "Superposition vs apposition vision", "Venous heart of Labeo rohita"], examTip: "Compare ommatidium bright-light vs dim-light image formation cleanly." },
    { id: "hsc179-3", code: "Ch 3", title: "Human Physiology: Digestion and Absorption", titleBn: "পরিপাক ও শোষণ", summary: "Digestive organs, enzymes, bile, hormonal control, absorption in villi, and obesity.", subtopics: ["Carbohydrate/protein/lipid digestion table", "Gastrin/secretin/CCK", "BMI obesity classes"], examTip: "Remember bile has NO enzymes — it emulsifies fats physically." },
    { id: "hsc179-4", code: "Ch 4", title: "Blood and Circulation", titleBn: "রক্ত ও সঞ্চালন", summary: "RBC/WBC/platelets, coagulation cascade, heart conduction (SAN/AVN), cardiac cycle, baroreceptors, and ECG.", subtopics: ["Pacemaker & Purkinje fibres", "Systole/diastole timing (0.8 s)", "Angina, MI & bypass"], examTip: "Link P, QRS, and T waves cleanly to atrial/ventricular depolarisation." },
    { id: "hsc179-5", code: "Ch 5", title: "Breathing and Respiration", titleBn: "শ্বসন ও শ্বাসক্রিয়া", summary: "Alveoli, O₂/CO₂ transport (oxyhaemoglobin, chloride shift), neural control, and respiratory illness.", subtopics: ["Haemoglobin saturation", "Bicarbonate transport", "Sinusitis & otitis media"], examTip: "Explain why 70% of CO₂ travels as HCO₃⁻ in blood plasma." },
    { id: "hsc179-6", code: "Ch 6", title: "Waste and Elimination (Excretion)", titleBn: "বর্জ্য ও নিষ্কাশন", summary: "Kidney anatomy, nephron filtration/reabsorption, ADH/aldosterone osmoregulation, and dialysis.", subtopics: ["Counter-current mechanism", "Haemodialysis vs peritoneal dialysis"], examTip: "Specify ADH increases collecting-duct permeability to conserve water." },
    { id: "hsc179-7", code: "Ch 7", title: "Locomotion and Movement", titleBn: "চলন ও অঙ্গচালনা", summary: "Axial/appendicular skeleton (206 bones), Haversian system, muscle types, lever action, and fractures.", subtopics: ["Vertebral formula", "Smooth vs skeletal vs cardiac muscle", "Sprain & dislocation first aid"], examTip: "Label Haversian canal, lacunae, and canaliculi on compact bone diagram." },
    { id: "hsc179-8", code: "Ch 8", title: "Coordination and Control", titleBn: "সমন্বয় ও নিয়ন্ত্রণ", summary: "Brain regions, 12 cranial nerves, eye/ear sensory physiology, and major endocrine hormones.", subtopics: ["Cranial nerve names & functions", "Rods vs cones & accommodation", "Negative feedback hormone loops"], examTip: "Memorise cranial nerves (sensory/motor/mixed) with a quick mnemonic." },
    { id: "hsc179-9", code: "Ch 9", title: "Continuity of Human Life", titleBn: "মানব জীবনের ধারাবাহিকতা", summary: "Gametogenesis, menstrual cycle hormones, fertilisation, cleavage, germ layers, placenta, and IVF.", subtopics: ["FSH/LH/estrogen/progesterone graph", "Ectoderm/mesoderm/endoderm derivatives"], examTip: "Match each embryonic germ layer cleanly to organs formed." },
    { id: "hsc179-10", code: "Ch 10", title: "Defense Mechanism of Human Body", titleBn: "মানবদেহের প্রতিরক্ষা", summary: "Innate vs adaptive immunity, phagocytes, antibodies (IgG/IgA/IgM/IgE/IgD), B/T cells, and vaccines.", subtopics: ["First/second/third line defense", "Active vs passive immunity", "Memory cells"], examTip: "Draw the Y-shaped antibody showing heavy/light chains and antigen-binding site." },
    { id: "hsc179-11", code: "Ch 11", title: "Genetics and Evolution", titleBn: "জিনতত্ত্ব ও বিবর্তন", summary: "Mendel's laws, incomplete dominance, epistasis, sex-linked traits, Rh/ABO erythroblastosis, and Darwinism.", subtopics: ["9:3:3:1 modified ratios (12:3:1, 9:7, 13:3)", "Haemophilia & colour blindness"], examTip: "Write exact F₁ genotype and F₂ Punnett square for every Mendelian deviation CQ." },
    { id: "hsc179-12", code: "Ch 12", title: "Animal Behavior", titleBn: "প্রাণীর আচরণ", summary: "Innate reflexes, taxis, FAP, imprinting, Pavlov classical conditioning, honeybee waggle dance, and altruism.", subtopics: ["Migration & social insects", "Conditioned vs unconditioned stimulus"], examTip: "Always illustrate innate vs learned behavior with distinct named examples." },
  ],

  /* ── 18. NCTB HSC ICT (275) — 6 chapters ──────────────────────────────── */
  "nctb-hsc-275": [
    { id: "hsc275-1", code: "Ch 1", title: "ICT: Global and Bangladesh Perspective", titleBn: "তথ্য ও যোগাযোগ প্রযুক্তি: বিশ্ব ও বাংলাদেশ প্রেক্ষিত", summary: "Global village, VR, AI, robotics, cryosurgery, biometrics, bioinformatics, nanotechnology, and ethics.", subtopics: ["Biometrics verification vs identification", "Genetic engineering & ethics"], examTip: "Match each technology accurately to its medical/security case in the CQ stem." },
    { id: "hsc275-2", code: "Ch 2", title: "Communication Systems and Networking", titleBn: "কমিউনিকেশন সিস্টেমস ও নেটওয়ার্কিং", summary: "Bandwidth, serial/parallel transmission, coaxial/fibre optic, wireless generations, topologies, and cloud.", subtopics: ["Simplex/half/full duplex", "Star/bus/ring/mesh topologies", "LAN/MAN/WAN & protocols"], examTip: "Contrast fibre optic vs twisted pair using attenuation, speed, and EMI immunity." },
    { id: "hsc275-3", code: "Ch 3", title: "Number Systems and Digital Devices", titleBn: "সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস", summary: "Binary/octal/hex conversion, 2's complement subtraction, BCD/ASCII/Unicode, Boolean algebra, gates, adders.", keyFormulas: ["A + A'B = A + B", "(A+B)' = A'·B'"], subtopics: ["De Morgan's simplification", "Half/full adder & encoder/decoder", "NAND/NOR universal gates"], examTip: "Show every carry bit and final sign bit when doing 8-bit 2's complement arithmetic." },
    { id: "hsc275-4", code: "Ch 4", title: "Introduction to Web Design and HTML", titleBn: "ওয়েব ডিজাইন পরিচিতি এবং HTML", summary: "Static vs dynamic sites, URL/DNS, HTML5 structure, headings, lists, links, images, and colspan/rowspan tables.", subtopics: ["Nested lists", "Hyperlinks & mailto", "Complex HTML tables with rowspan/colspan"], examTip: "Count total grid cells per row carefully before setting colspan/rowspan." },
    { id: "hsc275-5", code: "Ch 5", title: "Programming Language (C)", titleBn: "প্রোগ্রামিং ভাষা (C)", summary: "Algorithms, flowcharts, variables, operators, if-else, switch, for/while/do-while loops, arrays, and functions.", subtopics: ["Dry-running loop outputs", "Prime/factorial/Fibonacci C programs", "Flowchart symbols"], examTip: "Trace variable values step-by-step in a table when predicting C program output." },
    { id: "hsc275-6", code: "Ch 6", title: "Database Management System (DBMS)", titleBn: "ডেটাবেজ ম্যানেজমেন্ট সিস্টেম", summary: "RDBMS keys (primary/foreign/composite), 1-1/1-N/N-M relationships, sorting, indexing, SQL, and encryption.", keyFormulas: ["SELECT ... FROM ... WHERE ... ORDER BY ..."], subtopics: ["CREATE/INSERT/SELECT/UPDATE/DELETE SQL", "Data security & normalisation basics"], examTip: "Use single quotes around SQL string literals and verify WHERE conditions carefully." },
  ],

  /* ── 19. Pearson Edexcel IGCSE Human Biology (4HB1) — 13 official topics ─ */
  "edexcel-igcse-4hb1": [
    { id: "4hb1-1", code: "Topic 1", title: "Cells and Tissues", summary: "Eukaryotic cell ultrastructure, microscopes, cell specialisation, tissues, organs, and stem cells.", subtopics: ["Animal cell organelles", "Magnification = image / actual", "Mitosis & meiosis basics", "Differentiation & tissues"], examTip: "Convert mm to μm (×1000) before applying the magnification equation." },
    { id: "4hb1-2", code: "Topic 2", title: "Biological Molecules", summary: "Carbohydrates, lipids, proteins, water, vitamins, minerals, enzyme kinetics, and food tests.", keyFormulas: ["Q₁₀ ≈ rate(T+10)/rate(T)"], subtopics: ["Benedict's, iodine, biuret & emulsion tests", "Lock-and-key vs induced fit", "pH & temperature denaturation"], examTip: "State the exact starting AND ending colour for every food test (e.g. blue → brick-red precipitate)." },
    { id: "4hb1-3", code: "Topic 3", title: "Movement of Substances Into and Out of Cells", summary: "Diffusion, osmosis, active transport, surface area-to-volume ratio, and membrane permeability.", subtopics: ["Water potential gradients", "Turgor, lysis & crenation", "ATP-driven active uptake"], examTip: "Always state 'net movement of water molecules down a water potential gradient across a partially permeable membrane' for osmosis." },
    { id: "4hb1-4", code: "Topic 4", title: "Form and Movement: Bones, Muscles and Joints", summary: "Axial/appendicular skeleton, bone structure, synovial joints, antagonistic muscles, and cartilage/ligaments.", subtopics: ["Hinge vs ball-and-socket joints", "Biceps/triceps lever action", "Bone growth, osteoporosis & fractures"], examTip: "Explain why muscles can only pull and therefore work in antagonistic pairs." },
    { id: "4hb1-5", code: "Topic 5", title: "Coordination", summary: "CNS & PNS, neurone types, synapses, reflex arcs, eye accommodation, ear balance/hearing, and hormones.", subtopics: ["Sensory, relay & motor neurones", "Neurotransmitter diffusion across synapse", "Iris reflex & lens focusing", "Endocrine glands (insulin, adrenaline, ADH)"], examTip: "Contrast rapid electrical nervous responses (localised, short-lived) with slower chemical hormonal responses (widespread, longer-lasting)." },
    { id: "4hb1-6", code: "Topic 6", title: "Nutrition and Energy", summary: "Balanced diet, dental anatomy, alimentary canal, mechanical/chemical digestion, bile, absorption in villi, and energy values.", keyFormulas: ["Energy (J) = m × 4.2 × ΔT"], subtopics: ["Amylase, protease & lipase substrates", "Peristalsis & sphincters", "Villus microvilli & lacteals", "Deficiency diseases (scurvy, rickets, anaemia)"], examTip: "State clearly that bile contains NO enzymes — it emulsifies fats to increase surface area for lipase." },
    { id: "4hb1-7", code: "Topic 7", title: "Respiration", summary: "Aerobic & anaerobic respiration, ATP synthesis, mitochondria, oxygen debt, and lactic acid breakdown in the liver.", keyFormulas: ["C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP"], subtopics: ["Aerobic vs anaerobic ATP yield", "Respirometer measurements", "Post-exercise oxygen debt"], examTip: "Link anaerobic respiration during sprinting to lactic acid build-up, muscle fatigue, and post-exercise EPOC." },
    { id: "4hb1-8", code: "Topic 8", title: "Gas Exchange", summary: "Trachea, bronchi, bronchioles, alveoli adaptations, intercostal/diaphragm mechanics, lung volumes, and smoking diseases.", subtopics: ["Boyle's law ventilation mechanics", "Spirometer tidal & vital capacity", "Tar, nicotine, CO & emphysema"], examTip: "Use pressure-volume causality: volume increases → thoracic pressure drops below atmospheric pressure → air flows in." },
    { id: "4hb1-9", code: "Topic 9", title: "Internal Transport", summary: "Cardiac cycle, double circulation, heart valves, arteries/veins/capillaries, blood cells, clotting, and CHD.", subtopics: ["RBC, WBC, platelets & plasma", "Lymphatic system & tissue fluid", "Atherosclerosis & blood pressure"], examTip: "Explain the thick left ventricular wall in terms of pumping oxygenated blood around the whole body at high pressure." },
    { id: "4hb1-10", code: "Topic 10", title: "Homeostatic Mechanisms", summary: "Negative feedback, kidney/nephron ultrafiltration, selective reabsorption, ADH osmoregulation, skin thermoregulation, and blood glucose.", subtopics: ["Bowman's capsule & Loop of Henle", "Dialysis & kidney transplant", "Vasodilation/vasoconstriction & sweating", "Type 1 vs Type 2 diabetes"], examTip: "Always name the receptor, coordinator, effector, and corrective response in negative feedback questions." },
    { id: "4hb1-11", code: "Topic 11", title: "Reproduction and Heredity", summary: "Male/female reproductive systems, menstrual cycle hormones, fertilisation, placenta, DNA, Punnett squares, and mutations.", subtopics: ["FSH, LH, oestrogen & progesterone", "Dominant/recessive/codominant crosses", "Sex-linked inheritance & genetic counselling"], examTip: "Show parental genotypes, gametes, Punnett square, and exact phenotype ratio on every genetics question." },
    { id: "4hb1-12", code: "Topic 12", title: "Microorganisms and Disease", summary: "Bacteria, viruses, fungi, protists, transmission routes, immune system, vaccination, antibiotics, and sewage hygiene.", subtopics: ["Pathogen life cycles (malaria, cholera, HIV, flu)", "Phagocytes, lymphocytes & memory cells", "Antibiotic resistance & herd immunity"], examTip: "State clearly that antibiotics kill bacteria (cell wall/ribosome targets) and do NOT treat viral infections." },
    { id: "4hb1-13", code: "Topic 13", title: "Environment and Human Impact", summary: "Nutrient cycles, food webs, pollution, eutrophication, greenhouse effect, conservation, and public health sanitation.", subtopics: ["Carbon & nitrogen cycles", "Sewage treatment & water quality", "Air pollution (SO₂, CO, NOₓ)"], examTip: "Describe eutrophication step-by-step: leaching → algal bloom → death → bacterial decomposition → O₂ depletion." },
  ],

  /* ── 20. Cambridge A-Level Human Biology Focus (9700-HB) — 10 units ───── */
  "caie-alevel-9700-hb": [
    { id: "9700hb-1", code: "Unit 1", title: "Cell Structure & Human Ultrastructure", summary: "Mapped to Cambridge 9700 Topic 1: TEM/SEM microscopy, eukaryotic organelles, cytoskeleton, and ATP synthesis sites.", keyFormulas: ["M = I / A", "1 mm = 1000 μm = 10⁶ nm"], subtopics: ["Rough/smooth ER & Golgi apparatus", "Lysosomes, mitochondria & centrioles", "Resolution vs magnification"], examTip: "Disclose that 9700-HB is a dedicated Human Biology focus track derived from Cambridge 9700 Biology." },
    { id: "9700hb-2", code: "Unit 2", title: "Biological Molecules & Protein Structure", summary: "Mapped to Cambridge 9700 Topic 2: glycosidic, peptide & ester bonds, collagen vs haemoglobin, and water properties.", subtopics: ["Primary to quaternary folding", "Fibrous vs globular proteins", "Phospholipid bilayer chemistry"], examTip: "Distinguish disulfide bridges (covalent, cysteine) from hydrogen and ionic bonds in tertiary stability." },
    { id: "9700hb-3", code: "Unit 3", title: "Enzyme Kinetics & Inhibition", summary: "Mapped to Cambridge 9700 Topic 3: activation energy, Vmax, Km, competitive/non-competitive inhibition, and immobilisation.", keyFormulas: ["v₀ = Vmax[S] / (Km + [S])"], subtopics: ["Michaelis-Menten interpretation", "Active-site vs allosteric binding", "Clinical enzyme assays"], examTip: "State whether Vmax and Km change or stay constant for each inhibitor class." },
    { id: "9700hb-4", code: "Unit 4", title: "Cell Membranes, Transport & Signalling", summary: "Mapped to Cambridge 9700 Topic 4: fluid mosaic model, facilitated diffusion, cotransport, endocytosis, and receptor signalling.", subtopics: ["Cholesterol fluidity buffering", "Sodium-potassium ATPase pump", "Insulin/glucagon receptor cascades"], examTip: "Link cell-surface glycoproteins and glycolipids specifically to cell-to-cell recognition and antigen presentation." },
    { id: "9700hb-5", code: "Unit 5", title: "Mitotic Cell Cycle, Stem Cells & Cancer", summary: "Mapped to Cambridge 9700 Topic 5: interphase checkpoints, mitosis phases, telomeres, oncogenes, and tumour suppressors.", subtopics: ["Prophase–Telophase mechanics", "Malignant vs benign tumours", "Haematopoietic stem cell therapy"], examTip: "Name the exact checkpoint (G₁/S) and role of p53 when discussing uncontrolled cell division." },
    { id: "9700hb-6", code: "Unit 6", title: "Gas Exchange in Humans", summary: "Mapped to Cambridge 9700 Topic 9: trachea/bronchus histology, cartilage, smooth muscle, ciliated epithelium, and alveoli.", subtopics: ["Goblet cells & mucociliary escalator", "Elastic fibres & recoil", "Fick's law diffusion gradient"], examTip: "Quote Fick's law (surface area × concentration difference ÷ thickness) to explain alveolar efficiency." },
    { id: "9700hb-7", code: "Unit 7", title: "Mammalian Transport & Cardiac Cycle", summary: "Mapped to Cambridge 9700 Topic 8: Bohr shift, chloride shift, ECG/SAN/AVN/Purkinje conduction, and Wiggers pressure curves.", subtopics: ["Oxyhaemoglobin dissociation curve", "Foetal vs adult haemoglobin", "Atrial/ventricular pressure crossovers"], examTip: "Explain the 0.1 s AVN delay so atria finish emptying before ventricular systole begins." },
    { id: "9700hb-8", code: "Unit 8", title: "Infectious Disease & Adaptive Immunity", summary: "Mapped to Cambridge 9700 Topics 10–11: cholera, TB, malaria, HIV, clonal selection, monoclonal antibodies, and vaccines.", subtopics: ["T-helper, T-killer & B-plasma cells", "Primary vs secondary antibody curve", "ELISA & monoclonal diagnostics"], examTip: "Name antigen-presenting cells (macrophages), clonal expansion, and memory cells in every immune-response essay." },
    { id: "9700hb-9", code: "Unit 9", title: "Cellular Respiration & Metabolic Control", summary: "Mapped to Cambridge 9700 Topic 12: glycolysis, link reaction, Krebs cycle, oxidative phosphorylation, and RQ.", keyFormulas: ["RQ = CO₂ produced / O₂ consumed"], subtopics: ["Substrate-level vs chemiosmosis", "NAD/FAD electron carriers", "Mammalian lactate vs yeast ethanol pathways"], examTip: "Check compartment locations carefully: cytosol, mitochondrial matrix, and inner membrane cristae." },
    { id: "9700hb-10", code: "Unit 10", title: "Homeostasis, Neurobiology & Human Genetics", summary: "Mapped to Cambridge 9700 Topics 14–16: nephron counter-current, action potentials, neuromuscular junctions, and inherited disease.", subtopics: ["Depolarisation & saltatory conduction", "Sliding filament theory (actin/myosin)", "Chi-squared & Hardy-Weinberg screening"], examTip: "Mention Ca²⁺ binding troponin to shift tropomyosin and expose myosin-binding sites on actin." },
  ],

  /* ── 21. Pearson Edexcel IGCSE Mathematics B (4MB1) — 10 official topics ─ */
  "edexcel-igcse-4mb1": [
    { id: "4mb1-1", code: "Topic 1", title: "Number", summary: "Integers, fractions, decimals, standard form, surds, bounds, percentages, ratios, and currency conversions.", subtopics: ["Upper & lower bound error intervals", "Rationalising surd denominators", "Reverse percentage & compound interest"], examTip: "For maximum quotient (a ÷ b), always divide upper bound of a by lower bound of b." },
    { id: "4mb1-2", code: "Topic 2", title: "Sets", summary: "Set notation, Venn diagrams up to three sets, union, intersection, complement, and cardinality problems.", subtopics: ["n(A ∪ B) = n(A) + n(B) − n(A ∩ B)", "Shading three-set regions", "Subset & universal set notation"], examTip: "Fill in the central three-way intersection first before subtracting to find remaining Venn regions." },
    { id: "4mb1-3", code: "Topic 3", title: "Algebra", summary: "Indices, factorisation, algebraic fractions, quadratic formula, completing the square, variation, and simultaneous equations.", keyFormulas: ["x = (−b ± √(b² − 4ac)) / 2a"], subtopics: ["Direct & inverse proportion", "Linear/quadratic simultaneous systems", "Algebraic proof & inequalities"], examTip: "Check every fraction restriction (denominator ≠ 0) and simplify fully by factorising first." },
    { id: "4mb1-4", code: "Topic 4", title: "Functions & Calculus", summary: "Domain, range, composite and inverse functions, kinematics, differentiation of polynomials, and turning points.", keyFormulas: ["d/dx(axⁿ) = naxⁿ⁻¹", "fg(x) = f(g(x))"], subtopics: ["Finding f⁻¹(x) algebraically", "Stationary points & nature (d²y/dx²)", "Velocity/acceleration via differentiation"], examTip: "When evaluating fg(x), apply g FIRST, then substitute the result into f." },
    { id: "4mb1-5", code: "Topic 5", title: "Matrices", summary: "Matrix addition, scalar & matrix multiplication, 2×2 determinant, inverse matrix, and solving linear systems.", keyFormulas: ["det(A) = ad − bc", "A⁻¹ = (1/det) [[d, −b], [−c, a]]"], subtopics: ["Singular matrices (det = 0)", "Matrix order compatibility", "Non-commutativity (AB ≠ BA)"], examTip: "Always test AA⁻¹ = I on paper to catch sign flips inside the adjoint matrix." },
    { id: "4mb1-6", code: "Topic 6", title: "Geometry", summary: "Angle theorems, polygons, circle theorems, congruent & similar triangles, loci, and constructions.", subtopics: ["Alternate segment theorem", "Intersecting chords", "Scale factor area (k²) & volume (k³)"], examTip: "Quote exact geometric reasons (e.g. 'opposite angles of a cyclic quadrilateral sum to 180°') to secure reasoning marks." },
    { id: "4mb1-7", code: "Topic 7", title: "Mensuration", summary: "Perimeter, sector area, arc length, prisms, cylinders, cones, spheres, pyramids, and frustums.", keyFormulas: ["V_cone = ⅓πr²h", "V_sphere = ⁴⁄₃πr³", "A_sector = (θ/360)πr²"], subtopics: ["Compound 3D solids", "Frustum volume by subtraction", "Surface area with slant height"], examTip: "Write exact answers in terms of π until the final step so intermediate rounding never costs accuracy marks." },
    { id: "4mb1-8", code: "Topic 8", title: "Vectors & Transformation Geometry", summary: "Column vectors, magnitude, collinearity/ratios, translations, reflections, rotations, enlargements, and 2×2 transformation matrices.", keyFormulas: ["|AB| = √(x² + y²)"], subtopics: ["Proving points collinear", "Combining matrix transformations (BA = A then B)", "Negative/fractional enlargement centres"], examTip: "Remember matrix multiplication applies RIGHT to LEFT: BA transforms by A first, then B." },
    { id: "4mb1-9", code: "Topic 9", title: "Trigonometry", summary: "SOHCAHTOA, sine rule, cosine rule, area ½ab sin C, bearings, 3D trigonometry, and trig graphs.", keyFormulas: ["a² = b² + c² − 2bc cos A", "a/sin A = b/sin B"], subtopics: ["Ambiguous case of sine rule", "3D angle between line and plane", "Solving trig equations 0°–360°"], examTip: "Identify the obtuse alternative (180° − θ) whenever using the sine rule to find an unknown angle." },
    { id: "4mb1-10", code: "Topic 10", title: "Statistics & Probability", summary: "Grouped mean, cumulative frequency, histograms (frequency density), tree diagrams, conditional probability, and expectation.", keyFormulas: ["FD = Frequency / Class width"], subtopics: ["Median & IQR from cumulative curve", "Independent vs dependent events", "Expected frequency n × p"], examTip: "Always use class MIDPOINTS for grouped mean and class WIDTH for histogram frequency density." },
  ],

  /* ── 22. Pearson Edexcel A-Level / IAL Math B Focus (9MA0-B) — 10 units ─ */
  "edexcel-ial-mathb": [
    { id: "9ma0b-1", code: "Unit 1", title: "Algebraic Methods, Surds & Proof", summary: "Mapped to Edexcel 9MA0 / WMA11–12: algebraic division, factor/remainder theorems, partial fractions, and proof by exhaustion/contradiction.", subtopics: ["Completing the square & discriminants", "Rationalising & indices", "Counter-examples & deduction"], examTip: "Explicitly disclose that Edexcel's official follow-on after 4MB1 is A-Level 9MA0 / IAL WMA11–14 (no standalone 'A-Level Math B' code exists)." },
    { id: "9ma0b-2", code: "Unit 2", title: "Functions, Coordinate Geometry & Transformations", summary: "Modulus functions, composite/inverse domain-range mapping, circles, and parametric curves.", keyFormulas: ["(x − a)² + (y − b)² = r²"], subtopics: ["Sketching |f(x)| and f(|x|)", "Tangents & normals to circles", "Converting parametric to Cartesian"], examTip: "Always verify that the range of the inner function fits inside the domain of the outer function." },
    { id: "9ma0b-3", code: "Unit 3", title: "Sequences, Series & Binomial Expansion", summary: "Arithmetic/geometric series, sigma notation, convergence |r| < 1, and rational-power binomial expansion.", keyFormulas: ["S∞ = a / (1 − r)", "(1 + bx)ⁿ = 1 + nbx + n(n−1)/2 (bx)² + …"], subtopics: ["Compound growth modelling", "Validity intervals for binomial series", "Recurrence relations"], examTip: "State the exact validity condition |bx| < 1 whenever expanding for negative or fractional powers." },
    { id: "9ma0b-4", code: "Unit 4", title: "Exponentials, Logarithms & Modelling", summary: "Natural log ln, laws of logarithms, exponential decay/growth, and linearising y = axⁿ / abˣ.", keyFormulas: ["log_a(xy) = log_a x + log_a y", "d/dx(eᵏˣ) = keᵏˣ"], subtopics: ["Solving hidden quadratics in eˣ", "Finding gradient & intercept on log-log plots", "Half-life & logistic modelling"], examTip: "Reject negative arguments inside ln(x) when checking final algebraic solutions." },
    { id: "9ma0b-5", code: "Unit 5", title: "Trigonometry, Identities & Radians", summary: "Radians, arc/sector formulas, reciprocal functions, compound/double angles, and R sin(x + α) harmonic form.", keyFormulas: ["sin²θ + cos²θ = 1", "cos 2θ = 2cos²θ − 1", "s = rθ"], subtopics: ["Small-angle approximations", "Solving trigonometric equations in radians", "Maximum/minimum values using R form"], examTip: "Switch calculators to RADIANS before every A-Level calculus or arc-length problem." },
    { id: "9ma0b-6", code: "Unit 6", title: "Matrices & Linear Transformations (Math B Extension)", summary: "Direct progression from 4MB1: 2×2 & 3×3 determinants, inverses, invariant lines, and simultaneous systems.", keyFormulas: ["A⁻¹ = (1/det A) adj(A)"], subtopics: ["Matrix reflection/rotation/shear proofs", "Area scale factor = |det M|", "Solving 3-variable systems"], examTip: "Test whether a point (x, y) maps to itself (invariant point) vs onto the same line (invariant line)." },
    { id: "9ma0b-7", code: "Unit 7", title: "Differentiation & Differential Equations", summary: "Chain, product & quotient rules, implicit & parametric differentiation, concavity, and separable ODEs.", keyFormulas: ["d(uv)/dx = u'v + uv'", "d(u/v)/dx = (u'v − uv') / v²"], subtopics: ["Connected rates of change", "Points of inflection", "Forming & solving dy/dx = f(x)g(y)"], examTip: "Keep track of dy/dx terms explicitly during implicit differentiation before factoring." },
    { id: "9ma0b-8", code: "Unit 8", title: "Integration & Numerical Methods", summary: "Integration by substitution, by parts, partial fractions, trapezium rule, and Newton-Raphson root finding.", keyFormulas: ["∫ u dv/dx dx = uv − ∫ v du/dx dx", "xₙ₊₁ = xₙ − f(xₙ)/f'(xₙ)"], subtopics: ["Area between two curves", "Change-of-sign root proofs", "Over/under-estimate reasoning for trapezium rule"], examTip: "Never forget '+ c' on indefinite integrals, and change limits when using substitution on definite integrals." },
    { id: "9ma0b-9", code: "Unit 9", title: "Vectors in 2D & 3D Geometry", summary: "Position vectors, unit vectors, dot product, vector geometry proofs, and shortest distances.", keyFormulas: ["a · b = |a||b| cos θ"], subtopics: ["Parallel & perpendicular tests", "3D triangle area", "Collinearity & ratio division"], examTip: "Always show the explicit scalar multiple k (e.g. AB = k·BC) AND shared point B to conclude collinearity." },
    { id: "9ma0b-10", code: "Unit 10", title: "Applied Statistics & Mechanics", summary: "Normal/binomial distributions, hypothesis testing, correlation, SUVAT kinematics, Newton's laws, and moments.", keyFormulas: ["Z = (X − μ) / σ", "v² = u² + 2as", "F = ma"], subtopics: ["One- & two-tailed p-values", "Connected particles & pulleys", "Equilibrium & friction μR"], examTip: "Always state H₀, H₁, significance level, and a plain-English contextual conclusion in hypothesis tests." },
  ],
};

export const EXTRA_SUBJECT_DEFINITIONS = [
  {
    hub: "IGCSE" as const,
    id: "edexcel-igcse-4eb1",
    name: "English Language B",
    category: "Languages & English" as const,
    qualification: "International GCSE" as const,
    board: "Pearson Edexcel" as const,
    specCode: "4EB1",
    tierLabel: "Linear · Paper 1 (3h, 100 marks) + Optional Spoken (4EB1/E)",
    officialSpecUrl:
      "https://qualifications.pearson.com/en/qualifications/edexcel-international-gcses/english-language-b-2016.html",
    officialPapersUrl:
      "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
    linkedPaperQuery: "4EB1",
  },
  {
    hub: "A-Level" as const,
    id: "edexcel-ial-wen01",
    name: "English Language (IAL)",
    category: "Languages & English" as const,
    qualification: "International A-Level" as const,
    board: "Pearson Edexcel" as const,
    specCode: "WEN01–WEN04",
    tierLabel: "AS (WEN01–02) & A2 (WEN03–04)",
    officialSpecUrl:
      "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/english-language-2015.html",
    officialPapersUrl:
      "https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html",
    linkedPaperQuery: "WEN01",
  },
];
