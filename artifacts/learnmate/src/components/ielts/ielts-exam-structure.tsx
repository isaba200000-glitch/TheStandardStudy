import { BookOpen, Clock, Headphones, Mic, PenTool } from "lucide-react";

/**
 * Official IELTS Listening & Reading Raw-to-Band conversion helper (Academic reference).
 * Always labeled as an approximate practice conversion — never an official result.
 */
export function ieltsRawToBandEstimate(correct: number, total: number): number {
  if (total <= 0) return 0;
  const scaledOutOf40 = Math.round((correct / total) * 40);
  if (scaledOutOf40 >= 39) return 9.0;
  if (scaledOutOf40 >= 37) return 8.5;
  if (scaledOutOf40 >= 35) return 8.0;
  if (scaledOutOf40 >= 32) return 7.5;
  if (scaledOutOf40 >= 30) return 7.0;
  if (scaledOutOf40 >= 26) return 6.5;
  if (scaledOutOf40 >= 23) return 6.0;
  if (scaledOutOf40 >= 18) return 5.5;
  if (scaledOutOf40 >= 16) return 5.0;
  if (scaledOutOf40 >= 13) return 4.5;
  if (scaledOutOf40 >= 10) return 4.0;
  if (scaledOutOf40 >= 6) return 3.5;
  if (scaledOutOf40 >= 4) return 3.0;
  return 2.5;
}

const BAND_CONVERSION_ROWS = [
  { band: "9.0", listening: "39–40", readingAc: "39–40", readingGt: "40" },
  { band: "8.5", listening: "37–38", readingAc: "37–38", readingGt: "39" },
  { band: "8.0", listening: "35–36", readingAc: "35–36", readingGt: "37–38" },
  { band: "7.5", listening: "32–34", readingAc: "33–34", readingGt: "36" },
  { band: "7.0", listening: "30–31", readingAc: "30–32", readingGt: "34–35" },
  { band: "6.5", listening: "26–29", readingAc: "27–29", readingGt: "32–33" },
  { band: "6.0", listening: "23–25", readingAc: "23–26", readingGt: "30–31" },
  { band: "5.5", listening: "18–22", readingAc: "19–22", readingGt: "27–29" },
  { band: "5.0", listening: "16–17", readingAc: "15–18", readingGt: "23–26" },
];

export function IeltsExamStructureCard() {
  const skills = [
    {
      title: "Listening",
      icon: Headphones,
      time: "30 min (+10 min transfer)",
      structure: "4 parts · 40 questions",
      types: "Form/note completion, MCQ, map labelling, matching, sentence completion",
      scoring: "1 mark per question · raw/40 → Band 1–9",
    },
    {
      title: "Reading",
      icon: BookOpen,
      time: "60 min (no extra transfer)",
      structure: "3 passages · 40 questions",
      types: "True/False/Not Given, Yes/No/Not Given, Matching Headings, Summary Completion",
      scoring: "1 mark per question · raw/40 → Band 1–9",
    },
    {
      title: "Writing",
      icon: PenTool,
      time: "60 min (20m + 40m)",
      structure: "Task 1 (150w+) · Task 2 (250w+)",
      types: "Academic chart/table/process or GT letter + formal discursive essay (Task 2 = 2× weight)",
      scoring: "TA/TR · CC · LR · GRA (equal 25% each)",
    },
    {
      title: "Speaking",
      icon: Mic,
      time: "11–14 min",
      structure: "Part 1 · Part 2 Cue Card · Part 3",
      types: "Personal interview, 1-min prep + 2-min monologue, abstract two-way discussion",
      scoring: "FC · LR · GRA · PR (equal 25% each)",
    },
  ];

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9b7024] dark:text-[#e1b866]">
            Official Exam Blueprint Reference
          </div>
          <h2 className="font-display text-xl font-bold text-foreground mt-0.5">
            IELTS 4-Skill Structure &amp; Band Conversion
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            All study drills, mock tests, and AI examiner checks follow the exact official 4-skill format and rounding rule (.25 → .5, .75 → next whole band).
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground tabular-nums">
          <Clock className="h-3.5 w-3.5" />
          Total exam time: ~2h 45m
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        {skills.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.title} className="rounded-2xl border border-border/80 bg-muted/25 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <Icon className="h-4 w-4 text-primary" />
                  {s.title}
                </span>
              </div>
              <div className="text-xs font-semibold text-foreground/90 tabular-nums">{s.structure}</div>
              <div className="text-[11px] text-muted-foreground tabular-nums">{s.time}</div>
              <p className="text-[11px] text-muted-foreground leading-relaxed pt-1 border-t border-border/60">
                {s.types}
              </p>
              <div className="text-[11px] font-medium text-[#9b7024] dark:text-[#e1b866]">
                {s.scoring}
              </div>
            </div>
          );
        })}
      </div>

      <details className="rounded-2xl border border-border/80 bg-background/60">
        <summary className="cursor-pointer select-none px-4 py-3 text-xs font-semibold text-foreground flex items-center justify-between">
          <span>View Official Listening &amp; Reading Raw-to-Band Conversion Table (Approximate Guide)</span>
          <span className="text-muted-foreground font-normal">Expand</span>
        </summary>
        <div className="overflow-x-auto border-t border-border/70 px-4 py-3">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="text-muted-foreground border-b border-border/60">
              <tr>
                <th className="py-1.5 pr-4 font-semibold">Band</th>
                <th className="py-1.5 pr-4 font-semibold">Listening (/40)</th>
                <th className="py-1.5 pr-4 font-semibold">Academic Reading (/40)</th>
                <th className="py-1.5 font-semibold">General Reading (/40)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {BAND_CONVERSION_ROWS.map((r) => (
                <tr key={r.band}>
                  <td className="py-1.5 pr-4 font-bold text-foreground">{r.band}</td>
                  <td className="py-1.5 pr-4 text-muted-foreground">{r.listening}</td>
                  <td className="py-1.5 pr-4 text-muted-foreground">{r.readingAc}</td>
                  <td className="py-1.5 text-muted-foreground">{r.readingGt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

/**
 * Clean Academic Task 1 Visual Reference Table & Bar Chart for realistic exam practice.
 */
export function IeltsTask1Visual({
  title,
  unit,
  categories,
  series,
}: {
  title: string;
  unit: string;
  categories: string[];
  series: Array<{ label: string; color: string; values: number[] }>;
}) {
  const maxVal = Math.max(10, ...series.flatMap((s) => s.values));
  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="text-xs font-bold text-foreground">{title}</div>
        <div className="text-[11px] text-muted-foreground">Unit: {unit}</div>
      </div>

      {/* Simple accessible SVG grouped bar chart */}
      <div className="w-full overflow-x-auto">
        <svg viewBox="0 0 420 150" className="w-full max-w-md h-auto" role="img" aria-label={title}>
          <line x1="36" y1="12" x2="36" y2="120" stroke="currentColor" strokeOpacity="0.2" />
          <line x1="36" y1="120" x2="408" y2="120" stroke="currentColor" strokeOpacity="0.25" />
          {[0, 0.5, 1].map((t) => {
            const y = 120 - t * 100;
            const label = Math.round(maxVal * t);
            return (
              <g key={t}>
                <line x1="36" y1={y} x2="408" y2={y} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 3" />
                <text x="30" y={y + 3} fontSize="9" textAnchor="end" fill="currentColor" opacity="0.6">
                  {label}
                </text>
              </g>
            );
          })}
          {categories.map((cat, ci) => {
            const groupWidth = 360 / categories.length;
            const barWidth = Math.min(26, (groupWidth - 16) / series.length);
            const gx = 46 + ci * groupWidth + (groupWidth - barWidth * series.length) / 2;
            return (
              <g key={cat}>
                {series.map((s, si) => {
                  const val = s.values[ci] ?? 0;
                  const h = (val / maxVal) * 100;
                  return (
                    <rect
                      key={s.label}
                      x={gx + si * barWidth}
                      y={120 - h}
                      width={barWidth - 2}
                      height={Math.max(1, h)}
                      rx="2"
                      fill={s.color}
                    />
                  );
                })}
                <text
                  x={46 + ci * groupWidth + groupWidth / 2}
                  y="136"
                  fontSize="9"
                  textAnchor="middle"
                  fill="currentColor"
                  opacity="0.75"
                >
                  {cat}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap gap-3 text-[11px]">
        {series.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
            {s.label}
          </span>
        ))}
      </div>

      <div className="overflow-x-auto border-t border-border/60 pt-2">
        <table className="w-full text-left text-[11px] tabular-nums">
          <thead>
            <tr className="text-muted-foreground">
              <th className="py-1 pr-3 font-semibold">Category</th>
              {categories.map((c) => (
                <th key={c} className="py-1 pr-3 font-semibold">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {series.map((s) => (
              <tr key={s.label}>
                <td className="py-1 pr-3 font-medium text-foreground">{s.label}</td>
                {s.values.map((v, i) => (
                  <td key={i} className="py-1 pr-3 text-muted-foreground">{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
