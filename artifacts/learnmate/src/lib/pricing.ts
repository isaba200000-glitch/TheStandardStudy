export interface PricingPlanDef {
  id: "free" | "standard_yearly" | "premium_yearly";
  name: string;
  tagline: string;
  monthlyBdt: number;
  monthsPerYear: number;
  yearlyTotalBdt: number;
  badge?: string;
  recommended?: boolean;
  ctaLabel: string;
  features: string[];
  limitations?: string[];
  whatsappMessage: string;
}

export const COURSE_WHATSAPP_NUMBER = "8801711388418";
export const COURSE_WHATSAPP_DISPLAY = "01711388418";

export function calculateYearlyTotalBdt(monthlyBdt: number, months = 12): number {
  if (!Number.isFinite(monthlyBdt) || monthlyBdt < 0) return 0;
  return Math.round(monthlyBdt) * Math.max(1, Math.round(months));
}

export function buildCourseWhatsAppLink(message: string): string {
  return `https://wa.me/${COURSE_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function formatBdt(amount: number): string {
  return `৳${Math.round(amount).toLocaleString("en-US")}`;
}

export const ANNUAL_PLANS: PricingPlanDef[] = [
  {
    id: "free",
    name: "Starter Free",
    tagline: "Try the platform before upgrading",
    monthlyBdt: 0,
    monthsPerYear: 12,
    yearlyTotalBdt: calculateYearlyTotalBdt(0, 12),
    ctaLabel: "Start Free",
    features: [
      "Official Cambridge, Edexcel & NCTB past-paper links",
      "1-day free trial of Phase 1 in exam roadmaps",
      "IELTS Full Mock Test #1 free",
      "Active-recall flashcards, notes & study planner",
    ],
    limitations: [
      "Limited daily AI tutor questions",
      "Phases 2–4 & Day 2+ roadmaps locked",
      "Mocks #2–#3 locked",
    ],
    whatsappMessage: "Hello TheStandardStudy, I would like help getting started with my free account.",
  },
  {
    id: "standard_yearly",
    name: "Full-Year Standard Plan",
    tagline: "Essential premium study tools for a full year",
    monthlyBdt: 700,
    monthsPerYear: 12,
    yearlyTotalBdt: calculateYearlyTotalBdt(700, 12), // ৳8,400 / year
    badge: "Limited Premium",
    ctaLabel: "Buy Standard Plan",
    features: [
      "12 months access — billed as ৳700 × 12 = ৳8,400/year",
      "Phase 1 & Phase 2 guided roadmaps unlocked",
      "IELTS Full Mock Tests #1 & #2",
      "Higher daily AI Tutor & Question Solver quota",
      "Presentation Maker with guided slide edits",
      "Saved cloud progress across phone & laptop",
    ],
    limitations: [
      "Unlimited AI voice coaching reserved for Full Premium",
      "IELTS Mock #3 & Phases 3–4 full coaching in Premium",
    ],
    whatsappMessage:
      "Hello TheStandardStudy, I want to buy the Full-Year Standard Plan (৳700/month × 12 = ৳8,400/year). Please share enrollment & payment details.",
  },
  {
    id: "premium_yearly",
    name: "Full-Year Premium Plan",
    tagline: "Complete exam mastery & unlimited AI for 12 months",
    monthlyBdt: 1200,
    monthsPerYear: 12,
    yearlyTotalBdt: calculateYearlyTotalBdt(1200, 12), // ৳14,400 / year
    badge: "Best Value · Full Access",
    recommended: true,
    ctaLabel: "Buy Full Premium Plan",
    features: [
      "12 months full access — ৳1,200 × 12 = ৳14,400/year",
      "All 4 phases of every exam roadmap (IELTS, SAT, SSC, HSC)",
      "All IELTS Full Mock Tests (#1, #2, #3+)",
      "Unlimited friendly AI Tutor & step-by-step solver",
      "Full IELTS AI Speaking Coach with audio & feedback",
      "AI-powered Slide Customization & Study Decks",
      "Priority WhatsApp support (01711388418)",
    ],
    whatsappMessage:
      "Hello TheStandardStudy, I want to buy the Full-Year Premium Plan (৳1,200/month × 12 = ৳14,400/year). Please share enrollment & payment details.",
  },
];
