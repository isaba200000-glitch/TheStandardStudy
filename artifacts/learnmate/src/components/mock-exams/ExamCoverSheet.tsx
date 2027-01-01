import { useState } from "react";
import { ArrowRight, BookOpen, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ActiveMockAttempt } from "@/lib/mock-exams-api";

interface ExamCoverSheetProps {
  attempt: ActiveMockAttempt;
  studentName?: string;
  onStartBooklet: () => void;
}

function formatDurationWords(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} minutes`;
  if (m === 0) return h === 1 ? "1 hour" : `${h} hours`;
  return `${h} hour${h > 1 ? "s" : ""} ${m} minute${m > 1 ? "s" : ""}`;
}

/**
 * Authentic examination booklet cover sheet (Page 1), faithfully modeled on
 * formal board booklets (Candidate details, Centre/Candidate Number boxes,
 * Time, Paper reference box, Subject + PAPER 1/2 + Tier, Equipment required,
 * Total Marks box, and official-style Instructions).
 */
export function ExamCoverSheet({
  attempt,
  studentName = "",
  onStartBooklet,
}: ExamCoverSheetProps) {
  const parts = studentName.trim().split(/\s+/);
  const [surname, setSurname] = useState(parts.length > 1 ? parts[parts.length - 1] : "");
  const [otherNames, setOtherNames] = useState(parts.length > 1 ? parts.slice(0, -1).join(" ") : parts[0] || "");
  const [centreNo, setCentreNo] = useState(["", "", "", "", ""]);
  const [candidateNo, setCandidateNo] = useState(["", "", "", ""]);

  const paperRef = attempt.paperReference || attempt.paperCode || attempt.syllabusCode;
  const paperLabel = attempt.paperNumberLabel || "PAPER 1";
  const tierLabel = attempt.tierLabel || attempt.qualification;
  const equipment = attempt.equipmentRequired?.length
    ? attempt.equipmentRequired.join(", ")
    : "Calculator, ruler";
  const durationLabel = attempt.durationDisplay || formatDurationWords(attempt.durationMinutes);
  const totalPages = attempt.estimatedPages ?? Math.max(16, attempt.questions.length * 3 + 2);

  const handleBoxChange = (
    arr: string[],
    setter: (next: string[]) => void,
    idx: number,
    val: string,
  ) => {
    const clean = val.replace(/[^0-9A-Za-z]/g, "").slice(-1).toUpperCase();
    const next = [...arr];
    next[idx] = clean;
    setter(next);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Printed Exam Booklet Cover Frame */}
      <div className="rounded-md border-[3px] border-neutral-800 dark:border-neutral-300 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 shadow-lg p-5 sm:p-8 space-y-5 print:shadow-none print:border-2">
        <div className="text-center text-xs font-semibold tracking-wide">
          Please check the examination details below before entering your candidate information
        </div>

        {/* Candidate Name Boxes */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-7 rounded-xl border-2 border-neutral-600 dark:border-neutral-400 px-3.5 py-2">
            <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Candidate surname
            </label>
            <input
              type="text"
              value={surname}
              onChange={(e) => setSurname(e.target.value)}
              placeholder="Enter surname"
              className="mt-0.5 w-full bg-transparent text-sm font-semibold focus:outline-none"
            />
          </div>
          <div className="sm:col-span-5 rounded-xl border-2 border-neutral-600 dark:border-neutral-400 px-3.5 py-2">
            <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              Other names
            </label>
            <input
              type="text"
              value={otherNames}
              onChange={(e) => setOtherNames(e.target.value)}
              placeholder="Enter other names"
              className="mt-0.5 w-full bg-transparent text-sm font-semibold focus:outline-none"
            />
          </div>
        </div>

        {/* Board + Centre / Candidate Number Row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-5 space-y-0.5">
            <div className="text-base font-extrabold leading-tight tracking-tight">
              {attempt.board}
            </div>
            <div className="text-sm font-bold text-neutral-700 dark:text-neutral-300 leading-tight">
              {attempt.qualification}
            </div>
            <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 tabular-nums pt-0.5">
              Series: {attempt.syllabusYear} · {totalPages} pages
            </div>
          </div>

          <div className="sm:col-span-4 space-y-1">
            <div className="text-[11px] font-semibold">Centre Number</div>
            <div className="flex">
              {centreNo.map((ch, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  aria-label={`Centre number digit ${idx + 1}`}
                  value={ch}
                  onChange={(e) => handleBoxChange(centreNo, setCentreNo, idx, e.target.value)}
                  className="h-9 w-8 sm:w-9 border-2 border-neutral-600 dark:border-neutral-400 -ml-[2px] first:ml-0 first:rounded-l-md last:rounded-r-md bg-transparent text-center text-sm font-bold focus:z-10 focus:outline-none focus:border-[#142642] dark:focus:border-[#c2923e]"
                />
              ))}
            </div>
          </div>

          <div className="sm:col-span-3 space-y-1">
            <div className="text-[11px] font-semibold">Candidate Number</div>
            <div className="flex">
              {candidateNo.map((ch, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  aria-label={`Candidate number digit ${idx + 1}`}
                  value={ch}
                  onChange={(e) => handleBoxChange(candidateNo, setCandidateNo, idx, e.target.value)}
                  className="h-9 w-8 sm:w-9 border-2 border-neutral-600 dark:border-neutral-400 -ml-[2px] first:ml-0 first:rounded-l-md last:rounded-r-md bg-transparent text-center text-sm font-bold focus:z-10 focus:outline-none focus:border-[#142642] dark:focus:border-[#c2923e]"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Time + Paper Reference Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch pt-1">
          <div className="sm:col-span-6 flex items-center gap-2 text-sm px-1">
            <span className="font-bold">Time</span>
            <span className="font-medium">{durationLabel}</span>
          </div>
          <div className="sm:col-span-6 flex items-stretch overflow-hidden rounded-t-md border-2 border-neutral-700 dark:border-neutral-300">
            <div className="bg-white dark:bg-neutral-950 px-3 py-1.5 text-xs font-bold leading-tight flex flex-col justify-center">
              <span>Paper</span>
              <span>reference</span>
            </div>
            <div className="flex-1 bg-neutral-700 dark:bg-neutral-200 text-white dark:text-neutral-950 px-4 py-2 flex items-center justify-center font-mono text-2xl sm:text-3xl font-extrabold tracking-wider">
              {paperRef}
            </div>
          </div>
        </div>

        {/* Main Subject + Paper + Tier Box */}
        <div className="rounded-md border-[2.5px] border-neutral-700 dark:border-neutral-300 p-5 sm:p-6 min-h-[150px] flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-none">
              {attempt.subject}
            </h1>
            <div className="text-xl sm:text-2xl font-extrabold uppercase tracking-wide pt-1">
              {paperLabel}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-2 pt-2">
            <div className="text-xs text-neutral-600 dark:text-neutral-400">
              {attempt.questions.length} structured questions · Booklet Pages 1–{totalPages}
              {attempt.paperNumber ? ` · Curated Set #${attempt.paperNumber}` : ""}
            </div>
            <div className="text-base sm:text-lg font-bold">
              {tierLabel}
            </div>
          </div>
        </div>

        {/* Equipment + Total Marks Row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-9 rounded-xl border-2 border-neutral-600 dark:border-neutral-400 px-4 py-3">
            <div className="text-xs font-extrabold">You must have:</div>
            <div className="text-sm font-medium mt-0.5">{equipment}</div>
          </div>
          <div className="sm:col-span-3 rounded-xl border-2 border-neutral-600 dark:border-neutral-400 px-4 py-2.5 flex flex-col items-center justify-center">
            <div className="text-[11px] font-semibold">Total Marks</div>
            <div className="text-2xl font-extrabold tabular-nums">{attempt.totalMarks}</div>
          </div>
        </div>

        {/* Instructions Section */}
        <div className="pt-2 space-y-2 border-t border-neutral-300 dark:border-neutral-700">
          <h2 className="text-sm font-extrabold">Instructions</h2>
          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm leading-relaxed text-neutral-800 dark:text-neutral-200">
            {attempt.instructions.map((line, idx) => (
              <li key={idx}>{line}</li>
            ))}
          </ul>
          {attempt.paperFocus && (
            <p className="text-xs text-neutral-600 dark:text-neutral-400 pt-1">
              <span className="font-bold text-neutral-800 dark:text-neutral-200">Paper Focus:</span>{" "}
              {attempt.paperFocus}
            </p>
          )}
        </div>

        {/* Footer Honesty & Booklet Code */}
        <div className="pt-3 border-t border-dashed border-neutral-400 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
          <span className="font-mono font-semibold">
            *{paperRef.replace(/[^A-Z0-9]/gi, "").toUpperCase()}01{totalPages}* · Page 1 of {totalPages}
          </span>
          <span>
            The Standard Study Practice Booklet · Non-AI ({attempt.paperOrigin === "handcrafted" ? "Handcrafted" : "Syllabus-Structured"}) · Not an official board paper
          </span>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button
          type="button"
          variant="outline"
          onClick={() => window.print()}
          className="rounded-lg"
        >
          <Printer className="mr-1.5 h-4 w-4" />
          Print Cover / Paper
        </Button>

        <Button
          type="button"
          onClick={onStartBooklet}
          className="rounded-lg bg-[#142642] text-white hover:bg-[#1e3760] font-semibold px-6 h-11"
        >
          <BookOpen className="mr-2 h-4 w-4" />
          Turn to Page 2 — Begin Exam ({attempt.totalMarks} marks)
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
