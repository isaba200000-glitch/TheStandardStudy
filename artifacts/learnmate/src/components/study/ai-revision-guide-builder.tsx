import { useRef, useState } from "react";
import { Link } from "wouter";
import {
  Camera,
  ImagePlus,
  Loader2,
  MessageSquare,
  Save,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { getAuthToken } from "@workspace/api-client-react";
import { apiUrl } from "@/lib/api-url";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/lib/i18n";
import { GUIDE_CATEGORIES, type GuideCategory } from "@/lib/revision-guides-bank";

export interface CustomRevisionGuide {
  id: string;
  category: GuideCategory;
  subject: string;
  topic: string;
  title: string;
  content: string;
  createdAt: string;
  hasPhoto?: boolean;
}

const STORAGE_KEY = "tss_custom_guides_v1";

export function loadCustomGuides(): CustomRevisionGuide[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomGuides(items: CustomRevisionGuide[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 40)));
  } catch {
    // ignore storage quota errors
  }
}

export function AIRevisionGuideBuilder({
  onGuideSaved,
}: {
  onGuideSaved?: (guide: CustomRevisionGuide) => void;
}) {
  const { toast } = useToast();
  const { lang } = useLang();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [category, setCategory] = useState<GuideCategory>("IGCSE");
  const [subject, setSubject] = useState("Physics");
  const [topic, setTopic] = useState("");
  const [syllabusNotes, setSyllabusNotes] = useState("");
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState("");
  const [savedGuides, setSavedGuides] = useState<CustomRevisionGuide[]>(loadCustomGuides);

  const handlePhotoChange = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Please choose an image file (JPG/PNG/WebP).", variant: "destructive" });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast({ title: "Image is larger than 4 MB. Please select a smaller photo.", variant: "destructive" });
      return;
    }
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!topic.trim() && !syllabusNotes.trim() && !photoPreview) {
      toast({
        title: "Add a topic, syllabus notes, or photo first.",
        variant: "destructive",
      });
      return;
    }
    setGenerating(true);
    try {
      const token = await getAuthToken().catch(() => null);
      const headers: HeadersInit = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };
      const languageInstruction =
        lang === "bn"
          ? "Include clear Bangla explanations alongside key English scientific/exam terms."
          : "Write in warm, clear, human-teacher English without robotic formatting or HTML tags.";

      const prompt = [
        `Act as a real, experienced ${category} ${subject} teacher.`,
        `Create a structured, human-touch revision guide for topic: "${topic.trim() || "Attached syllabus photo"}".`,
        syllabusNotes.trim() ? `Student syllabus context: ${syllabusNotes.trim()}` : "",
        languageInstruction,
        "Format cleanly using these sections:",
        "1. The Big Idea (plain-English analogy)",
        "2. Core Rules & Formulas",
        "3. One Worked Example (step-by-step)",
        "4. Common Examiner Trap",
        "5. One Self-Check Question (put the answer clearly at the very bottom labeled Answer:)",
      ]
        .filter(Boolean)
        .join("\n");

      const res = await fetch(apiUrl("/gemini/tutor"), {
        method: "POST",
        headers,
        credentials: "same-origin",
        body: JSON.stringify({
          message: prompt,
          mode: "revision-guide",
          board: category,
          subject,
          ...(photoPreview ? { imageDataUrl: photoPreview } : {}),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Could not generate revision guide right now.");
      }

      const data = await res.json();
      const text = String(data.reply || data.answer || data.text || "").trim();
      if (!text) throw new Error("Received an empty guide. Please try again.");
      setGeneratedText(text);
      toast({ title: "Revision guide created!" });
    } catch (e) {
      toast({
        title: "AI guide generation failed",
        description: e instanceof Error ? e.message : "Please sign in and try again.",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveGuide = () => {
    if (!generatedText.trim()) return;
    const guide: CustomRevisionGuide = {
      id: `custom-${Date.now()}`,
      category,
      subject: subject.trim() || "General",
      topic: topic.trim() || "Custom Syllabus Topic",
      title: `${category} ${subject}: ${topic.trim() || "Syllabus Revision Guide"}`,
      content: generatedText.trim(),
      createdAt: new Date().toLocaleDateString(),
      hasPhoto: Boolean(photoPreview),
    };
    const next = [guide, ...savedGuides];
    setSavedGuides(next);
    saveCustomGuides(next);
    onGuideSaved?.(guide);
    toast({
      title: "Saved to My Revision Guides",
      description: "You can reopen this guide anytime inside Study Resources.",
    });
  };

  const handleDelete = (id: string) => {
    const next = savedGuides.filter((g) => g.id !== id);
    setSavedGuides(next);
    saveCustomGuides(next);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-foreground font-display flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              {lang === "bn" ? "এআই ও ছবি দিয়ে নিজের রিভিশন গাইড তৈরি করুন" : "AI Revision Guide Builder (Photo + Syllabus)"}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {lang === "bn"
                ? "বই বা সিলেবাসের ছবি আপলোড করুন, বিষয় লিখুন এবং এআই শিক্ষকের সাথে নিজের নোট তৈরি করুন।"
                : "Snap or upload a photo of your syllabus/textbook page, describe what you're studying, and generate a warm, teacher-style revision guide."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button asChild variant="outline" size="sm" className="rounded-xl gap-1.5 text-xs">
              <Link href="/courses">
                <Users className="h-3.5 w-3.5" />
                {lang === "bn" ? "কোর্স শিক্ষক" : "Talk to Course Teacher"}
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="rounded-xl gap-1.5 text-xs">
              <Link href="/assistant">
                <MessageSquare className="h-3.5 w-3.5" />
                {lang === "bn" ? "এআই শিক্ষক চ্যাট" : "Chat with AI Teacher"}
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Exam Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GuideCategory)}
              className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
            >
              {GUIDE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Subject</label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Physics, Chemistry, English"
              className="mt-1 rounded-xl"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground">Topic / Chapter</label>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Space Physics, Redox, Task 2"
              className="mt-1 rounded-xl"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground">
            Syllabus details or questions you want explained
          </label>
          <Textarea
            value={syllabusNotes}
            onChange={(e) => setSyllabusNotes(e.target.value)}
            placeholder="Paste syllabus objectives or ask your AI teacher to focus on specific tricky subtopics..."
            className="mt-1 rounded-xl min-h-[92px]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handlePhotoChange(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => fileRef.current?.click()}
            className="rounded-xl gap-2"
          >
            <Camera className="h-4 w-4 text-primary" />
            {photoName ? `Change photo (${photoName})` : "Snap / Upload Syllabus Photo"}
          </Button>
          {photoPreview && (
            <button
              type="button"
              onClick={() => {
                setPhotoPreview(null);
                setPhotoName(null);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-destructive hover:underline"
            >
              <X className="h-3.5 w-3.5" /> Remove photo
            </button>
          )}
          <Button
            type="button"
            onClick={() => void handleGenerate()}
            disabled={generating}
            className="rounded-xl gap-2 ml-auto"
          >
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            {generating ? "Writing your guide..." : "Build Revision Guide"}
          </Button>
        </div>

        {photoPreview && (
          <div className="overflow-hidden rounded-xl border border-border bg-muted/30 p-2 max-w-xs">
            <img src={photoPreview} alt="Uploaded syllabus preview" className="max-h-40 w-auto rounded-lg object-contain" />
          </div>
        )}

        {generatedText && (
          <div className="rounded-2xl border border-primary/25 bg-primary/5 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="text-sm font-bold text-foreground font-display">
                Generated Guide Draft — {category} {subject}
              </div>
              <Button size="sm" onClick={handleSaveGuide} className="rounded-xl gap-1.5">
                <Save className="h-3.5 w-3.5" /> Save to My Guides
              </Button>
            </div>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/95">
              {generatedText}
            </div>
          </div>
        )}
      </div>

      {/* Saved Custom Guides */}
      {savedGuides.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-base font-bold text-foreground font-display">
            My Saved Custom Guides ({savedGuides.length})
          </h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savedGuides.map((g) => (
              <div key={g.id} className="rounded-2xl border border-border bg-card p-5 space-y-2.5 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-primary">
                      {g.category} · {g.subject} · {g.createdAt}
                    </div>
                    <h4 className="text-sm font-bold text-foreground mt-0.5">{g.title}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(g.id)}
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Delete guide"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground line-clamp-[10]">
                  {g.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
