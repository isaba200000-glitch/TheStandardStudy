import { Brain, ArrowLeft, MessageCircle, Mail, HelpCircle, ChevronDown } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "Do I need to sign in to use TheStandardStudy?",
    a: "Yes. Sign in with Google or your email and password to enter your dashboard, save your study progress, access your roadmaps, and keep your streak synced across phone and computer.",
  },
  {
    q: "How do I install TheStandardStudy on my iPhone or Android phone?",
    a: "On Android (Chrome), tap the Install App button or the ⋮ menu → Install app / Add to Home screen. On iPhone or iPad (Safari), tap the Share icon (square with arrow up) → Add to Home Screen → Add. TheStandardStudy then opens full-screen like a real app.",
  },
  {
    q: "What if the AI Tutor shows an error or takes too long?",
    a: "Check your internet connection and tap Retry. If you use Photo Explainer, make sure the photo is bright, focused, and clearly shows text or math. If the issue keeps happening, send a quick screenshot to our WhatsApp (01711388418) so we can check right away.",
  },
  {
    q: "Are the IGCSE, A-Level, SSC, and HSC past papers genuine?",
    a: "Yes. We link directly to official Cambridge International, Pearson Edexcel, AQA, OCR, and NCTB portals so you always download genuine question papers, mark schemes, and official textbooks — never invented or altered PDFs.",
  },
  {
    q: "How do I buy a Full-Year Plan or live IELTS / SAT course?",
    a: "Our Starter Free plan is free forever (with a 1-day trial of Topic 1 in exam roadmaps and IELTS Mock #1 free). Full-Year Standard is ৳700/month (৳8,400/year) and Full-Year Premium is ৳1,200/month (৳14,400/year). Message 01711388418 on WhatsApp to enrol or talk directly to a teacher.",
  },
  {
    q: "How do I upgrade to Premium?",
    a: "Go to the Premium page inside the app after signing in, choose your plan, or message us directly on WhatsApp (01711388418) for instant manual activation after payment.",
  },
  {
    q: "My payment went through but I'm still on the free plan. What should I do?",
    a: "Please wait a few minutes and refresh the app. If your Premium isn't active after 10 minutes, send your payment receipt to WhatsApp 01711388418 and our team will activate it right away.",
  },
  {
    q: "How does Focus Mode handle screen lock and breaks?",
    a: "Screen lock is intentionally excluded from distraction counting. Only switching away to another tab or app counts toward the 3-strike limit during a focus block.",
  },
  {
    q: "The AI gave a confusing or incorrect answer. What should I do?",
    a: "Switch the AI mode to 'Simple' or 'Step-by-Step' for a clearer breakdown, and always double-check final exam facts against your textbook or official mark scheme. You can report any bad answer on WhatsApp (01711388418).",
  },
  {
    q: "Can I use TheStandardStudy offline?",
    a: "Installed app screens and recently viewed materials load smoothly even on slow connections. AI Tutor, Photo Explainer, Speaking Coach, and live sync require an internet connection.",
  },
  {
    q: "How do I cancel my subscription or delete my account?",
    a: "To cancel a subscription or permanently delete your account and saved study data, message us on WhatsApp (01711388418) or email support and we will process your request promptly.",
  },
  {
    q: "I have a feature suggestion. Where can I share it?",
    a: "We love hearing from students! Send your ideas via WhatsApp (01711388418) or email — our team personally reads every suggestion.",
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="border border-border rounded-lg overflow-hidden cursor-pointer"
      onClick={() => setOpen(!open)}
    >
      <div className="flex items-center justify-between gap-3 p-4">
        <p className="font-medium text-sm">{q}</p>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </div>
      {open && (
        <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border pt-3">
          {a}
        </div>
      )}
    </div>
  );
}

export default function SupportPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 py-4 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <span className="font-bold">TheStandardStudy</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-4xl px-4 sm:px-6 py-12">
        <h1 className="text-3xl font-bold mb-2">Support</h1>
        <p className="text-muted-foreground mb-10">
          We're here to help. Reach out directly or find answers below.
        </p>

        {/* Contact cards */}
        <div className="grid sm:grid-cols-2 gap-4 mb-12">
          <a href="https://wa.me/8801711388418" target="_blank" rel="noopener noreferrer">
            <Card className="h-full hover:border-green-500/50 transition-colors cursor-pointer">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageCircle className="h-5 w-5 text-green-500" />
                  WhatsApp (Fastest)
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p>+880 1711 388 418</p>
                <p className="mt-1">Usually replies within a few hours.</p>
              </CardContent>
            </Card>
          </a>
          <a href="mailto:isaba200000@gmail.com">
            <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Mail className="h-5 w-5 text-primary" />
                  Email
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p>isaba200000@gmail.com</p>
                <p className="mt-1">For billing, account, or detailed issues.</p>
              </CardContent>
            </Card>
          </a>
        </div>

        {/* FAQ */}
        <div className="flex items-center gap-2 mb-6">
          <HelpCircle className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {faqs.map((item) => (
            <FaqItem key={item.q} q={item.q} a={item.a} />
          ))}
        </div>

        {/* Still stuck */}
        <div className="mt-12 p-6 rounded-xl border border-border bg-muted/30 text-center">
          <p className="font-semibold mb-1">Still can't find what you need?</p>
          <p className="text-sm text-muted-foreground mb-4">
            Message our support team directly on WhatsApp (01711388418) for quick assistance.
          </p>
          <a href="https://wa.me/8801711388418" target="_blank" rel="noopener noreferrer">
            <Button className="gap-2">
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
            </Button>
          </a>
        </div>
      </main>

      <footer className="border-t border-border py-6 mt-12">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} TheStandardStudy · All rights reserved. ·{" "}
          <Link href="/privacy-policy" className="underline hover:text-foreground">Privacy Policy</Link>
        </div>
      </footer>
    </div>
  );
}
