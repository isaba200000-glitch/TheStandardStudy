import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetAssistantOverview,
  getGetAssistantOverviewQueryKey,
  useGetAssistantConversation,
  getGetAssistantConversationQueryKey,
  useDeleteAssistantConversation,
  type AssistantLimits,
  getAuthToken,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Markdown, extractOutline } from "@/components/markdown";
import { cn } from "@/lib/utils";
import { apiUrl } from "@/lib/api-url";
import { useAppAuth } from "@/lib/auth-context";
import { useLearnovaStore } from "@/lib/learnova-store";
import { awardXp } from "@/lib/rewards";
import { motion, AnimatePresence } from "framer-motion";
import { MotionFade, MotionStagger, MotionStaggerItem } from "@/components/motion";
import { SUBJECTS, promptsFor, surprisePrompt, QUICK_COMMANDS, type SubjectId } from "@/lib/prompts";
import {
  Bot,
  BookmarkPlus,
  Camera,
  Crown,
  History,
  Image,
  Loader2,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  Copy,
  RefreshCw,
  Check,
  Wand2,
  ListTree,
  ChevronDown,
  ChevronUp,
  X,
  Upload,
  SwitchCamera,
  SunMedium,
  PanelLeft,
  PanelLeftClose,
} from "lucide-react";
import {
  compressImageToDataUrl,
  isSupportedImageFile,
  processVideoFrameToDataUrl,
} from "@/lib/image-utils";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  imageDataUrl?: string;
}

interface PendingPhoto {
  dataUrl: string;
  wasBrightened: boolean;
}

const EXPLANATION_MODE_OPTIONS = [
  { id: "exam_focused", label: "Exam-Focused" },
  { id: "step_by_step", label: "Step-by-Step" },
  { id: "simple", label: "Simple" },
  { id: "detailed", label: "Detailed" },
  { id: "real_world", label: "Real-World" },
  { id: "quick_revision", label: "Quick Revision" },
] as const;

type ExplanationModeId = (typeof EXPLANATION_MODE_OPTIONS)[number]["id"];

export default function AssistantPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { isClerkActive } = useAppAuth();
  const { profile } = useLearnovaStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const overview = useGetAssistantOverview({
    query: { queryKey: getGetAssistantOverviewQueryKey(), enabled: isClerkActive },
  });
  const [limitsOverride, setLimitsOverride] = useState<AssistantLimits | null>(null);
  const limits = limitsOverride ?? overview.data?.limits;
  const conversations = overview.data?.conversations ?? [];

  const [activeId, setActiveId] = useState<number | null>(null);
  const [draft, setDraft] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [limitHit, setLimitHit] = useState(false);
  const [imageStates, setImageStates] = useState<Record<number, { loading: boolean; imageUrl?: string }>>({});
  const [savingToNotes, setSavingToNotes] = useState<Record<number, boolean>>({});
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [subject, setSubject] = useState<SubjectId>("all");
  const [explanationMode, setExplanationMode] = useState<ExplanationModeId>("exam_focused");
  const [lastError, setLastError] = useState<{
    message: string;
    prompt: string;
    imageDataUrl?: string;
    needsReload?: boolean;
  } | null>(null);
  const [photoMenuOpen, setPhotoMenuOpen] = useState<boolean>(() => {
    try {
      return new URLSearchParams(window.location.search).get("photo") === "1";
    } catch {
      return false;
    }
  });
  const [pendingPhoto, setPendingPhoto] = useState<PendingPhoto | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [capturedPreview, setCapturedPreview] = useState<PendingPhoto | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mobileCameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const photoMenuRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  };

  useEffect(() => {
    if (!cameraModalOpen || capturedPreview) {
      stopCameraStream();
      return;
    }
    let cancelled = false;
    setCameraError(null);
    setCameraReady(false);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Live camera is not available in this browser. Tap Upload Photo instead.");
      return;
    }

    let readyTimer: number | null = window.setTimeout(() => {
      if (cancelled) return;
      const v = videoRef.current;
      if (!v || v.videoWidth === 0 || v.readyState < 2) {
        setCameraError(
          "Live camera preview stayed blank in this browser (common on iPhone Safari or in-app browsers like WhatsApp). Tap Upload Photo or open your device camera instead.",
        );
      }
    }, 4000);

    navigator.mediaDevices
      .getUserMedia({
        video: {
          facingMode: { ideal: cameraFacing },
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const v = videoRef.current;
        if (v) {
          v.srcObject = stream;
          v.setAttribute("playsinline", "true");
          v.setAttribute("muted", "true");
          const markReady = () => {
            if (cancelled) return;
            if (v.videoWidth > 0) {
              if (readyTimer !== null) {
                window.clearTimeout(readyTimer);
                readyTimer = null;
              }
              setCameraReady(true);
            }
          };
          v.onloadedmetadata = markReady;
          v.onplaying = markReady;
          void v.play().then(markReady).catch(() => {
            if (!cancelled) {
              setCameraError(
                "Tap Upload Photo to take or pick a clear picture using your device camera.",
              );
            }
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          if (readyTimer !== null) {
            window.clearTimeout(readyTimer);
            readyTimer = null;
          }
          setCameraError(
            "Camera access was blocked or no camera was found. You can still upload a photo from your device.",
          );
        }
      });

    return () => {
      cancelled = true;
      if (readyTimer !== null) {
        window.clearTimeout(readyTimer);
      }
      stopCameraStream();
    };
  }, [cameraModalOpen, cameraFacing, capturedPreview]);

  useEffect(() => {
    if (!photoMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (photoMenuRef.current && !photoMenuRef.current.contains(e.target as Node)) {
        setPhotoMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [photoMenuOpen]);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const prefill = params.get("prompt");
      if (prefill && prefill.trim()) {
        setInput(prefill.trim());
      }
      if (params.get("photo") === "1") {
        setPhotoMenuOpen(true);
      }
    } catch {
      // ignore invalid query string
    }
  }, []);

  const handlePhotoFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    setPhotoMenuOpen(false);
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      toast({
        title: "Please choose an image file (JPG, PNG, or WebP).",
        variant: "destructive",
      });
      return;
    }
    try {
      const processed = await compressImageToDataUrl(file);
      setPendingPhoto({
        dataUrl: processed.dataUrl,
        wasBrightened: processed.wasBrightened,
      });
      setLastError(null);
      if (processed.wasBrightened) {
        toast({ title: "Photo brightened automatically for clearer reading." });
      }
    } catch (err) {
      toast({
        title: err instanceof Error ? err.message : "Could not load photo.",
        variant: "destructive",
      });
    }
  };

  const handleTakePhotoClick = () => {
    setPhotoMenuOpen(false);
    const isTouchPhone =
      typeof window !== "undefined" &&
      /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isTouchPhone) {
      mobileCameraInputRef.current?.click();
    } else {
      setCapturedPreview(null);
      setCameraError(null);
      setCameraModalOpen(true);
    }
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || !cameraReady) return;
    try {
      const processed = processVideoFrameToDataUrl(video);
      setCapturedPreview({
        dataUrl: processed.dataUrl,
        wasBrightened: processed.wasBrightened,
      });
    } catch {
      setCameraError("Could not snap photo. Please try again or upload a file.");
    }
  };

  const detail = useGetAssistantConversation(activeId ?? 0, {
    query: { queryKey: getGetAssistantConversationQueryKey(activeId ?? 0), enabled: activeId !== null },
  });
  const deleteConversation = useDeleteAssistantConversation();

  const savedMessages: ChatMessage[] =
    activeId !== null && detail.data
      ? detail.data.messages.map((m) => ({ role: m.role, content: m.content }))
      : [];
  const messages = [...savedMessages, ...draft];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length, draft]);

  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => { setImageStates({}); }, [activeId]);

  const openConversation = (id: number | null) => {
    if (streaming) return;
    setActiveId(id);
    setDraft([]);
    setLimitHit(false);
    setHistoryOpen(false);
  };

  const saveToNotes = async (msgIndex: number, content: string, imageUrl: string) => {
    setSavingToNotes((s) => ({ ...s, [msgIndex]: true }));
    try {
      const firstSentenceMatch = content.match(/^[^.!?\n]+[.!?]?/);
      const title = (firstSentenceMatch ? firstSentenceMatch[0].trim() : content.slice(0, 80)).slice(0, 120);
      const noteContent = `![Visual explanation](${imageUrl})\n\n${content}`;

      const token = await getAuthToken();
      const res = await fetch(apiUrl("/notes"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ title, content: noteContent, tags: [] }),
      });

      if (!res.ok) throw new Error("failed");
      const note = (await res.json()) as { id: number };

      toast({
        title: "Saved to Notes",
        description: "Your AI explanation and image have been saved.",
        action: (
          <button
            onClick={() => setLocation(`/notes?note=${note.id}`)}
            className="text-xs font-medium underline underline-offset-2"
          >
            View note
          </button>
        ) as any,
      });
    } catch {
      toast({ title: "Could not save note. Please try again.", variant: "destructive" });
    } finally {
      setSavingToNotes((s) => ({ ...s, [msgIndex]: false }));
    }
  };

  const visualize = async (msgIndex: number, content: string) => {
    setImageStates((s) => ({ ...s, [msgIndex]: { loading: true } }));
    try {
      const token = await getAuthToken();
      const endpoint = token ? "/assistant/visualize" : "/gemini/visualize";
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 70_000);
      const res = await fetch(apiUrl(endpoint), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ message: content }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);
      const body = (await res.json().catch(() => ({}))) as { imageUrl?: string; error?: string };
      if (!res.ok || !body.imageUrl) {
        throw new Error(body.error ?? "Could not generate illustration right now. Please try again.");
      }
      setImageStates((s) => ({ ...s, [msgIndex]: { loading: false, imageUrl: body.imageUrl } }));
    } catch (err) {
      setImageStates((s) => ({ ...s, [msgIndex]: { loading: false } }));
      toast({
        title: "Illustration paused",
        description: err instanceof Error && err.name === "AbortError"
          ? "It took too long. Please try again in a moment."
          : err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    }
  };

  const send = async (textOverride?: string, photoOverride?: string) => {
    const activePhotoUrl = photoOverride ?? pendingPhoto?.dataUrl;
    const rawText = (textOverride ?? input).trim();
    const text = rawText || (activePhotoUrl ? "Please check and explain this photo." : "");
    if ((!text && !activePhotoUrl) || streaming) return;

    setLastError(null);
    setPhotoMenuOpen(false);
    const priorHistory = messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // ── Photo message goes straight into the SAME chatbot thread ──
    if (activePhotoUrl) {
      setInput("");
      if (!photoOverride) setPendingPhoto(null);
      setStreaming(true);
      setDraft((d) => [
        ...d,
        { role: "user", content: text, imageDataUrl: activePhotoUrl },
        { role: "assistant", content: "" },
      ]);

      const photoController = new AbortController();
      const photoTimeout = window.setTimeout(() => photoController.abort(), 50_000);
      try {
        const payload = JSON.stringify({
          imageDataUrl: activePhotoUrl,
          question: rawText,
          subject: subject !== "all" ? subject : profile.subjects[0] || "General Study",
          board: profile.examBoard,
          qualification: profile.qualification,
          history: priorHistory,
        });
        const sameOriginPhotoAbs =
          typeof window !== "undefined"
            ? `${window.location.origin}/api/gemini/explain-photo`
            : "/api/gemini/explain-photo";
        const urls = Array.from(
          new Set([sameOriginPhotoAbs, "/api/gemini/explain-photo", apiUrl("/gemini/explain-photo")]),
        );
        let replyText = "";
        let lastPhotoErr: Error | null = null;
        let photoNeedsReload = false;
        for (const u of urls) {
          try {
            const r = await fetch(u, {
              method: "POST",
              cache: "no-store",
              headers: { "Content-Type": "application/json" },
              credentials: "same-origin",
              body: payload,
              signal: photoController.signal,
            });
            const rCt = r.headers.get("content-type") || "";
            if (r.redirected || rCt.includes("text/html")) {
              photoNeedsReload = true;
              lastPhotoErr = new Error(
                "Your session expired or the page needs a refresh. Tap Reload to reconnect.",
              );
              continue;
            }
            const data = (await r.json().catch(() => ({}))) as {
              reply?: string;
              error?: string;
            };
            if (!r.ok || !data.reply?.trim()) {
              lastPhotoErr = new Error(
                data.error ||
                  (r.status === 404
                    ? "Photo service route not found (404). Tap Reload to update."
                    : r.status === 429
                      ? "Too many requests right now. Wait 5 seconds and tap Retry."
                      : `Could not read this photo (HTTP ${r.status}). Please tap Retry.`),
              );
              continue;
            }
            replyText = data.reply.trim();
            break;
          } catch (e) {
            lastPhotoErr = e instanceof Error ? e : new Error("Could not reach the tutor.");
          }
        }
        if (!replyText) {
          const finalErr =
            lastPhotoErr ?? new Error("Could not read this photo right now. Please tap Retry.");
          (finalErr as Error & { needsReload?: boolean }).needsReload = photoNeedsReload;
          throw finalErr;
        }
        setDraft((d) => {
          const last = d[d.length - 1];
          if (!last || last.role !== "assistant") return d;
          return [...d.slice(0, -1), { ...last, content: replyText }];
        });
        awardXp(15, "Checked a study photo with AI Study Teacher");
      } catch (err) {
        const msg =
          err instanceof Error && err.name === "AbortError"
            ? "Reading the photo took too long. Please tap Retry."
            : err instanceof Error && err.message && !/failed to fetch/i.test(err.message)
              ? err.message
              : "Could not read this photo right now. Please tap Reload or Retry.";
        setDraft((d) => d.slice(0, -2));
        setInput(rawText);
        setPendingPhoto({ dataUrl: activePhotoUrl, wasBrightened: false });
        setLastError({
          message: msg,
          prompt: rawText,
          imageDataUrl: activePhotoUrl,
          needsReload:
            Boolean((err as { needsReload?: boolean })?.needsReload) ||
            /reload|refresh|404/i.test(msg),
        });
        toast({ title: msg, variant: "destructive" });
      } finally {
        window.clearTimeout(photoTimeout);
        setStreaming(false);
      }
      return;
    }

    const token = isClerkActive ? await getAuthToken() : null;
    const useGeminiDirect = !isClerkActive || overview.isError || !token;
    if (!useGeminiDirect && limits && limits.remaining !== null && limits.remaining <= 0) {
      setLimitHit(true);
      return;
    }
    setInput("");
    setStreaming(true);
    setDraft((d) => [...d, { role: "user", content: text }, { role: "assistant", content: "" }]);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 45_000);

    let needsReloadHint = false;
    try {
      const targetUrl = apiUrl(useGeminiDirect ? "/gemini/tutor" : "/assistant/chat");
      const requestBody = useGeminiDirect
        ? {
            message: text,
            history: priorHistory,
            mode: explanationMode,
            board: profile.examBoard,
            qualification: profile.qualification,
            ...(subject !== "all" ? { subject } : {}),
            // Use fast JSON instead of SSE so Cloud Run / iframe / mobile proxies never drop streams.
            stream: false,
          }
        : {
            conversationId: activeId ?? undefined,
            message: text,
            mode: explanationMode,
          };

      const fetchFallbackJson = async (): Promise<boolean> => {
        const payload = JSON.stringify({
          message: text,
          history: priorHistory,
          mode: explanationMode,
          board: profile.examBoard,
          qualification: profile.qualification,
          ...(subject !== "all" ? { subject } : {}),
          stream: false,
        });
        const sameOriginAbs =
          typeof window !== "undefined"
            ? `${window.location.origin}/api/gemini/tutor`
            : "/api/gemini/tutor";
        const urls = Array.from(
          new Set([sameOriginAbs, "/api/gemini/tutor", apiUrl("/gemini/tutor")]),
        );
        let lastFbErr: unknown = null;
        for (const fbUrl of urls) {
          try {
            const fbRes = await fetch(fbUrl, {
              method: "POST",
              cache: "no-store",
              headers: { "Content-Type": "application/json" },
              credentials: "same-origin",
              body: payload,
            });
            const fbCt = fbRes.headers.get("content-type") || "";
            if (fbRes.redirected || fbCt.includes("text/html")) {
              needsReloadHint = true;
              lastFbErr = new Error(
                "Your session expired or the page needs a refresh. Tap Reload to reconnect.",
              );
              continue;
            }
            if (!fbRes.ok) {
              const fbBody = (await fbRes.json().catch(() => null)) as { error?: string } | null;
              lastFbErr = new Error(
                fbBody?.error ??
                  (fbRes.status === 404
                    ? "Tutor service route was not found (404). Please tap Reload."
                    : fbRes.status === 429
                      ? "Too many messages right now. Please wait 5 seconds and tap Retry."
                      : `Tutor server returned an error (HTTP ${fbRes.status}). Please tap Retry.`),
              );
              continue;
            }
            const fbData = (await fbRes.json()) as { reply?: string };
            const replyText = typeof fbData?.reply === "string" ? fbData.reply.trim() : "";
            if (!replyText) {
              lastFbErr = new Error("AI Tutor returned an empty response. Please tap Retry.");
              continue;
            }
            setDraft((d) => {
              const last = d[d.length - 1];
              if (!last || last.role !== "assistant") return d;
              return [...d.slice(0, -1), { ...last, content: replyText }];
            });
            awardXp(5, "Studied with AI Study Assistant");
            return true;
          } catch (fbErr) {
            lastFbErr = fbErr;
          }
        }
        if (lastFbErr) throw lastFbErr;
        return false;
      };

      const res = await fetch(targetUrl, {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          ...(token && !useGeminiDirect ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "same-origin",
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      const contentType = res.headers.get("content-type") || "";
      if (res.redirected || contentType.includes("text/html")) {
        needsReloadHint = true;
        throw new Error(
          "Your session expired or the page needs a quick refresh. Tap Reload to reconnect.",
        );
      }

      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        if (useGeminiDirect && res.status >= 500 && (await fetchFallbackJson())) {
          return;
        }
        setDraft((d) => d.slice(0, -2));
        setInput(text);
        if (res.status === 403) {
          setLimitHit(true);
          setLimitsOverride((l) => l ?? (limits ? { ...limits, remaining: 0 } : null));
        } else {
          const errText =
            body?.error ??
            (res.status === 404
              ? "Tutor service route not found (404). Please tap Reload."
              : res.status === 429
                ? "Too many messages right now. Wait 5 seconds and tap Retry."
                : `Tutor returned HTTP ${res.status}. Please tap Retry.`);
          setLastError({ message: errText, prompt: text, needsReload: res.status === 404 });
          toast({ title: errText, variant: "destructive" });
        }
        return;
      }

      if (useGeminiDirect && contentType.includes("application/json")) {
        const data = (await res.json()) as { reply?: string; error?: string };
        if (data.error) throw new Error(data.error);
        const replyText = typeof data?.reply === "string" ? data.reply.trim() : "";
        if (!replyText) throw new Error("AI Tutor returned an empty response.");
        setDraft((d) => {
          const last = d[d.length - 1];
          if (!last || last.role !== "assistant") return d;
          return [...d.slice(0, -1), { ...last, content: replyText }];
        });
        awardXp(5, "Studied with AI Study Assistant");
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        if (await fetchFallbackJson()) return;
        throw new Error("Streaming unavailable right now.");
      }
      const decoder = new TextDecoder();
      let buffer = "";
      let newConversationId: number | null = null;
      let streamError: string | null = null;
      let gotDone = false;
      let gotDelta = false;

      const handleEvent = (payload: string) => {
        try {
          const data = JSON.parse(payload) as {
            delta?: string;
            done?: boolean;
            conversationId?: number;
            limits?: AssistantLimits;
            error?: string;
          };
          if (data.delta) {
            gotDelta = true;
            setDraft((d) => {
              const last = d[d.length - 1];
              if (!last || last.role !== "assistant") return d;
              return [...d.slice(0, -1), { ...last, content: last.content + data.delta }];
            });
          }
          if (data.error) streamError = data.error;
          if (data.done) {
            gotDone = true;
            if (typeof data.conversationId === "number") newConversationId = data.conversationId;
            if (data.limits) setLimitsOverride(data.limits);
          }
        } catch {
          // Ignore malformed keep-alive or split SSE frame cleanly
        }
      };

      const drainBuffer = (flushAll = false) => {
        const normalized = buffer.replace(/\r\n/g, "\n");
        buffer = normalized;
        let idx;
        while ((idx = buffer.indexOf("\n\n")) !== -1) {
          const block = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 2);
          for (const line of block.split("\n")) {
            const trimmed = line.trim();
            if (trimmed.startsWith("data: ")) handleEvent(trimmed.slice(6));
            else if (trimmed.startsWith("data:")) handleEvent(trimmed.slice(5).trim());
          }
        }
        if (flushAll && buffer.trim()) {
          for (const line of buffer.split("\n")) {
            const trimmed = line.trim();
            if (trimmed.startsWith("data: ")) handleEvent(trimmed.slice(6));
            else if (trimmed.startsWith("data:")) handleEvent(trimmed.slice(5).trim());
          }
          buffer = "";
        }
      };

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        drainBuffer(false);
      }
      buffer += decoder.decode();
      drainBuffer(true);

      if (streamError) {
        if (!gotDelta && useGeminiDirect && (await fetchFallbackJson())) {
          return;
        }
        setDraft((d) => d.slice(0, -2));
        setInput(text);
        toast({ title: streamError, variant: "destructive" });
        return;
      }
      if (!gotDone && !gotDelta) {
        if (useGeminiDirect && (await fetchFallbackJson())) {
          return;
        }
        setDraft((d) => d.slice(0, -2));
        setInput(text);
        toast({ title: "Connection interrupted. Please try again.", variant: "destructive" });
        return;
      }

      if (useGeminiDirect) {
        awardXp(5, "Studied with AI Study Assistant");
        return;
      }

      const finalId = newConversationId ?? activeId;
      await queryClient.invalidateQueries({ queryKey: getGetAssistantOverviewQueryKey() });
      if (finalId !== null) {
        await queryClient.invalidateQueries({ queryKey: getGetAssistantConversationQueryKey(finalId) });
        if (activeId === null) setActiveId(finalId);
      }
      setDraft([]);
    } catch (err) {
      let detailedErrMsg = "";
      try {
        const sameOriginAbs =
          typeof window !== "undefined"
            ? `${window.location.origin}/api/gemini/tutor`
            : "/api/gemini/tutor";
        const urls = Array.from(
          new Set([sameOriginAbs, "/api/gemini/tutor", apiUrl("/gemini/tutor")]),
        );
        const payload = JSON.stringify({
          message: text,
          history: priorHistory,
          mode: explanationMode,
          board: profile.examBoard,
          qualification: profile.qualification,
          ...(subject !== "all" ? { subject } : {}),
          stream: false,
        });
        for (const retryUrl of urls) {
          try {
            const retryRes = await fetch(retryUrl, {
              method: "POST",
              cache: "no-store",
              headers: { "Content-Type": "application/json" },
              credentials: "same-origin",
              body: payload,
            });
            const retryCt = retryRes.headers.get("content-type") || "";
            if (retryRes.redirected || retryCt.includes("text/html")) {
              needsReloadHint = true;
              detailedErrMsg =
                "Your session expired or the page needs a quick refresh. Tap Reload to reconnect.";
              continue;
            }
            if (retryRes.ok) {
              const retryData = (await retryRes.json()) as { reply?: string };
              if (retryData.reply?.trim()) {
                setDraft((d) => {
                  const last = d[d.length - 1];
                  if (!last || last.role !== "assistant") return d;
                  return [...d.slice(0, -1), { ...last, content: retryData.reply!.trim() }];
                });
                awardXp(5, "Studied with AI Study Assistant");
                return;
              }
            } else {
              const retryBody = (await retryRes.json().catch(() => null)) as {
                error?: string;
              } | null;
              detailedErrMsg =
                retryBody?.error ||
                (retryRes.status === 404
                  ? "Tutor service route was not found (404). Tap Reload to update."
                  : retryRes.status === 429
                    ? "Too many messages right now. Wait 5 seconds and tap Retry."
                    : `Tutor server returned HTTP ${retryRes.status}. Please tap Retry.`);
            }
          } catch (retryErr) {
            if (!detailedErrMsg && retryErr instanceof Error && retryErr.message) {
              detailedErrMsg = /failed to fetch/i.test(retryErr.message)
                ? ""
                : retryErr.message;
            }
          }
        }
      } catch {
        // Fall through to diagnostic error message below
      }
      const msg =
        detailedErrMsg ||
        (err instanceof Error && err.name === "AbortError"
          ? "The tutor took a little too long. Tap Retry to ask again."
          : err instanceof Error && err.message && !/failed to fetch/i.test(err.message)
            ? err.message
            : "Could not reach the tutor right now. Please tap Reload or check your connection.");
      setDraft((d) => d.slice(0, -2));
      setInput(text);
      setLastError({
        message: msg,
        prompt: text,
        needsReload: needsReloadHint || /reload|refresh|404|reach the tutor/i.test(msg),
      });
      toast({
        title: msg,
        variant: "destructive",
      });
    } finally {
      window.clearTimeout(timeoutId);
      setStreaming(false);
    }
  };

  const lastUser = useMemo(
    () => [...messages].reverse().find((m) => m.role === "user"),
    [messages],
  );

  const regenerate = () => {
    if (lastUser && !streaming) void send(lastUser.content, lastUser.imageDataUrl);
  };

  const copyMessage = async (idx: number, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIdx(idx);
      toast({ title: "Copied to clipboard" });
      setTimeout(() => setCopiedIdx((v) => (v === idx ? null : v)), 1800);
    } catch {
      toast({ title: "Could not copy", variant: "destructive" });
    }
  };

  const remainingText =
    limits && limits.remaining !== null
      ? `${limits.remaining} of ${limits.dailyLimit} free questions left today`
      : null;

  // Shared conversation list (used in both desktop sidebar and mobile drawer)
  const conversationList = useMemo(() => (
    <>
      <button
        onClick={() => openConversation(null)}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl glass-card border-border/40 hover:bg-muted/20 transition-colors text-sm font-medium"
        data-testid="button-new-chat"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
          <MessageSquarePlus className="h-3.5 w-3.5" />
        </div>
        New chat
      </button>
      <div className="flex-1 space-y-0.5 overflow-y-auto min-w-0">
        {overview.isLoading ? (
          <div className="space-y-1.5 pt-1">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
        ) : conversations.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No chats yet</p>
        ) : (
          conversations.map((c) => (
            <div
              key={c.id}
              className={cn(
                "group flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm transition-all hover:bg-muted/30 min-w-0",
                activeId === c.id && "bg-primary/10 text-primary",
              )}
            >
              <button
                onClick={() => openConversation(c.id)}
                className="min-w-0 flex-1 truncate text-left font-medium"
                data-testid={`button-conversation-${c.id}`}
              >
                {c.title}
              </button>
              <button
                onClick={() =>
                  !streaming &&
                  deleteConversation.mutate(
                    { conversationId: c.id },
                    {
                      onSuccess: () => {
                        if (activeId === c.id) openConversation(null);
                        queryClient.invalidateQueries({ queryKey: getGetAssistantOverviewQueryKey() });
                      },
                    },
                  )
                }
                className="opacity-0 transition-opacity group-hover:opacity-50 hover:!opacity-100 p-0.5 rounded hover:bg-destructive/10 hover:text-destructive shrink-0"
                data-testid={`button-delete-conversation-${c.id}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </>
  ), [overview.isLoading, conversations, activeId, streaming, openConversation, deleteConversation, queryClient]);

  return (
    <div className="flex h-full w-full min-h-0 overflow-hidden bg-background">
      {/* ── Collapsible chat history rail (desktop, ChatGPT / Claude style) ── */}
      {sidebarOpen && (
        <aside className="hidden w-[272px] shrink-0 flex-col gap-2 border-r border-border/60 bg-card/50 p-3 md:flex">
          <div className="flex items-center justify-between gap-2 px-1 mb-1">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <Bot className="h-4 w-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Study Chats
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
              className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground"
              aria-label="Hide chat sidebar"
              title="Hide chat sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          </div>
          {conversationList}
        </aside>
      )}

      {/* ── Full-width ChatGPT / Gemini / Claude Workspace ── */}
      <div className="flex min-w-0 flex-1 flex-col bg-background overflow-hidden">
        {/* Clean minimal top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 px-4 sm:px-6 py-3 bg-background/95 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {/* History button — mobile only */}
            <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden h-8 w-8 rounded-lg" aria-label="Chat history">
                  <History className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex w-72 flex-col gap-3 p-4">
                <SheetHeader>
                  <SheetTitle className="text-left text-base">Chat history</SheetTitle>
                </SheetHeader>
                {conversationList}
              </SheetContent>
            </Sheet>

            {!sidebarOpen && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
                className="hidden md:inline-flex h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
                aria-label="Show chat sidebar"
                title="Show chat sidebar"
              >
                <PanelLeft className="h-4 w-4" />
              </Button>
            )}

            <div className="flex items-center gap-2.5 min-w-0" data-testid="text-page-title">
              <div className="relative shrink-0">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                  <Bot className="h-5 w-5" />
                </div>
                <span
                  className={cn(
                    "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-background",
                    streaming ? "bg-amber-400" : "bg-emerald-500",
                  )}
                  aria-hidden
                />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold leading-none font-display">
                  AI Study Teacher
                </h1>
                <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5">
                  Structured step-by-step tutoring · {streaming ? "Writing…" : "Ready"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {streaming && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span className="hidden sm:inline">Thinking…</span>
              </div>
            )}
            {remainingText && (
              <Badge
                variant={limits?.remaining === 0 ? "destructive" : "secondary"}
                className="text-xs"
                data-testid="badge-remaining"
              >
                {remainingText}
              </Badge>
            )}
          </div>
        </div>

        {/* Clean Subject tabs strip */}
        <div className="flex items-center justify-center px-4 sm:px-6 py-2 border-b border-border/40 bg-muted/20 overflow-x-auto shrink-0">
          <Tabs value={subject} onValueChange={(v) => setSubject(v as SubjectId)}>
            <TabsList className="bg-background/80 border border-border/50 h-9">
              {SUBJECTS.map((s) => (
                <TabsTrigger
                  key={s.id}
                  value={s.id}
                  className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs h-7 px-3"
                  data-testid={`tab-subject-${s.id}`}
                >
                  <span className="mr-1.5">{s.emoji}</span>
                  {s.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Spacious centered message canvas */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain min-h-0">
          <div className="mx-auto w-full max-w-4xl px-4 sm:px-8 py-6 sm:py-8 space-y-6">
            {messages.length === 0 && !detail.isLoading && (
              <MotionFade key={`empty-${subject}`}>
                <div className="flex flex-col items-center justify-center gap-7 text-center py-10 sm:py-16">
                  <div className="flex flex-col items-center gap-3.5">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
                      <Sparkles className="h-8 w-8" />
                    </div>
                    <div className="space-y-2">
                      <h2 className="font-bold font-display text-2xl sm:text-3xl tracking-tight text-foreground">
                        What shall we master today?
                      </h2>
                      <p className="max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
                        Clear step-by-step maths, science, essays, past papers &amp; সৃজনশীল answers in English or Bangla — structured for IGCSE, GCSE, A-Level, SSC, HSC &amp; IELTS.
                      </p>
                    </div>
                  </div>
                  <MotionStagger
                    key={`chips-${subject}`}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl"
                  >
                    {promptsFor(subject).map((p, i) => (
                      <MotionStaggerItem key={`${subject}-${i}-${p.text}`}>
                        <motion.button
                          whileHover={{ scale: 1.015 }}
                          whileTap={{ scale: 0.985 }}
                          transition={{ type: "spring", stiffness: 400, damping: 25 }}
                          onClick={() => setInput(p.text)}
                          className="text-left text-xs sm:text-sm px-4 py-3.5 rounded-2xl border border-border/70 bg-card hover:bg-muted/50 hover:border-primary/40 transition-colors text-foreground/90 font-medium flex items-start gap-3 w-full shadow-xs"
                        >
                          <span className="text-lg shrink-0 mt-0.5">{p.emoji}</span>
                          <span className="leading-snug">{p.text}</span>
                        </motion.button>
                      </MotionStaggerItem>
                    ))}
                  </MotionStagger>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      const p = surprisePrompt();
                      setInput(p.text);
                    }}
                    className="text-xs font-semibold text-primary hover:text-primary/80 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors"
                    data-testid="button-surprise"
                  >
                    <Wand2 className="h-3.5 w-3.5" /> Surprise me with a question
                  </motion.button>
                </div>
              </MotionFade>
            )}

            {detail.isLoading && (
              <div className="space-y-4">
                <div className="flex justify-start">
                  <Skeleton className="h-16 w-2/3 rounded-2xl" />
                </div>
                <div className="flex justify-end">
                  <Skeleton className="h-10 w-1/2 rounded-2xl" />
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <ChatBubble
                key={i}
                message={m}
                index={i}
                isLast={i === messages.length - 1}
                streaming={streaming}
                imageState={imageStates[i]}
                savingToNotes={savingToNotes[i]}
                copied={copiedIdx === i}
                onCopy={() => copyMessage(i, m.content)}
                onRegenerate={regenerate}
                onVisualize={() => visualize(i, m.content)}
                onSaveToNotes={(imageUrl) => saveToNotes(i, m.content, imageUrl)}
                onImageClick={(url) => setLightboxImage(url)}
              />
            ))}
          </div>
        </div>

        {/* Error + Retry / Reload banner */}
        {lastError && !streaming && (
          <div className="mx-4 mb-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-destructive min-w-0 flex-1">{lastError.message}</p>
            <div className="flex items-center gap-2 shrink-0">
              {lastError.needsReload && (
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => window.location.reload()}
                  className="rounded-lg h-8 gap-1.5 text-xs"
                >
                  Reload Page
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => void send(lastError.prompt, lastError.imageDataUrl)}
                className="rounded-lg h-8 gap-1.5 text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Retry
              </Button>
            </div>
          </div>
        )}

        {/* Limit hit banner */}
        {limitHit && (
          <div className="mx-4 mb-2 rounded-xl glass-card border-amber-500/30 bg-amber-500/5 px-4 py-3 flex flex-wrap items-center justify-between gap-3" data-testid="card-limit-upgrade">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white">
                <Crown className="h-3.5 w-3.5" />
              </div>
              <p className="text-sm text-muted-foreground">
                Daily limit reached. <span className="font-semibold text-foreground">Premium gives you unlimited chat.</span>
              </p>
            </div>
            <Button asChild size="sm" className="rounded-full gradient-btn" data-testid="button-assistant-upgrade">
              <Link href="/premium">
                <Crown className="mr-1.5 h-3.5 w-3.5" /> Upgrade
              </Link>
            </Button>
          </div>
        )}

        {/* Hidden file inputs for native mobile camera & gallery/file picker */}
        <input
          ref={mobileCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhotoFilePicked}
          className="hidden"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          onChange={handlePhotoFilePicked}
          className="hidden"
        />

        {/* Spacious grounded ChatGPT-style composer */}
        <div className="border-t border-border/40 bg-background/95 px-4 sm:px-8 pt-3 pb-4 shrink-0">
          <div className="mx-auto w-full max-w-4xl space-y-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5" aria-label="Explanation mode">
            <span className="text-[11px] font-semibold text-muted-foreground shrink-0 mr-1">Mode:</span>
            {EXPLANATION_MODE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setExplanationMode(opt.id)}
                disabled={streaming}
                className={cn(
                  "shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  explanationMode === opt.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted/70",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1" data-testid="quick-commands">
            {QUICK_COMMANDS.map((c) => (
              <motion.button
                key={c.id}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  setInput(c.prompt);
                }}
                disabled={streaming}
                className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border border-border/40 bg-muted/30 hover:bg-muted/60 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                data-testid={`quick-${c.id}`}
              >
                <span className="text-sm leading-none">{c.emoji}</span>
                {c.label}
              </motion.button>
            ))}
          </div>

          {/* Inline ChatGPT-style photo preview inside the SAME composer */}
          {pendingPhoto && (
            <div className="flex items-center gap-3 rounded-xl border border-primary/30 bg-background p-2 shadow-xs">
              <button
                type="button"
                onClick={() => setLightboxImage(pendingPhoto.dataUrl)}
                className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-white"
                title="View full photo"
              >
                <img
                  src={pendingPhoto.dataUrl}
                  alt="Attached study photo"
                  className="h-full w-full object-cover"
                />
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-foreground truncate">
                  Photo attached to this chat
                </p>
                <p className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                  {pendingPhoto.wasBrightened ? (
                    <>
                      <SunMedium className="h-3 w-3 text-amber-500 shrink-0" />
                      Auto-brightened for clear reading
                    </>
                  ) : (
                    "Ask a question or tap Send to check & explain"
                  )}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setPendingPhoto(null)}
                className="h-8 w-8 shrink-0 rounded-lg text-muted-foreground hover:text-foreground"
                aria-label="Remove attached photo"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}

          <div className="flex items-end gap-1.5 sm:gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              placeholder={
                pendingPhoto
                  ? "Ask about this photo, or tap Send to check & explain…"
                  : "Ask a study question… (English or বাংলা)"
              }
              className="max-h-32 min-h-[44px] flex-1 min-w-0 resize-none bg-secondary/30 border-border/40 focus-visible:border-primary/50 rounded-xl text-base sm:text-sm"
              data-testid="input-chat-message"
            />
            <div ref={photoMenuRef} className="relative shrink-0">
              {photoMenuOpen && (
                <div className="absolute bottom-13 right-0 z-30 w-48 rounded-2xl border border-border bg-card p-1.5 shadow-xl space-y-1">
                  <button
                    type="button"
                    onClick={handleTakePhotoClick}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                    data-testid="button-take-photo"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-primary shrink-0">
                      <Camera className="h-4 w-4" />
                    </span>
                    Take Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoMenuOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                    data-testid="button-upload-photo"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                      <Upload className="h-4 w-4" />
                    </span>
                    Upload Photo
                  </button>
                </div>
              )}
              <Button
                type="button"
                variant={photoMenuOpen || pendingPhoto ? "default" : "outline"}
                size="icon"
                onClick={() => setPhotoMenuOpen((v) => !v)}
                aria-label="Add photo to chat"
                title="Take or upload a photo"
                className={cn(
                  "h-11 w-11 shrink-0 rounded-xl",
                  photoMenuOpen || pendingPhoto
                    ? "bg-primary text-primary-foreground"
                    : "border-border/60 bg-background hover:bg-muted",
                )}
                data-testid="button-camera-photo"
              >
                <Camera className="h-5 w-5" />
              </Button>
            </div>
            <Button
              onClick={() => void send()}
              disabled={streaming || (!input.trim() && !pendingPhoto)}
              aria-label="Send message"
              className="h-11 w-11 sm:w-auto shrink-0 rounded-xl gradient-btn shadow-sm px-0 sm:px-4 gap-2"
              data-testid="button-send-message"
            >
              {streaming ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="hidden sm:inline">Sending…</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  <span className="hidden sm:inline">Send</span>
                </>
              )}
            </Button>
          </div>
          {lastUser && !streaming && messages.length > 1 && (
            <div className="flex items-center justify-end">
              <button
                onClick={regenerate}
                className="text-[11px] font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1 transition-colors"
                data-testid="button-regenerate-input"
              >
                <RefreshCw className="h-3 w-3" /> Regenerate last answer
              </button>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Clean, Bright Live Camera Modal (Desktop/Laptop) */}
      {cameraModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => {
            stopCameraStream();
            setCameraModalOpen(false);
          }}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Camera className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-bold text-foreground">Take Study Photo</h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-lg"
                onClick={() => {
                  stopCameraStream();
                  setCameraModalOpen(false);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="p-4 space-y-4">
              {capturedPreview ? (
                <div className="overflow-hidden rounded-2xl border border-border bg-white">
                  <img
                    src={capturedPreview.dataUrl}
                    alt="Captured preview"
                    className="max-h-80 w-full object-contain mx-auto"
                  />
                </div>
              ) : cameraError ? (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/40 p-8 text-center">
                  <Camera className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm text-foreground font-medium max-w-sm">{cameraError}</p>
                  <Button
                    type="button"
                    onClick={() => {
                      setCameraModalOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="rounded-xl gap-2"
                  >
                    <Upload className="h-4 w-4" /> Upload Photo Instead
                  </Button>
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-2xl border border-border bg-slate-100 aspect-[4/3]">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                  {!cameraReady && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-card/90 text-muted-foreground">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      <span className="text-xs font-medium">Opening bright camera…</span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                {capturedPreview ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setCapturedPreview(null)}
                      className="rounded-xl gap-1.5"
                    >
                      <RefreshCw className="h-4 w-4" /> Retake
                    </Button>
                    <Button
                      type="button"
                      onClick={() => {
                        setPendingPhoto(capturedPreview);
                        setCapturedPreview(null);
                        setCameraModalOpen(false);
                        setLastError(null);
                        if (capturedPreview.wasBrightened) {
                          toast({ title: "Photo brightened automatically for clearer reading." });
                        }
                      }}
                      className="rounded-xl gap-1.5 px-5"
                    >
                      <Check className="h-4 w-4" /> Attach to Chat
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setCameraFacing((f) => (f === "environment" ? "user" : "environment"))
                        }
                        className="rounded-xl gap-1.5"
                        disabled={!!cameraError}
                      >
                        <SwitchCamera className="h-4 w-4" /> Flip
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          stopCameraStream();
                          setCameraModalOpen(false);
                          fileInputRef.current?.click();
                        }}
                        className="rounded-xl gap-1.5"
                      >
                        <Upload className="h-4 w-4" /> Upload
                      </Button>
                    </div>
                    <Button
                      type="button"
                      onClick={handleCaptureFrame}
                      disabled={!cameraReady || !!cameraError}
                      className="rounded-xl gap-2 px-5"
                    >
                      <Camera className="h-4 w-4" /> Capture
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-size Photo Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-h-[90vh] max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={() => setLightboxImage(null)}
              className="absolute right-2 top-2 h-9 w-9 rounded-full shadow-lg"
              aria-label="Close photo preview"
            >
              <X className="h-4 w-4" />
            </Button>
            <img
              src={lightboxImage}
              alt="Full size study photo"
              className="max-h-[85vh] w-auto rounded-2xl bg-white object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function ChatBubble({
  message,
  index,
  isLast,
  streaming,
  imageState,
  savingToNotes,
  copied,
  onCopy,
  onRegenerate,
  onVisualize,
  onSaveToNotes,
  onImageClick,
}: {
  message: ChatMessage;
  index: number;
  isLast: boolean;
  streaming: boolean;
  imageState: { loading: boolean; imageUrl?: string } | undefined;
  savingToNotes: boolean | undefined;
  copied: boolean;
  onCopy: () => void;
  onRegenerate: () => void;
  onVisualize: () => void;
  onSaveToNotes: (imageUrl: string) => void;
  onImageClick: (url: string) => void;
}) {
  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";
  const isStreamingThis = streaming && isLast && isAssistant && message.content === "";
  const isJustText = isAssistant && message.content && !imageState?.imageUrl;

  // Collapsible outline for long assistant answers
  const outline = useMemo(
    () => (isAssistant ? extractOutline(message.content) : []),
    [isAssistant, message.content],
  );
  const [outlineOpen, setOutlineOpen] = useState(false);
  const showOutline = isAssistant && outline.length >= 2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={cn("flex items-end gap-2", isUser ? "justify-end" : "justify-start")}
      data-testid={`message-${message.role}-${index}`}
    >
      {isAssistant && (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm mb-0.5">
          <Bot className="h-3.5 w-3.5" />
        </div>
      )}
      <div
        className={cn(
          "max-w-[92%] sm:max-w-[84%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground rounded-br-sm shadow-sm"
            : "glass-card border-border rounded-bl-sm",
        )}
      >
        {isUser ? (
          <div className="space-y-2">
            {message.imageDataUrl && (
              <button
                type="button"
                onClick={() => onImageClick(message.imageDataUrl!)}
                className="block overflow-hidden rounded-xl border border-white/25 bg-white shadow-xs"
                title="Tap to view full photo"
              >
                <img
                  src={message.imageDataUrl}
                  alt="Study photo sent by student"
                  className="max-h-56 w-auto max-w-full object-contain"
                />
              </button>
            )}
            <p className="leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
          </div>
        ) : isStreamingThis ? (
          <div className="flex items-center gap-2.5 text-muted-foreground py-0.5">
            <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
            <span className="text-xs font-medium">Checking and thinking through your question…</span>
          </div>
        ) : message.content ? (
          <>
            {/* Collapsible outline for long answers */}
            {showOutline && (
              <div className="mb-3 rounded-lg border border-border/30 bg-muted/20 overflow-hidden">
                <button
                  onClick={() => setOutlineOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                  data-testid="button-toggle-outline"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <ListTree className="h-3 w-3" />
                    Outline · {outline.length} {outline.length === 1 ? "section" : "sections"}
                  </span>
                  {outlineOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                </button>
                <AnimatePresence initial={false}>
                  {outlineOpen && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="border-t border-border/30 px-3 py-2 space-y-1 overflow-hidden"
                    >
                      {outline.map((h, hi) => (
                        <li
                          key={hi}
                          className={cn(
                            "text-xs text-muted-foreground leading-snug",
                            h.level === 3 && "pl-4",
                          )}
                        >
                          <span className="text-primary mr-1.5">•</span>
                          {h.text}
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            )}

            <Markdown content={message.content} />

            {streaming && isLast && (
              <motion.span
                className="inline-block h-4 w-0.5 bg-primary ml-0.5 align-middle"
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.75, repeat: Infinity, ease: "easeInOut" }}
              />
            )}

            {/* Per-message action toolbar — visible on hover (always visible on touch) */}
            {!streaming && (
              <div className="mt-2.5 pt-2 border-t border-border/20 flex items-center gap-1 opacity-70 hover:opacity-100 transition-opacity">
                <ActionButton
                  icon={copied ? Check : Copy}
                  label={copied ? "Copied" : "Copy"}
                  onClick={onCopy}
                  testId={`button-copy-${index}`}
                />
                {isLast && (
                  <ActionButton
                    icon={RefreshCw}
                    label="Regenerate"
                    onClick={onRegenerate}
                    testId={`button-regenerate-${index}`}
                  />
                )}
                {!imageState?.imageUrl && (
                  <ActionButton
                    icon={imageState?.loading ? Loader2 : Image}
                    label={imageState?.loading ? "Generating…" : "Visualize"}
                    onClick={onVisualize}
                    disabled={!!imageState?.loading}
                    testId={`button-visualize-${index}`}
                  />
                )}
                {imageState?.imageUrl && (
                  <ActionButton
                    icon={savingToNotes ? Loader2 : BookmarkPlus}
                    label={savingToNotes ? "Saving…" : "Save to Notes"}
                    onClick={() => onSaveToNotes(imageState.imageUrl!)}
                    disabled={!!savingToNotes}
                    testId={`button-save-${index}`}
                  />
                )}
              </div>
            )}

            {/* Visualize image (when present) */}
            {imageState?.imageUrl && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="mt-3 overflow-hidden rounded-xl border border-border/40"
              >
                <img
                  src={imageState.imageUrl}
                  alt="visual explanation"
                  className="w-full rounded-xl"
                />
              </motion.div>
            )}
          </>
        ) : null}
      </div>
    </motion.div>
  );
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  testId,
}: {
  icon: typeof Copy;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  testId?: string;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium",
        "text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors",
        "disabled:opacity-50 disabled:cursor-not-allowed",
      )}
      data-testid={testId}
    >
      <Icon className={cn("h-3 w-3", Icon === Loader2 && "animate-spin")} />
      <span>{label}</span>
    </motion.button>
  );
}
