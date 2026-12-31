import { useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import {
  ShieldCheck,
  Lock,
  LayoutDashboard,
  GraduationCap,
  FileText,
  Users,
  Sparkles,
  History,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Upload,
  LogOut,
  ExternalLink,
  Crown,
  Database,
} from "lucide-react";
import { SqlDatabaseBrowser } from "@/components/admin/sql-database-browser";
import { AdminMockExamsTab } from "@/components/admin/admin-mock-exams-tab";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAppAuth } from "@/lib/auth-context";
import {
  useLearnovaStore,
  updateLearnovaStore,
  appendAuditLog,
  formatFee,
  buildWhatsAppUrl,
  isOwnerAccount,
  OWNER_EMAIL,
  OWNER_WHATSAPP,
  type TeacherCourseListing,
  type ListingStatus,
  type PastPaperRecord,
  type LicenseStatus,
  type Qualification,
  type ExamBoard,
  type PaperResourceType,
} from "@/lib/learnova-store";
import { cn } from "@/lib/utils";

type AdminTab = "overview" | "teachers" | "papers" | "mocks" | "users" | "database" | "ai" | "audit";

const EMPTY_TEACHER: Omit<TeacherCourseListing, "id"> = {
  teacherName: "",
  qualifications: "",
  bio: "",
  courseType: "IELTS",
  title: "",
  description: "",
  level: "Target Band 7.0+",
  deliveryMode: "Live Online",
  schedule: "Confirm batch schedule",
  duration: "8 weeks",
  nextSessionDate: "Upcoming",
  nextSessionMonth: "OPEN",
  nextSessionDay: "NEW",
  enrolmentFee: 0,
  currency: "BDT",
  feeNotes: "Confirm schedule and payment method directly with the teacher.",
  whatsappNumber: "",
  callNumber: "",
  status: "Draft",
  lastVerified: new Date().toISOString().slice(0, 10),
};

interface PaperDraft {
  title: string;
  qualification: Qualification;
  board: ExamBoard;
  syllabusCode: string;
  subject: string;
  session: "Feb/Mar" | "May/Jun" | "Oct/Nov" | "Annual";
  year: number;
  paper: string;
  variant: string;
  resourceType: PaperResourceType;
  tier: "Core" | "Extended" | "Standard" | "Higher" | "Foundation";
  topicsText: string;
  pages: number;
  fileSize: string;
  pdfUrl: string;
  officialUrl: string;
  source: string;
  licenseStatus: LicenseStatus;
  allowedUse: string;
  attribution: string;
  isTeacherReviewed: boolean;
  previewHeading: string;
  previewInstructions: string;
  previewBody: string;
}

const EMPTY_PAPER: PaperDraft = {
  title: "",
  qualification: "IGCSE",
  board: "Cambridge CAIE",
  syllabusCode: "0625",
  subject: "Physics",
  session: "May/Jun",
  year: 2025,
  paper: "Paper 4",
  variant: "41",
  resourceType: "Question Paper",
  tier: "Extended",
  topicsText: "Forces, Electricity",
  pages: 16,
  fileSize: "1.5 MB",
  pdfUrl: "",
  officialUrl: "",
  source: "TheStandardStudy Authorized Archive",
  licenseStatus: "Link Only",
  allowedUse: "In-app preview and authorized student download",
  attribution: "TheStandardStudy Curriculum Team",
  isTeacherReviewed: false,
  previewHeading: "",
  previewInstructions: "Answer all questions. Show full working.",
  previewBody: "",
};

const LISTING_STATUS_OPTIONS: ListingStatus[] = ["Draft", "Published", "Paused", "Archived"];
const LICENSE_STATUS_OPTIONS: LicenseStatus[] = ["Authorized", "Pending Review", "Link Only", "Takedown"];
const QUALIFICATIONS: Qualification[] = ["IGCSE", "A-Level", "SSC", "HSC", "SAT", "IELTS"];
const EXAM_BOARDS: ExamBoard[] = ["Cambridge CAIE", "Edexcel", "NCTB", "College Board", "British Council / IDP"];
const RESOURCE_TYPES: PaperResourceType[] = [
  "Question Paper",
  "Mark Scheme",
  "Examiner Report",
  "Specimen Paper",
  "Revision Notes",
  "Worked Examples",
];

function StatusPill({ value }: { value: string }) {
  const tone =
    value === "Published" || value === "Authorized"
      ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      : value === "Pending Review" || value === "Draft"
      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
      : value === "Paused" || value === "Link Only"
      ? "bg-blue-500/15 text-blue-700 dark:text-blue-300"
      : "bg-rose-500/15 text-rose-700 dark:text-rose-300";

  return (
    <span className={cn("inline-flex items-center rounded-lg px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap", tone)}>
      {value}
    </span>
  );
}

export default function AdminPage() {
  const { toast } = useToast();
  const { user, isClerkActive } = useAppAuth();
  const store = useLearnovaStore();
  const effectiveEmail = (user.email || store.profile.email || "").trim().toLowerCase();
  const isOwner = isOwnerAccount(effectiveEmail);
  const [ownerVerifyEmail, setOwnerVerifyEmail] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [teacherFormOpen, setTeacherFormOpen] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [teacherDraft, setTeacherDraft] = useState<Omit<TeacherCourseListing, "id">>(EMPTY_TEACHER);

  const [paperFormOpen, setPaperFormOpen] = useState(false);
  const [paperDraft, setPaperDraft] = useState<PaperDraft>(EMPTY_PAPER);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stats = useMemo(() => {
    const publishedTeachers = store.teacherListings.filter((t) => t.status === "Published").length;
    const authorizedPapers = store.papers.filter((p) => p.licenseStatus === "Authorized").length;
    const takedowns = store.papers.filter((p) => p.licenseStatus === "Takedown").length;
    const pendingPapers = store.papers.filter((p) => p.licenseStatus === "Pending Review").length;
    return { publishedTeachers, authorizedPapers, takedowns, pendingPapers };
  }, [store.teacherListings, store.papers]);

  const handleUnlock = () => {
    if (isClerkActive && !isOwner) {
      toast({
        title: "Access denied",
        description: `Only ${OWNER_EMAIL} can access the Super Admin panel.`,
        variant: "destructive",
      });
      return;
    }
    if (!isClerkActive && !isOwner) {
      if (!isOwnerAccount(ownerVerifyEmail)) {
        toast({
          title: "Owner email required",
          description: "Enter the registered owner email to unlock local preview controls.",
          variant: "destructive",
        });
        return;
      }
      updateLearnovaStore((prev) => ({
        ...prev,
        profile: { ...prev.profile, email: OWNER_EMAIL, name: "TheStandardStudy Owner", plan: "Premium" },
        isAdminUnlocked: true,
      }));
      appendAuditLog("Unlocked Super Admin Control Panel", OWNER_EMAIL);
      toast({ title: "Super Admin Panel unlocked", description: "Owner account active with full Premium access." });
      return;
    }
    updateLearnovaStore((prev) => ({ ...prev, isAdminUnlocked: true }));
    appendAuditLog("Unlocked Super Admin Control Panel", OWNER_EMAIL);
    toast({ title: "Super Admin Panel unlocked", description: "Changes sync immediately across the website and app." });
  };

  const handleLock = () => {
    appendAuditLog("Locked Super Admin Control Panel", "Local Preview Session");
    updateLearnovaStore((prev) => ({ ...prev, isAdminUnlocked: false }));
  };

  // Teacher CRUD
  const openNewTeacher = () => {
    setEditingTeacherId(null);
    setTeacherDraft({ ...EMPTY_TEACHER, lastVerified: new Date().toISOString().slice(0, 10) });
    setTeacherFormOpen(true);
  };

  const openEditTeacher = (item: TeacherCourseListing) => {
    setEditingTeacherId(item.id);
    const { id: _id, ...rest } = item;
    setTeacherDraft(rest);
    setTeacherFormOpen(true);
  };

  const saveTeacher = () => {
    if (!teacherDraft.teacherName.trim() || !teacherDraft.title.trim()) {
      toast({ title: "Teacher name and course title are required.", variant: "destructive" });
      return;
    }
    if (!teacherDraft.whatsappNumber.replace(/[^\d]/g, "")) {
      toast({ title: "Please provide a valid international WhatsApp number.", variant: "destructive" });
      return;
    }

    if (editingTeacherId) {
      updateLearnovaStore((prev) => ({
        ...prev,
        teacherListings: prev.teacherListings.map((t) =>
          t.id === editingTeacherId ? { ...teacherDraft, id: editingTeacherId } : t,
        ),
      }));
      appendAuditLog("Updated teacher course listing", `${teacherDraft.title} (${teacherDraft.teacherName})`);
      toast({ title: "Listing updated" });
    } else {
      const id = `t-${teacherDraft.courseType.toLowerCase()}-${Date.now()}`;
      updateLearnovaStore((prev) => ({
        ...prev,
        teacherListings: [{ ...teacherDraft, id }, ...prev.teacherListings],
      }));
      appendAuditLog("Created teacher course listing", `${teacherDraft.title} (${teacherDraft.teacherName})`);
      toast({ title: "Teacher listing created" });
    }
    setTeacherFormOpen(false);
    setEditingTeacherId(null);
  };

  const setListingStatus = (item: TeacherCourseListing, status: ListingStatus) => {
    updateLearnovaStore((prev) => ({
      ...prev,
      teacherListings: prev.teacherListings.map((t) =>
        t.id === item.id ? { ...t, status, lastVerified: new Date().toISOString().slice(0, 10) } : t,
      ),
    }));
    appendAuditLog(`Set listing status to ${status}`, `${item.title} (${item.teacherName})`);
  };

  const deleteListing = (item: TeacherCourseListing) => {
    updateLearnovaStore((prev) => ({
      ...prev,
      teacherListings: prev.teacherListings.filter((t) => t.id !== item.id),
    }));
    appendAuditLog("Deleted teacher listing", `${item.title} (${item.teacherName})`);
    toast({ title: "Listing deleted" });
  };

  // Past Paper CRUD
  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast({ title: "Please choose a valid .pdf file.", variant: "destructive" });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      toast({
        title: "File exceeds 4 MB local browser storage limit",
        description: "Paste an authorized external PDF URL instead for larger files.",
        variant: "destructive",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const sizeLabel =
        file.size >= 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(file.size / 1024))} KB`;
      setPaperDraft((prev) => ({
        ...prev,
        pdfUrl: dataUrl,
        fileSize: sizeLabel,
        title: prev.title || file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " "),
      }));
      toast({ title: "PDF attached", description: `${file.name} (${sizeLabel}) ready to save.` });
    };
    reader.readAsDataURL(file);
  };

  const savePaper = () => {
    if (!paperDraft.title.trim() || !paperDraft.subject.trim()) {
      toast({ title: "Paper title and subject are required.", variant: "destructive" });
      return;
    }
    const record: PastPaperRecord = {
      id: `paper-${Date.now()}`,
      title: paperDraft.title.trim(),
      qualification: paperDraft.qualification,
      board: paperDraft.board,
      syllabusCode: paperDraft.syllabusCode.trim() || "GEN",
      subject: paperDraft.subject.trim(),
      session: paperDraft.session,
      year: Number(paperDraft.year) || 2025,
      paper: paperDraft.paper.trim() || "Paper 1",
      variant: paperDraft.variant.trim() || "11",
      resourceType: paperDraft.resourceType,
      tier: paperDraft.tier,
      topicMapping: paperDraft.topicsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      pages: Number(paperDraft.pages) || 12,
      fileSize: paperDraft.fileSize.trim() || "1.0 MB",
      pdfUrl: paperDraft.pdfUrl.trim() || undefined,
      officialUrl: paperDraft.officialUrl.trim() || undefined,
      source: paperDraft.source.trim() || "TheStandardStudy Archive",
      licenseStatus: paperDraft.licenseStatus,
      allowedUse: paperDraft.allowedUse.trim() || "In-app preview",
      attribution: paperDraft.attribution.trim() || "TheStandardStudy",
      isTeacherReviewed: paperDraft.isTeacherReviewed,
      uploadedAt: new Date().toISOString().slice(0, 10),
      previewContent: {
        heading: paperDraft.previewHeading.trim() || paperDraft.title.trim(),
        instructions: paperDraft.previewInstructions.trim() || "Follow all examination instructions.",
        sections: [
          {
            title: "Resource Preview",
            body:
              paperDraft.previewBody.trim() ||
              (paperDraft.pdfUrl
                ? "PDF file attached. Open the paper preview modal to read or download the full document."
                : "No preview body entered yet. Add syllabus questions or attach a PDF URL."),
          },
        ],
      },
    };
    updateLearnovaStore((prev) => ({
      ...prev,
      papers: [record, ...prev.papers],
    }));
    appendAuditLog("Added past-paper / PDF record", `${record.title} [${record.licenseStatus}]`);
    setPaperDraft(EMPTY_PAPER);
    setPaperFormOpen(false);
    toast({ title: "Past paper added to library" });
  };

  const updatePaperLicense = (paper: PastPaperRecord, licenseStatus: LicenseStatus) => {
    updateLearnovaStore((prev) => ({
      ...prev,
      papers: prev.papers.map((p) => (p.id === paper.id ? { ...p, licenseStatus } : p)),
    }));
    appendAuditLog(`Changed license status to ${licenseStatus}`, paper.title);
  };

  const togglePaperReviewed = (paper: PastPaperRecord) => {
    updateLearnovaStore((prev) => ({
      ...prev,
      papers: prev.papers.map((p) =>
        p.id === paper.id ? { ...p, isTeacherReviewed: !p.isTeacherReviewed } : p,
      ),
    }));
    appendAuditLog(
      paper.isTeacherReviewed ? "Marked paper unreviewed" : "Marked paper teacher-reviewed",
      paper.title,
    );
  };

  const deletePaper = (paper: PastPaperRecord) => {
    updateLearnovaStore((prev) => ({
      ...prev,
      papers: prev.papers.filter((p) => p.id !== paper.id),
    }));
    appendAuditLog("Deleted past-paper record", paper.title);
    toast({ title: "Paper removed" });
  };

  // Strict Owner-only Unlock Gate (students cannot access or view Super Admin controls)
  if (!isOwner && isClerkActive) {
    return (
      <div className="min-h-screen bg-[#152822] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 text-center shadow-2xl">
          <Lock className="mx-auto h-10 w-10 text-rose-400" />
          <h1 className="mt-4 text-xl font-extrabold font-display">Owner Access Only</h1>
          <p className="mt-2 text-sm text-slate-300">
            This control panel is restricted strictly to the TheStandardStudy owner account.
          </p>
          <Link href="/dashboard">
            <Button className="mt-6 w-full rounded-xl">Back to Student Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!store.isAdminUnlocked || !isOwner) {
    return (
      <div className="min-h-screen bg-[#152822] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5f47f5] to-[#7c3aed] shadow-lg">
            <Lock className="h-7 w-7 text-white" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight font-display">
            TheStandardStudy Owner Console
          </h1>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Restricted strictly to the owner account. Students cannot see or unlock Super Admin controls.
          </p>

          {!isClerkActive && !isOwner && (
            <div className="mt-5 space-y-2">
              <label className="text-xs font-semibold text-slate-300">Verify Owner Gmail</label>
              <Input
                type="email"
                value={ownerVerifyEmail}
                onChange={(e) => setOwnerVerifyEmail(e.target.value)}
                placeholder="Enter owner email address"
                className="h-11 rounded-xl border-white/15 bg-white/10 text-white placeholder:text-slate-400"
              />
            </div>
          )}

          <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-3.5 text-xs text-amber-100 leading-relaxed">
            <strong className="font-semibold">Single Owner Security:</strong> When Clerk production auth is enabled, server-side signed session tokens verify <span className="font-mono">{OWNER_EMAIL}</span> automatically.
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <Button
              onClick={handleUnlock}
              className="h-11 rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 font-semibold"
            >
              <ShieldCheck className="mr-2 h-4 w-4" />
              Unlock Owner Console
            </Button>
            <Link href="/dashboard">
              <Button variant="ghost" className="w-full h-10 rounded-xl text-slate-300 hover:bg-white/10 hover:text-white">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Student Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-[#152822] text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#5f47f5] to-[#7c3aed]">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight truncate">TheStandardStudy Super Admin</h1>
                <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  Full Control
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate">
                Owner Console · Teachers, Past Papers, Entitlements & AI Governance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/dashboard">
              <Button size="sm" variant="secondary" className="rounded-xl bg-white/10 text-white hover:bg-white/20 border-0 whitespace-nowrap">
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                Student App
              </Button>
            </Link>
            <Link href="/">
              <Button size="sm" variant="ghost" className="rounded-xl text-slate-300 hover:bg-white/10 hover:text-white whitespace-nowrap hidden sm:inline-flex">
                Public Site
              </Button>
            </Link>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleLock}
              className="rounded-xl text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 whitespace-nowrap"
            >
              <LogOut className="mr-1.5 h-3.5 w-3.5" />
              Lock
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        {/* Tabs */}
        <nav className="flex flex-wrap gap-2">
          {(
            [
              { id: "overview", label: "Overview", icon: LayoutDashboard },
              { id: "teachers", label: `Teacher Listings (${store.teacherListings.length})`, icon: GraduationCap },
              { id: "papers", label: `Past Papers & PDFs (${store.papers.length})`, icon: FileText },
              { id: "mocks", label: "Mock Exam Bank", icon: CheckCircle2 },
              { id: "users", label: "Users & Premium", icon: Users },
              { id: "database", label: "SQL Database", icon: Database },
              { id: "ai", label: "AI & System", icon: Sparkles },
              { id: "audit", label: `Audit Logs (${store.auditLogs.length})`, icon: History },
            ] as { id: AdminTab; label: string; icon: any }[]
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition whitespace-nowrap",
                activeTab === id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>

        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="text-xs font-medium text-muted-foreground">Published Teachers</div>
                <div className="mt-2 text-3xl font-extrabold tabular-nums text-foreground">{stats.publishedTeachers}</div>
                <div className="mt-1 text-xs text-muted-foreground">of {store.teacherListings.length} total listings</div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="text-xs font-medium text-muted-foreground">Authorized Past Papers</div>
                <div className="mt-2 text-3xl font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {stats.authorizedPapers}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{stats.pendingPapers} pending review</div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="text-xs font-medium text-muted-foreground">Copyright Takedowns</div>
                <div className="mt-2 text-3xl font-extrabold tabular-nums text-rose-600 dark:text-rose-400">
                  {stats.takedowns}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">Blocked from student download</div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="text-xs font-medium text-muted-foreground">Student Plan Status</div>
                <div className="mt-2 text-3xl font-extrabold text-primary">{store.profile.plan}</div>
                <div className="mt-1 text-xs text-muted-foreground">{store.auditLogs.length} audit events logged</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-3">
                <h2 className="text-base font-bold text-foreground">Quick Admin Actions</h2>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <Button onClick={() => { setActiveTab("teachers"); openNewTeacher(); }} className="rounded-xl justify-start">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Teacher Listing
                  </Button>
                  <Button variant="outline" onClick={() => { setActiveTab("papers"); setPaperFormOpen(true); }} className="rounded-xl justify-start">
                    <Upload className="mr-2 h-4 w-4" />
                    Add Past Paper / PDF
                  </Button>
                  <Link href="/courses">
                    <Button variant="outline" className="w-full rounded-xl justify-start">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Preview Course Listings
                    </Button>
                  </Link>
                  <Link href="/past-papers">
                    <Button variant="outline" className="w-full rounded-xl justify-start">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Preview Past Papers
                    </Button>
                  </Link>
                </div>
                <p className="text-xs text-muted-foreground pt-1">
                  Per the TheStandardStudy specification, teachers do not have a portal or login. Publish their verified details, fees, WhatsApp, and call numbers here.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-foreground">Recent Audit Events</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("audit")}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    View all
                  </button>
                </div>
                <div className="space-y-2.5">
                  {store.auditLogs.slice(0, 4).map((entry) => (
                    <div key={entry.id} className="rounded-xl bg-muted/50 px-3 py-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-foreground">{entry.action}</span>
                        <span className="font-mono text-[10px] text-muted-foreground shrink-0">{entry.timestamp}</span>
                      </div>
                      <div className="mt-0.5 text-muted-foreground truncate">{entry.target}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TEACHER LISTINGS CRUD */}
        {activeTab === "teachers" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-foreground font-display">SAT & IELTS Teacher Listings</h2>
                <p className="text-xs text-muted-foreground">
                  Admin-managed course providers. Published listings appear inside the student app and public website with WhatsApp & Call buttons.
                </p>
              </div>
              <Button onClick={openNewTeacher} className="rounded-xl gap-2">
                <Plus className="h-4 w-4" />
                New Teacher Listing
              </Button>
            </div>

            {teacherFormOpen && (
              <div className="rounded-2xl border border-primary/40 bg-card p-5 shadow-md space-y-4">
                <h3 className="text-base font-bold text-foreground">
                  {editingTeacherId ? "Edit Teacher Listing" : "Create Teacher Listing"}
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Teacher Name *</label>
                    <Input value={teacherDraft.teacherName} onChange={(e) => setTeacherDraft({ ...teacherDraft, teacherName: e.target.value })} placeholder="Full verified teacher name" className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Course Type</label>
                    <select
                      value={teacherDraft.courseType}
                      onChange={(e) => setTeacherDraft({ ...teacherDraft, courseType: e.target.value as "SAT" | "IELTS" })}
                      className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                    >
                      <option value="IELTS">IELTS</option>
                      <option value="SAT">SAT</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Listing Status</label>
                    <select
                      value={teacherDraft.status}
                      onChange={(e) => setTeacherDraft({ ...teacherDraft, status: e.target.value as ListingStatus })}
                      className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                    >
                      {LISTING_STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground">Course Title *</label>
                    <Input value={teacherDraft.title} onChange={(e) => setTeacherDraft({ ...teacherDraft, title: e.target.value })} placeholder="e.g. IELTS Speaking Mastery" className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Target Level</label>
                    <Input value={teacherDraft.level} onChange={(e) => setTeacherDraft({ ...teacherDraft, level: e.target.value })} className="mt-1 rounded-xl" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground">Verified Qualifications</label>
                    <Input value={teacherDraft.qualifications} onChange={(e) => setTeacherDraft({ ...teacherDraft, qualifications: e.target.value })} placeholder="CELTA · 9 yrs coaching" className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Delivery Mode</label>
                    <select
                      value={teacherDraft.deliveryMode}
                      onChange={(e) => setTeacherDraft({ ...teacherDraft, deliveryMode: e.target.value as TeacherCourseListing["deliveryMode"] })}
                      className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                    >
                      <option value="Live Online">Live Online</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="In-Person">In-Person</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Enrolment Fee</label>
                    <Input type="number" value={teacherDraft.enrolmentFee} onChange={(e) => setTeacherDraft({ ...teacherDraft, enrolmentFee: Number(e.target.value) || 0 })} className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Currency</label>
                    <Input value={teacherDraft.currency} onChange={(e) => setTeacherDraft({ ...teacherDraft, currency: e.target.value.toUpperCase() })} placeholder="BDT / USD / GBP" className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Duration</label>
                    <Input value={teacherDraft.duration} onChange={(e) => setTeacherDraft({ ...teacherDraft, duration: e.target.value })} placeholder="8 weeks" className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Schedule</label>
                    <Input value={teacherDraft.schedule} onChange={(e) => setTeacherDraft({ ...teacherDraft, schedule: e.target.value })} className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">WhatsApp Number (intl) *</label>
                    <Input value={teacherDraft.whatsappNumber} onChange={(e) => setTeacherDraft({ ...teacherDraft, whatsappNumber: e.target.value })} placeholder={OWNER_WHATSAPP} className="mt-1 rounded-xl font-mono" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Call Number (intl)</label>
                    <Input value={teacherDraft.callNumber} onChange={(e) => setTeacherDraft({ ...teacherDraft, callNumber: e.target.value })} placeholder={OWNER_WHATSAPP} className="mt-1 rounded-xl font-mono" />
                  </div>
                  <div className="sm:col-span-3">
                    <label className="text-xs font-semibold text-muted-foreground">Course Description</label>
                    <Textarea value={teacherDraft.description} onChange={(e) => setTeacherDraft({ ...teacherDraft, description: e.target.value })} rows={2} className="mt-1 rounded-xl" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground">Teacher Bio</label>
                    <Textarea value={teacherDraft.bio} onChange={(e) => setTeacherDraft({ ...teacherDraft, bio: e.target.value })} rows={2} className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Fee Notes</label>
                    <Textarea value={teacherDraft.feeNotes} onChange={(e) => setTeacherDraft({ ...teacherDraft, feeNotes: e.target.value })} rows={2} className="mt-1 rounded-xl" />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Button variant="outline" className="rounded-xl" onClick={() => setTeacherFormOpen(false)}>Cancel</Button>
                  <Button className="rounded-xl" onClick={saveTeacher}>
                    {editingTeacherId ? "Save Changes" : "Create Listing"}
                  </Button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {store.teacherListings.map((item) => (
                <div key={item.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-foreground">{item.title}</h3>
                      <Badge variant="secondary" className="rounded-lg text-[11px]">{item.courseType}</Badge>
                      <StatusPill value={item.status} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-foreground">{item.teacherName}</strong> · {formatFee(item.enrolmentFee, item.currency)} · {item.deliveryMode} · Verified {item.lastVerified}
                    </p>
                    <p className="text-xs font-mono text-muted-foreground">
                      WA: {item.whatsappNumber} · Call: {item.callNumber} ·{" "}
                      <a href={buildWhatsAppUrl(item.whatsappNumber, item.title, item.teacherName)} target="_blank" rel="noopener noreferrer" className="text-emerald-600 dark:text-emerald-400 hover:underline font-sans font-semibold">
                        Test WhatsApp
                      </a>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${item.title}`}
                      value={item.status}
                      onChange={(e) => setListingStatus(item, e.target.value as ListingStatus)}
                      className="h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-medium"
                    >
                      {LISTING_STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <Button size="sm" variant="outline" className="rounded-xl" onClick={() => openEditTeacher(item)}>
                      <Edit3 className="h-3.5 w-3.5 mr-1" />
                      Edit
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-xl text-rose-600 hover:text-rose-700" onClick={() => deleteListing(item)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PAST PAPERS & PDFs CRUD */}
        {activeTab === "papers" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-foreground font-display">Past Papers & PDF Library Management</h2>
                <p className="text-xs text-muted-foreground">
                  Upload authorized PDFs or link approved resources. Enforce copyright status (Authorized, Pending Review, Link Only, Takedown).
                </p>
              </div>
              <Button onClick={() => setPaperFormOpen((v) => !v)} className="rounded-xl gap-2">
                <Plus className="h-4 w-4" />
                Add Paper / PDF
              </Button>
            </div>

            {paperFormOpen && (
              <div className="rounded-2xl border border-primary/40 bg-card p-5 shadow-md space-y-4">
                <h3 className="text-base font-bold text-foreground">Add Past Paper or Study PDF</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground">Title *</label>
                    <Input value={paperDraft.title} onChange={(e) => setPaperDraft({ ...paperDraft, title: e.target.value })} placeholder="IGCSE Physics 0625 — Paper 4 (Extended)" className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Qualification</label>
                    <select value={paperDraft.qualification} onChange={(e) => setPaperDraft({ ...paperDraft, qualification: e.target.value as Qualification })} className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">
                      {QUALIFICATIONS.map((q) => <option key={q} value={q}>{q}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Exam Board</label>
                    <select value={paperDraft.board} onChange={(e) => setPaperDraft({ ...paperDraft, board: e.target.value as ExamBoard })} className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">
                      {EXAM_BOARDS.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Syllabus Code</label>
                    <Input value={paperDraft.syllabusCode} onChange={(e) => setPaperDraft({ ...paperDraft, syllabusCode: e.target.value })} className="mt-1 rounded-xl font-mono" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Subject *</label>
                    <Input value={paperDraft.subject} onChange={(e) => setPaperDraft({ ...paperDraft, subject: e.target.value })} className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Resource Type</label>
                    <select value={paperDraft.resourceType} onChange={(e) => setPaperDraft({ ...paperDraft, resourceType: e.target.value as PaperResourceType })} className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">
                      {RESOURCE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">License Status</label>
                    <select value={paperDraft.licenseStatus} onChange={(e) => setPaperDraft({ ...paperDraft, licenseStatus: e.target.value as LicenseStatus })} className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">
                      {LICENSE_STATUS_OPTIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Session</label>
                    <select value={paperDraft.session} onChange={(e) => setPaperDraft({ ...paperDraft, session: e.target.value as PaperDraft["session"] })} className="mt-1 flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm">
                      <option value="Feb/Mar">Feb/Mar</option>
                      <option value="May/Jun">May/Jun</option>
                      <option value="Oct/Nov">Oct/Nov</option>
                      <option value="Annual">Annual</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Year</label>
                    <Input type="number" value={paperDraft.year} onChange={(e) => setPaperDraft({ ...paperDraft, year: Number(e.target.value) || 2025 })} className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Paper / Variant</label>
                    <div className="mt-1 grid grid-cols-2 gap-2">
                      <Input value={paperDraft.paper} onChange={(e) => setPaperDraft({ ...paperDraft, paper: e.target.value })} placeholder="Paper 4" className="rounded-xl" />
                      <Input value={paperDraft.variant} onChange={(e) => setPaperDraft({ ...paperDraft, variant: e.target.value })} placeholder="41" className="rounded-xl" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Topics (comma separated)</label>
                    <Input value={paperDraft.topicsText} onChange={(e) => setPaperDraft({ ...paperDraft, topicsText: e.target.value })} className="mt-1 rounded-xl" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground">External PDF URL (optional)</label>
                    <Input value={paperDraft.pdfUrl.startsWith("data:") ? "" : paperDraft.pdfUrl} onChange={(e) => setPaperDraft({ ...paperDraft, pdfUrl: e.target.value })} placeholder="https://... (or upload a PDF file below)" className="mt-1 rounded-xl" />
                  </div>
                  <div className="sm:col-span-2 flex flex-col justify-end">
                    <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={handlePdfUpload} />
                    <Button type="button" variant="outline" className="h-10 rounded-xl gap-2" onClick={() => fileInputRef.current?.click()}>
                      <Upload className="h-4 w-4" />
                      {paperDraft.pdfUrl.startsWith("data:") ? `PDF Attached (${paperDraft.fileSize})` : "Upload Local PDF (max 4 MB)"}
                    </Button>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Source</label>
                    <Input value={paperDraft.source} onChange={(e) => setPaperDraft({ ...paperDraft, source: e.target.value })} className="mt-1 rounded-xl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground">Attribution</label>
                    <Input value={paperDraft.attribution} onChange={(e) => setPaperDraft({ ...paperDraft, attribution: e.target.value })} className="mt-1 rounded-xl" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground">Allowed Use Policy</label>
                    <Input value={paperDraft.allowedUse} onChange={(e) => setPaperDraft({ ...paperDraft, allowedUse: e.target.value })} className="mt-1 rounded-xl" />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="text-xs font-semibold text-muted-foreground">Preview Text / Sample Questions</label>
                    <Textarea value={paperDraft.previewBody} onChange={(e) => setPaperDraft({ ...paperDraft, previewBody: e.target.value })} rows={2} placeholder="Paste key questions or summary text for quick preview..." className="mt-1 rounded-xl" />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
                    <Switch checked={paperDraft.isTeacherReviewed} onCheckedChange={(v) => setPaperDraft({ ...paperDraft, isTeacherReviewed: v })} />
                    Mark as teacher-reviewed
                  </label>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" className="rounded-xl" onClick={() => setPaperFormOpen(false)}>Cancel</Button>
                    <Button className="rounded-xl" onClick={savePaper}>Save Paper</Button>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {store.papers.map((paper) => (
                <div key={paper.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-foreground">{paper.title}</h3>
                      <StatusPill value={paper.licenseStatus} />
                      {paper.pdfUrl && (
                        <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                          PDF Attached
                        </span>
                      )}
                      {paper.isTeacherReviewed && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="h-3 w-3" />
                          Reviewed
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {paper.board} · {paper.qualification} {paper.syllabusCode} · {paper.subject} · {paper.session} {paper.year} · {paper.resourceType} · {paper.fileSize}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Source: {paper.source} · {paper.attribution}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`License status for ${paper.title}`}
                      value={paper.licenseStatus}
                      onChange={(e) => updatePaperLicense(paper, e.target.value as LicenseStatus)}
                      className="h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-medium"
                    >
                      {LICENSE_STATUS_OPTIONS.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                    <Button size="sm" variant="outline" className="rounded-xl text-xs" onClick={() => togglePaperReviewed(paper)}>
                      {paper.isTeacherReviewed ? "Unverify" : "Mark Reviewed"}
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-xl text-rose-600 hover:text-rose-700" onClick={() => deletePaper(paper)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* USERS & PREMIUM */}
        {activeTab === "users" && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
            <div>
              <h2 className="text-xl font-bold text-foreground font-display">Users & Premium Entitlements</h2>
              <p className="text-xs text-muted-foreground">
                Super Admin holds full platform access by default and manages student Free/Premium entitlements separately.
              </p>
            </div>

            <div className="flex flex-col gap-4 rounded-2xl border border-border bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-foreground">{store.profile.name}</span>
                  <Badge className="rounded-lg bg-primary/15 text-primary border-0">{store.profile.plan}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {store.profile.email} · {store.profile.country} · {store.profile.qualification} ({store.profile.examBoard})
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 tabular-nums">
                  {store.profile.xp.toLocaleString()} XP · {store.profile.streak}-day streak · {store.profile.completedPaperIds.length} papers completed
                </p>
              </div>
              <Button
                onClick={() => {
                  const nextPlan = store.profile.plan === "Premium" ? "Free" : "Premium";
                  updateLearnovaStore((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, plan: nextPlan },
                  }));
                  appendAuditLog(`Changed student plan to ${nextPlan}`, store.profile.email);
                  toast({ title: `Plan updated to ${nextPlan}` });
                }}
                variant={store.profile.plan === "Premium" ? "outline" : "default"}
                className="rounded-xl gap-2 shrink-0"
              >
                <Crown className="h-4 w-4" />
                {store.profile.plan === "Premium" ? "Switch to Free" : "Grant Premium"}
              </Button>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5 text-xs text-muted-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              Connect PostgreSQL and Clerk authentication environment variables to manage multi-user production accounts, suspensions, and server-verified payment entitlements.
            </div>
          </div>
        )}

        {/* AI & SYSTEM SETTINGS */}
        {activeTab === "ai" && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
            <div>
              <h2 className="text-xl font-bold text-foreground font-display">AI & System Control Centre</h2>
              <p className="text-xs text-muted-foreground">
                Control student-facing AI tutor features, syllabus grounding rules, usage limits, and safety notices.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {(
                [
                  ["aiTutorEnabled", "AI Tutor Enabled", "Allow students to use Explain and Solve With Me modes"],
                  ["questionSolverEnabled", "Question Solver Enabled", "Allow typed and image-based question breakdowns"],
                  ["voiceModeEnabled", "Voice Learning Mode", "Enable optional speech input/output with text fallback"],
                  ["syllabusGroundingStrict", "Strict Syllabus Grounding", "Cite syllabus topics and avoid guessing when sources are missing"],
                  ["showAiDisclaimer", "Show AI Limitation Notice", "Remind students AI is not an official examiner grade"],
                ] as [keyof typeof store.aiSettings, string, string][]
              ).map(([key, title, desc]) => (
                <div key={key} className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-muted/40 p-4">
                  <div>
                    <div className="text-sm font-semibold text-foreground">{title}</div>
                    <div className="text-xs text-muted-foreground">{desc}</div>
                  </div>
                  <Switch
                    checked={Boolean(store.aiSettings[key])}
                    onCheckedChange={(checked) => {
                      updateLearnovaStore((prev) => ({
                        ...prev,
                        aiSettings: { ...prev.aiSettings, [key]: checked },
                      }));
                      appendAuditLog(`Set ${key} to ${checked}`, "AI Control Centre");
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-muted-foreground">Active Tutor Label</label>
                <Input
                  value={store.aiSettings.activeModel}
                  onChange={(e) =>
                    updateLearnovaStore((prev) => ({
                      ...prev,
                      aiSettings: { ...prev.aiSettings, activeModel: e.target.value },
                    }))
                  }
                  className="mt-1 rounded-xl"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground">Free Plan Daily AI Limit</label>
                <Input
                  type="number"
                  value={store.aiSettings.freeDailyAiLimit}
                  onChange={(e) =>
                    updateLearnovaStore((prev) => ({
                      ...prev,
                      aiSettings: { ...prev.aiSettings, freeDailyAiLimit: Math.max(1, Number(e.target.value) || 1) },
                    }))
                  }
                  className="mt-1 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Owner Discord Invite / Username (shown on About page)</label>
                <Input
                  value={store.aiSettings.adminDiscord || ""}
                  onChange={(e) =>
                    updateLearnovaStore((prev) => ({
                      ...prev,
                      aiSettings: { ...prev.aiSettings, adminDiscord: e.target.value },
                    }))
                  }
                  placeholder="https://discord.gg/... or your Discord handle"
                  className="mt-1 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-muted-foreground">Platform Notice / Maintenance Banner (optional)</label>
                <Input
                  value={store.aiSettings.maintenanceNotice}
                  onChange={(e) =>
                    updateLearnovaStore((prev) => ({
                      ...prev,
                      aiSettings: { ...prev.aiSettings, maintenanceNotice: e.target.value },
                    }))
                  }
                  placeholder="Leave blank when operating normally"
                  className="mt-1 rounded-xl"
                />
              </div>
            </div>
          </div>
        )}

        {/* AUDIT LOGS */}
        {activeTab === "audit" && (
          <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="border-b border-border p-5">
              <h2 className="text-xl font-bold text-foreground font-display">Super Admin Audit Trail</h2>
              <p className="text-xs text-muted-foreground">
                Every sensitive admin action—publishing teacher listings, changing paper license status, granting premium, and editing AI controls—is recorded here.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Timestamp</th>
                    <th className="px-5 py-3 font-semibold">Actor</th>
                    <th className="px-5 py-3 font-semibold">Action</th>
                    <th className="px-5 py-3 font-semibold">Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {store.auditLogs.map((entry) => (
                    <tr key={entry.id} className="hover:bg-muted/30">
                      <td className="px-5 py-3 font-mono text-xs text-muted-foreground whitespace-nowrap">{entry.timestamp}</td>
                      <td className="px-5 py-3 text-xs font-semibold text-foreground whitespace-nowrap">{entry.actor}</td>
                      <td className="px-5 py-3 text-xs text-foreground">{entry.action}</td>
                      <td className="px-5 py-3 text-xs text-muted-foreground">{entry.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {/* MOCK EXAM BANK */}
        {activeTab === "mocks" && <AdminMockExamsTab />}
        {/* SQL DATABASE */}
        {activeTab === "database" && <SqlDatabaseBrowser />}
      </div>
    </div>
  );
}