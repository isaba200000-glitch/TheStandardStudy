import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  Award,
  Check,
  Copy,
  Crown,
  Flame,
  Layers,
  LogOut,
  MessageSquare,
  ShieldAlert,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  generateBatchCode,
  updateLearnovaStore,
  useLearnovaStore,
  type ClassroomBatch,
  type ClassroomMember,
  type StudyFriend,
} from "@/lib/learnova-store";
import { LiveBatchChat } from "@/components/classrooms/live-batch-chat";
import { ClassroomFlashcardsTab } from "@/components/classrooms/classroom-flashcards-tab";
import { FocusShieldCard } from "@/components/focus/focus-shield-card";
import { cn } from "@/lib/utils";

type Tab = "classrooms" | "chat" | "focus" | "flashcards" | "friends" | "leaderboard";

export default function ClassroomsPage() {
  const { toast } = useToast();
  const { profile, classrooms, friends, quizHistory } = useLearnovaStore();

  const [tab, setTab] = useState<Tab>("classrooms");
  const [selectedBatchId, setSelectedBatchId] = useState<string>(
    () => classrooms[0]?.id ?? "",
  );
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Create classroom form
  const [batchName, setBatchName] = useState("");
  const [batchQual, setBatchQual] = useState<string>(profile.qualification || "IGCSE");
  const [batchSubject, setBatchSubject] = useState(profile.subjects[0] || "Physics");
  const [batchDesc, setBatchDesc] = useState("");

  // Join classroom by batch code
  const [joinCode, setJoinCode] = useState("");

  // Add friend form
  const [friendName, setFriendName] = useState("");
  const [friendEmail, setFriendEmail] = useState("");
  const [friendSearch, setFriendSearch] = useState("");

  // Invite friend / classmate directly into selected batch
  const [inviteFriendId, setInviteFriendId] = useState("");

  // Custom batch code input for joining any live WebSocket discussion room
  const [chatRoomCode, setChatRoomCode] = useState("");
  const [customChatCode, setCustomChatCode] = useState<string>("");

  // Shared Study Together Focus Timer (25m / 50m Pomodoro sprint)
  const [timerPreset, setTimerPreset] = useState<number>(25);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          updateLearnovaStore((s) => ({
            ...s,
            focusShield: { ...s.focusShield, isActive: false },
          }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const timerDisplay = useMemo(() => {
    const mins = Math.floor(timerSecondsLeft / 60);
    const secs = timerSecondsLeft % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }, [timerSecondsLeft]);

  const myAvgQuiz = useMemo(() => {
    if (quizHistory.length === 0) return 0;
    return Math.round(
      quizHistory.reduce((acc, q) => acc + q.scorePercent, 0) / quizHistory.length,
    );
  }, [quizHistory]);

  const myMemberSnapshot: ClassroomMember = useMemo(
    () => ({
      id: "me",
      name: profile.name || "You",
      email: profile.email || "you@thestandardstudy.local",
      role: "Owner",
      xp: profile.xp,
      streak: profile.streak,
      papersDone: profile.completedPaperIds.length,
      avgQuizScore: myAvgQuiz,
      isCurrentUser: true,
    }),
    [profile, myAvgQuiz],
  );

  const activeBatch: ClassroomBatch | null = useMemo(() => {
    if (classrooms.length === 0) return null;
    return classrooms.find((c) => c.id === selectedBatchId) ?? classrooms[0];
  }, [classrooms, selectedBatchId]);

  const activeLeaderboard = useMemo(() => {
    if (!activeBatch) return [];
    const refreshed = activeBatch.members.map((m) =>
      m.isCurrentUser ? { ...m, ...myMemberSnapshot, role: m.role } : m,
    );
    return [...refreshed].sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      return b.avgQuizScore - a.avgQuizScore;
    });
  }, [activeBatch, myMemberSnapshot]);

  const friendLeaderboard = useMemo(() => {
    const entries = [
      {
        id: "me",
        name: `${profile.name || "You"} (You)`,
        email: profile.email || "",
        friendCode: "SELF",
        xp: profile.xp,
        streak: profile.streak,
        papersDone: profile.completedPaperIds.length,
        avgQuizScore: myAvgQuiz,
        isCurrentUser: true,
      },
      ...friends.map((f) => ({ ...f, isCurrentUser: false })),
    ];
    return entries.sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      return b.avgQuizScore - a.avgQuizScore;
    });
  }, [friends, profile, myAvgQuiz]);

  const filteredFriends = useMemo(() => {
    const q = friendSearch.trim().toLowerCase();
    if (!q) return friends;
    return friends.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.email.toLowerCase().includes(q) ||
        f.friendCode.toLowerCase().includes(q),
    );
  }, [friends, friendSearch]);

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast({ title: "Batch code copied", description: `Share code ${code} with your classmates.` });
      setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      toast({ title: "Batch Code", description: code });
    }
  };

  const handleCreateBatch = () => {
    const trimmed = batchName.trim();
    if (!trimmed) {
      toast({ title: "Enter a classroom name", variant: "destructive" });
      return;
    }
    const prefix = batchQual.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "LRN";
    const batchCode = generateBatchCode(prefix);
    const id = `batch-${Date.now()}`;
    const newBatch: ClassroomBatch = {
      id,
      name: trimmed,
      qualification: batchQual,
      subject: batchSubject,
      batchCode,
      description: batchDesc.trim() || `${batchQual} ${batchSubject} study batch`,
      createdBy: profile.name || "Student",
      createdAt: new Date().toISOString().slice(0, 10),
      members: [myMemberSnapshot],
    };

    updateLearnovaStore((prev) => ({
      ...prev,
      classrooms: [newBatch, ...prev.classrooms],
      notifications: [
        {
          id: `n-batch-${Date.now()}`,
          title: `Classroom created: ${newBatch.name}`,
          body: `Share batch code ${batchCode} to invite friends and compare leaderboard progress.`,
          time: "Just now",
          read: false,
          href: "/classrooms",
        },
        ...prev.notifications,
      ],
    }));

    setSelectedBatchId(id);
    setBatchName("");
    setBatchDesc("");
    toast({
      title: "Classroom created!",
      description: `Your shareable batch code is ${batchCode}.`,
    });
  };

  const handleJoinBatch = () => {
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    const found = classrooms.find((c) => c.batchCode.toUpperCase() === code);
    if (!found) {
      toast({
        title: "Batch code not found on this device",
        description:
          "Classrooms created here work locally. Ask your teacher/owner to share a live classroom or create a batch right above.",
        variant: "destructive",
      });
      return;
    }
    const alreadyIn = found.members.some((m) => m.isCurrentUser);
    if (!alreadyIn) {
      updateLearnovaStore((prev) => ({
        ...prev,
        classrooms: prev.classrooms.map((c) =>
          c.id === found.id
            ? { ...c, members: [...c.members, { ...myMemberSnapshot, role: "Student" }] }
            : c,
        ),
      }));
    }
    setSelectedBatchId(found.id);
    setJoinCode("");
    setTab("leaderboard");
    toast({ title: `Opened ${found.name}`, description: `Batch code: ${found.batchCode}` });
  };

  const handleAddFriend = () => {
    const name = friendName.trim();
    if (!name) {
      toast({ title: "Enter friend's name", variant: "destructive" });
      return;
    }
    const friend: StudyFriend = {
      id: `fr-${Date.now()}`,
      name,
      email: friendEmail.trim(),
      friendCode: generateBatchCode("FRD"),
      xp: 0,
      streak: 0,
      papersDone: 0,
      avgQuizScore: 0,
      addedAt: new Date().toISOString().slice(0, 10),
    };
    updateLearnovaStore((prev) => ({
      ...prev,
      friends: [friend, ...prev.friends],
    }));
    setFriendName("");
    setFriendEmail("");
    toast({ title: `${name} added to Friends`, description: `Friend code: ${friend.friendCode}` });
  };

  const handleRemoveFriend = (id: string) => {
    updateLearnovaStore((prev) => ({
      ...prev,
      friends: prev.friends.filter((f) => f.id !== id),
    }));
  };

  const handleAddFriendToBatch = () => {
    if (!activeBatch || !inviteFriendId) return;
    const friend = friends.find((f) => f.id === inviteFriendId);
    if (!friend) return;
    if (activeBatch.members.some((m) => m.id === friend.id)) {
      toast({ title: "Already in this classroom" });
      return;
    }
    updateLearnovaStore((prev) => ({
      ...prev,
      classrooms: prev.classrooms.map((c) =>
        c.id === activeBatch.id
          ? {
              ...c,
              members: [
                ...c.members,
                {
                  id: friend.id,
                  name: friend.name,
                  email: friend.email,
                  role: "Student",
                  xp: friend.xp,
                  streak: friend.streak,
                  papersDone: friend.papersDone,
                  avgQuizScore: friend.avgQuizScore,
                },
              ],
            }
          : c,
      ),
    }));
    setInviteFriendId("");
    toast({ title: `Added ${friend.name} to ${activeBatch.name}` });
  };

  const handleDeleteBatch = (id: string) => {
    updateLearnovaStore((prev) => ({
      ...prev,
      classrooms: prev.classrooms.filter((c) => c.id !== id),
    }));
    toast({ title: "Classroom removed" });
  };

  const handleRemoveMember = (batchId: string, memberId: string) => {
    updateLearnovaStore((prev) => ({
      ...prev,
      classrooms: prev.classrooms.map((c) =>
        c.id === batchId
          ? { ...c, members: c.members.filter((m) => m.id !== memberId) }
          : c,
      ),
    }));
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0e173a] via-[#26337e] to-[#4f46e5] p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-indigo-100">
              <Users className="h-3.5 w-3.5" />
              Study Batches · Friends · Honest Classroom Leaderboard
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold font-display tracking-tight">
              Classrooms &amp; Batch Leaderboard
            </h1>
            <p className="mt-1.5 text-sm text-indigo-100/90">
              Create your own study classroom, generate a unique batch code, add classmates and friends, and rank purely on real XP, past papers completed, and syllabus quiz accuracy — zero fake bot accounts.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 px-4 py-2 text-center backdrop-blur-sm">
              <div className="text-xl font-extrabold tabular-nums font-display">
                {classrooms.length}
              </div>
              <div className="text-[11px] text-indigo-100/80">Batches</div>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2 text-center backdrop-blur-sm">
              <div className="text-xl font-extrabold tabular-nums font-display">
                {friends.length}
              </div>
              <div className="text-[11px] text-indigo-100/80">Friends</div>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2 text-center backdrop-blur-sm">
              <div className="text-xl font-extrabold tabular-nums font-display text-amber-300">
                {profile.xp}
              </div>
              <div className="text-[11px] text-indigo-100/80">Your XP</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-5 flex flex-wrap gap-2">
          {(
            [
              { id: "classrooms", label: "Classrooms & Batch Codes", icon: Users },
              { id: "chat", label: "Live Batch Chat", icon: MessageSquare },
              { id: "focus", label: "Focus & Blocker", icon: Timer },
              { id: "flashcards", label: "Flashcards", icon: Layers },
              { id: "friends", label: "Study Friends", icon: UserPlus },
              { id: "leaderboard", label: "Batch Leaderboard", icon: Trophy },
            ] as { id: Tab; label: string; icon: typeof Users }[]
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition whitespace-nowrap",
                  tab === item.id
                    ? "bg-white text-[#101538] shadow-sm"
                    : "bg-white/10 text-indigo-100 hover:bg-white/20",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Note about local preview storage */}
      <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/[0.06] px-4 py-3 text-xs text-foreground/85">
        <strong>Real Data Only:</strong> Zero fake student accounts are pre-populated. Classrooms and friends you create here save instantly in your browser workspace so you can manage batches, copy invite codes, and track real XP/quiz stats.
      </div>

      {/* ── TAB 1: CLASSROOMS & BATCH CODES ── */}
      {tab === "classrooms" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Create & Join Column */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-primary" />
                <h2 className="text-base font-bold font-display text-foreground">
                  Create a Classroom / Batch
                </h2>
              </div>
              <div className="space-y-3">
                <Input
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  placeholder="Batch name (e.g. IGCSE 0625 May/Jun Squad)"
                  className="rounded-xl"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={batchQual}
                    onChange={(e) => setBatchQual(e.target.value)}
                    className="h-10 rounded-xl border border-input bg-background px-3 text-xs font-semibold"
                    aria-label="Qualification"
                  >
                    {["IGCSE", "A-Level", "ICSE", "SSC", "HSC", "IELTS", "SAT"].map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                  <select
                    value={batchSubject}
                    onChange={(e) => setBatchSubject(e.target.value)}
                    className="h-10 rounded-xl border border-input bg-background px-3 text-xs font-semibold"
                    aria-label="Subject"
                  >
                    {["Physics", "Mathematics", "Chemistry", "Biology", "Computer Science", "All Subjects"].map(
                      (s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ),
                    )}
                  </select>
                </div>
                <Textarea
                  value={batchDesc}
                  onChange={(e) => setBatchDesc(e.target.value)}
                  rows={2}
                  placeholder="Target exam series, weekly quiz goal, or batch rules..."
                  className="rounded-xl resize-none text-xs"
                />
                <Button onClick={handleCreateBatch} className="w-full rounded-xl gap-2">
                  <Sparkles className="h-4 w-4" />
                  Create Batch &amp; Generate Code
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold font-display text-foreground">
                Join Batch by Code
              </h3>
              <div className="flex gap-2">
                <Input
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="e.g. IGC-8K4M2"
                  className="rounded-xl font-mono uppercase"
                />
                <Button variant="outline" onClick={handleJoinBatch} className="rounded-xl shrink-0">
                  Join
                </Button>
              </div>
            </div>
          </div>

          {/* My Classrooms List */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold font-display text-foreground">
                Your Classrooms ({classrooms.length})
              </h2>
            </div>

            {classrooms.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-2">
                <Users className="mx-auto h-10 w-10 text-muted-foreground/40" />
                <p className="text-sm font-semibold text-foreground">
                  No classrooms yet
                </p>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Create your first batch on the left to get a unique shareable code for friends, study partners, or students.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {classrooms.map((batch) => {
                  const isSelected = activeBatch?.id === batch.id;
                  return (
                    <div
                      key={batch.id}
                      onClick={() => setSelectedBatchId(batch.id)}
                      className={cn(
                        "cursor-pointer rounded-2xl border bg-card p-5 transition",
                        isSelected
                          ? "border-primary shadow-md"
                          : "border-border/80 hover:border-primary/40",
                      )}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold font-display text-foreground">
                              {batch.name}
                            </h3>
                            <Badge variant="secondary" className="rounded-lg text-[11px]">
                              {batch.qualification} · {batch.subject}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{batch.description}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void copyCode(batch.batchCode);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/[0.08] px-3 py-1.5 font-mono text-xs font-bold text-primary hover:bg-primary/15"
                            title="Copy shareable batch code"
                          >
                            {copiedCode === batch.batchCode ? (
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            {batch.batchCode}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteBatch(batch.id);
                            }}
                            className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            title="Delete batch"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
                        <span>
                          {batch.members.length}{" "}
                          {batch.members.length === 1 ? "member" : "members"} · Created{" "}
                          {batch.createdAt}
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            className="h-8 rounded-lg text-xs gap-1.5"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBatchId(batch.id);
                              setCustomChatCode("");
                              setTab("chat");
                            }}
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            Live Chat
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 rounded-lg text-xs gap-1.5"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedBatchId(batch.id);
                              setTab("leaderboard");
                            }}
                          >
                            <Trophy className="h-3.5 w-3.5 text-amber-500" />
                            Leaderboard
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 2: REAL-TIME WEBSOCKET LIVE BATCH CHAT ── */}
      {tab === "chat" && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold text-muted-foreground">Active Room:</span>
              {classrooms.length > 0 && (
                <select
                  value={customChatCode ? "__custom__" : activeBatch?.id || ""}
                  onChange={(e) => {
                    if (e.target.value !== "__custom__") {
                      setCustomChatCode("");
                      setSelectedBatchId(e.target.value);
                    }
                  }}
                  className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-semibold"
                  aria-label="Select batch chat room"
                >
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.batchCode})
                    </option>
                  ))}
                  {customChatCode && (
                    <option value="__custom__">Joined Room ({customChatCode})</option>
                  )}
                </select>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = chatRoomCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
                if (!cleaned) return;
                setCustomChatCode(cleaned);
                setChatRoomCode("");
                toast({ title: `Joined live room ${cleaned}` });
              }}
              className="flex items-center gap-2"
            >
              <Input
                value={chatRoomCode}
                onChange={(e) => setChatRoomCode(e.target.value.toUpperCase())}
                placeholder="Enter batch code (e.g. IGC-8K4M)"
                className="h-9 w-52 rounded-xl font-mono text-xs uppercase"
              />
              <Button type="submit" size="sm" variant="outline" className="h-9 rounded-xl text-xs">
                Join Room
              </Button>
            </form>
          </div>

          {/* Minor-safe privacy note + Study Together Focus Timer */}
          <div className="grid gap-4 lg:grid-cols-12">
            <div className="rounded-2xl border border-indigo-500/25 bg-card p-4 shadow-sm flex flex-wrap items-center justify-between gap-4 lg:col-span-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Timer className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-primary">
                    Study Together Timer
                  </div>
                  <div className="text-2xl font-extrabold font-mono tabular-nums text-foreground">
                    {timerDisplay}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerPreset(25);
                    setTimerSecondsLeft(25 * 60);
                  }}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                    timerPreset === 25
                      ? "bg-primary text-white"
                      : "bg-muted text-muted-foreground hover:text-foreground",
                  )}
                >
                  25m
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerPreset(50);
                    setTimerSecondsLeft(50 * 60);
                  }}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                    timerPreset === 50
                      ? "bg-primary text-white"
                      : "bg-muted text-muted-foreground hover:text-foreground",
                  )}
                >
                  50m
                </button>
                <Button
                  size="sm"
                  onClick={() => setTimerRunning((r) => !r)}
                  disabled={timerSecondsLeft === 0}
                  className="h-8 rounded-lg text-xs gap-1.5"
                >
                  {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {timerRunning ? "Pause" : "Start"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSecondsLeft(timerPreset * 60);
                  }}
                  className="h-8 rounded-lg text-xs gap-1"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4 flex items-start gap-2.5 text-xs text-foreground/85 lg:col-span-5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <span>
                <strong>Safe Study Room:</strong> Student emails and phone numbers are never shared with peers in live batch chat. Keep discussions academic, supportive, and respectful.
              </span>
            </div>
          </div>

          {customChatCode || activeBatch ? (
            <LiveBatchChat
              batchCode={customChatCode || activeBatch!.batchCode}
              batchName={
                customChatCode ? `Study Group ${customChatCode}` : activeBatch!.name
              }
              userName={profile.name || "Student"}
              userEmail={profile.email || ""}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-3">
              <MessageSquare className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm font-semibold text-foreground">
                Pick a batch code to start live chat
              </p>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Enter any shared batch code above (like <span className="font-mono font-bold text-primary">IGC-2027</span>) or create a classroom batch to launch a real-time discussion room.
              </p>
              <div className="flex justify-center gap-2">
                <Button
                  size="sm"
                  onClick={() => setCustomChatCode("IGC-2027")}
                  className="rounded-xl"
                >
                  Open IGC-2027 Room
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setTab("classrooms")}
                  className="rounded-xl"
                >
                  Create a Batch
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 3: STUDY FRIENDS ── */}
      {tab === "friends" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm space-y-4 lg:col-span-5">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-primary" />
              <h2 className="text-base font-bold font-display text-foreground">
                Add a Study Friend
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Add classmates to compare XP, past papers solved, and add them into any classroom batch.
            </p>
            <div className="space-y-3">
              <Input
                value={friendName}
                onChange={(e) => setFriendName(e.target.value)}
                placeholder="Friend's full name"
                className="rounded-xl"
              />
              <Input
                value={friendEmail}
                onChange={(e) => setFriendEmail(e.target.value)}
                placeholder="Email (optional)"
                type="email"
                className="rounded-xl"
              />
              <Button onClick={handleAddFriend} className="w-full rounded-xl gap-2">
                <UserPlus className="h-4 w-4" /> Add Friend
              </Button>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold font-display text-foreground">
                Your Friends ({friends.length})
              </h2>
              <div className="relative w-full sm:w-60">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={friendSearch}
                  onChange={(e) => setFriendSearch(e.target.value)}
                  placeholder="Search friends..."
                  className="h-9 rounded-xl pl-8 text-xs"
                />
              </div>
            </div>

            {filteredFriends.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center space-y-2">
                <Users className="mx-auto h-10 w-10 text-muted-foreground/40" />
                <p className="text-sm font-semibold text-foreground">
                  No friends added yet
                </p>
                <p className="text-xs text-muted-foreground">
                  Add real classmates on the left — we never show fake placeholder accounts.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredFriends.map((f) => (
                  <div
                    key={f.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card p-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xs font-bold text-primary">
                        {f.name
                          .split(" ")
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-foreground">
                          {f.name}
                        </div>
                        <div className="text-[11px] text-muted-foreground font-mono">
                          {f.friendCode} {f.email ? `· ${f.email}` : ""}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-bold text-primary tabular-nums">{f.xp} XP</span>
                      <span className="inline-flex items-center gap-1 text-amber-500 font-semibold tabular-nums">
                        <Flame className="h-3.5 w-3.5" /> {f.streak}d
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFriend(f.id)}
                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        title="Remove friend"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 3: BATCH & FRIENDS LEADERBOARD ── */}
      {tab === "leaderboard" && (
        <div className="space-y-5">
          {/* Batch selector & add friend to batch */}
          <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold text-muted-foreground">Leaderboard Scope:</span>
              <select
                value={activeBatch?.id || "friends-all"}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="h-9 rounded-xl border border-input bg-background px-3 text-xs font-semibold"
                aria-label="Select classroom batch"
              >
                {classrooms.map((c) => (
                  <option key={c.id} value={c.id}>
                    Batch: {c.name} ({c.batchCode})
                  </option>
                ))}
                <option value="friends-all">All Study Friends + You</option>
              </select>
            </div>

            {activeBatch && friends.length > 0 && selectedBatchId !== "friends-all" && (
              <div className="flex items-center gap-2">
                <select
                  value={inviteFriendId}
                  onChange={(e) => setInviteFriendId(e.target.value)}
                  className="h-9 rounded-xl border border-input bg-background px-3 text-xs"
                  aria-label="Add friend to batch"
                >
                  <option value="">Add friend to batch...</option>
                  {friends.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.friendCode})
                    </option>
                  ))}
                </select>
                <Button size="sm" onClick={handleAddFriendToBatch} className="rounded-xl">
                  Add
                </Button>
              </div>
            )}
          </div>

          {/* Ranked Table */}
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/60 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3.5">Rank</th>
                    <th className="px-5 py-3.5">Student</th>
                    <th className="px-5 py-3.5 text-right">XP</th>
                    <th className="px-5 py-3.5 text-right">Papers Done</th>
                    <th className="px-5 py-3.5 text-right">Quiz Avg</th>
                    <th className="px-5 py-3.5 text-right">Streak</th>
                    {activeBatch && selectedBatchId !== "friends-all" && (
                      <th className="px-5 py-3.5 text-right">Action</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {(selectedBatchId === "friends-all" || !activeBatch
                    ? friendLeaderboard
                    : activeLeaderboard
                  ).map((row, idx) => (
                    <tr
                      key={row.id}
                      className={cn(
                        "transition",
                        row.isCurrentUser ? "bg-primary/[0.06]" : "hover:bg-muted/30",
                      )}
                    >
                      <td className="px-5 py-3.5 font-mono font-bold">
                        {idx === 0 ? (
                          <span className="inline-flex items-center gap-1 text-amber-500">
                            <Crown className="h-4 w-4" /> #1
                          </span>
                        ) : idx === 1 ? (
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <Award className="h-4 w-4" /> #2
                          </span>
                        ) : idx === 2 ? (
                          <span className="inline-flex items-center gap-1 text-orange-500">
                            <Award className="h-4 w-4" /> #3
                          </span>
                        ) : (
                          `#${idx + 1}`
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-foreground">{row.name}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {row.isCurrentUser ? "Your live account" : row.email || "Classmate"}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold text-primary tabular-nums">
                        {row.xp}
                      </td>
                      <td className="px-5 py-3.5 text-right tabular-nums text-foreground">
                        {row.papersDone}
                      </td>
                      <td className="px-5 py-3.5 text-right tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                        {row.avgQuizScore}%
                      </td>
                      <td className="px-5 py-3.5 text-right tabular-nums text-amber-500 font-semibold">
                        {row.streak}d
                      </td>
                      {activeBatch && selectedBatchId !== "friends-all" && (
                        <td className="px-5 py-3.5 text-right">
                          {!row.isCurrentUser && (
                            <button
                              type="button"
                              onClick={() => handleRemoveMember(activeBatch.id, row.id)}
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                            >
                              <LogOut className="h-3.5 w-3.5" /> Remove
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 bg-muted/30 px-5 py-3 text-xs text-muted-foreground">
              <span>Boost your rank by solving syllabus quizzes, completing exam PDFs, and mastering chapters.</span>
              <div className="flex gap-2">
                <Button asChild size="sm" variant="outline" className="h-8 rounded-lg text-xs">
                  <Link href="/quizzes">Take Syllabus Quiz</Link>
                </Button>
                <Button asChild size="sm" className="h-8 rounded-lg text-xs">
                  <Link href="/progress">Open My Progress</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* ── TAB: FOCUS STUDIO & SOCIAL MEDIA BLOCKER ── */}
      {tab === "focus" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5 lg:col-span-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary mb-1.5">
                  <Timer className="h-3.5 w-3.5" /> Classroom Focus Studio
                </div>
                <h2 className="text-xl font-extrabold font-display text-foreground">
                  Study Timer &amp; Distraction Lock
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  Start the timer to automatically activate your Social Media Shield. The shield stays on while studying and turns off only when you stop or complete the timer.
                </p>
              </div>
              <Badge
                className={
                  timerRunning
                    ? "bg-rose-500 text-white shrink-0"
                    : "bg-muted text-muted-foreground shrink-0"
                }
              >
                <ShieldAlert className="mr-1 h-3 w-3" />
                {timerRunning ? "Shield Active" : "Shield Idle"}
              </Badge>
            </div>

            <div className="rounded-2xl border border-border bg-gradient-to-br from-[#132540] to-[#1e3f6b] p-8 text-center text-white shadow-inner">
              <div className="font-mono text-5xl sm:text-6xl font-extrabold tabular-nums tracking-tight">
                {timerDisplay}
              </div>
              <p className="mt-2 text-xs text-indigo-100/85">
                {timerRunning
                  ? "Stay focused — social media distractions are blocked until this session ends."
                  : "Pick a study block length and press Start Focus."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {[15, 25, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    disabled={timerRunning}
                    onClick={() => {
                      setTimerPreset(mins);
                      setTimerSecondsLeft(mins * 60);
                    }}
                    className={cn(
                      "rounded-xl px-3.5 py-1.5 text-xs font-bold transition",
                      timerPreset === mins
                        ? "bg-[#c2923e] text-white"
                        : "bg-white/15 text-white hover:bg-white/25",
                      timerRunning && "opacity-50 cursor-not-allowed",
                    )}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {!timerRunning ? (
                <Button
                  className="flex-1 rounded-xl gap-2"
                  onClick={() => {
                    setTimerRunning(true);
                    updateLearnovaStore((prev) => ({
                      ...prev,
                      focusShield: { ...prev.focusShield, isActive: true },
                    }));
                    toast({
                      title: "Focus Shield turned ON",
                      description: "Distraction sites stay blocked until you stop the timer.",
                    });
                  }}
                >
                  <Play className="h-4 w-4" /> Start Focus &amp; Lock Social Media
                </Button>
              ) : (
                <Button
                  variant="destructive"
                  className="flex-1 rounded-xl gap-2"
                  onClick={() => {
                    setTimerRunning(false);
                    updateLearnovaStore((prev) => ({
                      ...prev,
                      focusShield: { ...prev.focusShield, isActive: false },
                    }));
                    toast({
                      title: "Timer paused — Social Media Shield turned OFF",
                    });
                  }}
                >
                  <Pause className="h-4 w-4" /> Stop Timer &amp; Unlock Shield
                </Button>
              )}
              <Button
                variant="outline"
                className="rounded-xl gap-1.5"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSecondsLeft(timerPreset * 60);
                  updateLearnovaStore((prev) => ({
                    ...prev,
                    focusShield: { ...prev.focusShield, isActive: false },
                  }));
                }}
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </Button>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <FocusShieldCard />
          </div>
        </div>
      )}

      {/* ── TAB: CLASSROOM FLASHCARDS (AI + CUSTOM) ── */}
      {tab === "flashcards" && <ClassroomFlashcardsTab />}
    </div>
  );
}
