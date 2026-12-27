import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  Send,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface LiveChatMessage {
  id: string;
  batchCode: string;
  senderName: string;
  senderEmail: string;
  text: string;
  createdAt: string;
}

interface PresenceMember {
  name: string;
  email: string;
}

type ConnectionState = "connecting" | "connected" | "reconnecting" | "disconnected";

interface LiveBatchChatProps {
  batchCode: string;
  batchName: string;
  userName: string;
  userEmail: string;
}

function getWsUrl(): string {
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${proto}//${window.location.host}/ws/classroom`;
}

function formatMessageTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export function LiveBatchChat({
  batchCode,
  batchName,
  userName,
  userEmail,
}: LiveBatchChatProps) {
  const [messages, setMessages] = useState<LiveChatMessage[]>([]);
  const [members, setMembers] = useState<PresenceMember[]>([]);
  const [status, setStatus] = useState<ConnectionState>("connecting");
  const [draft, setDraft] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const retriesRef = useRef(0);
  const unmountedRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const cleanCode = batchCode.trim().toUpperCase();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    if (!cleanCode) return;
    unmountedRef.current = false;
    setMessages([]);
    setMembers([]);
    setErrorMsg(null);
    retriesRef.current = 0;

    const connect = () => {
      if (unmountedRef.current) return;
      setStatus(retriesRef.current === 0 ? "connecting" : "reconnecting");

      let ws: WebSocket;
      try {
        ws = new WebSocket(getWsUrl());
      } catch {
        setStatus("disconnected");
        return;
      }
      wsRef.current = ws;

      ws.onopen = () => {
        retriesRef.current = 0;
        setStatus("connected");
        setErrorMsg(null);
        ws.send(
          JSON.stringify({
            type: "join",
            batchCode: cleanCode,
            userName: userName || "Student",
            userEmail: userEmail || "",
          }),
        );
      };

      ws.onmessage = (event) => {
        let data: Record<string, unknown>;
        try {
          data = JSON.parse(String(event.data)) as Record<string, unknown>;
        } catch {
          return;
        }

        if (data.type === "init") {
          const hist = Array.isArray(data.messages) ? (data.messages as LiveChatMessage[]) : [];
          const online = Array.isArray(data.members) ? (data.members as PresenceMember[]) : [];
          setMessages(hist);
          setMembers(online);
          return;
        }

        if (data.type === "presence") {
          const online = Array.isArray(data.members) ? (data.members as PresenceMember[]) : [];
          setMembers(online);
          return;
        }

        if (data.type === "message:created" && data.message) {
          const incoming = data.message as LiveChatMessage;
          setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) return prev;
            return [...prev, incoming];
          });
          return;
        }

        if (data.type === "error" && typeof data.message === "string") {
          setErrorMsg(data.message);
        }
      };

      ws.onclose = () => {
        if (unmountedRef.current) return;
        const delay = Math.min(8000, 800 * Math.pow(1.6, retriesRef.current));
        retriesRef.current += 1;
        setStatus("reconnecting");
        reconnectTimerRef.current = window.setTimeout(connect, delay);
      };

      ws.onerror = () => {
        setErrorMsg("Live chat reconnecting...");
      };
    };

    connect();

    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [cleanCode, userName, userEmail]);

  const sendMessage = () => {
    const text = draft.trim();
    if (!text || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const optimistic: LiveChatMessage = {
      id,
      batchCode: cleanCode,
      senderName: userName || "Student",
      senderEmail: userEmail || "",
      text,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => (prev.some((m) => m.id === id) ? prev : [...prev, optimistic]));
    setDraft("");

    wsRef.current.send(
      JSON.stringify({
        type: "chat",
        id,
        text,
      }),
    );
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Main Chat Panel */}
      <div className="flex h-[540px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm lg:col-span-8">
        {/* Room Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary shrink-0" />
              <h3 className="truncate text-sm font-bold font-display text-foreground">
                {batchName}
              </h3>
              <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                {cleanCode}
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Real-time WebSocket study room — open this exact batch code on another device or tab to chat live.
            </p>
          </div>

          <div
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
              status === "connected"
                ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                : status === "reconnecting" || status === "connecting"
                  ? "bg-amber-500/12 text-amber-700 dark:text-amber-400"
                  : "bg-red-500/12 text-red-700 dark:text-red-400",
            )}
          >
            {status === "connected" ? (
              <Wifi className="h-3 w-3" />
            ) : status === "disconnected" ? (
              <WifiOff className="h-3 w-3" />
            ) : (
              <Loader2 className="h-3 w-3 animate-spin" />
            )}
            <span className="capitalize">{status}</span>
          </div>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-background/40">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center space-y-2 px-4">
              <MessageSquare className="h-9 w-9 text-muted-foreground/35" />
              <p className="text-sm font-semibold text-foreground">
                No messages in {cleanCode} yet
              </p>
              <p className="text-xs text-muted-foreground max-w-sm">
                Start the study discussion — share past paper question numbers, formulas, or exam tips with everyone connected to batch <span className="font-mono font-bold text-primary">{cleanCode}</span>.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe =
                (userEmail && msg.senderEmail && msg.senderEmail.toLowerCase() === userEmail.toLowerCase()) ||
                (!userEmail && msg.senderName === userName);
              return (
                <div
                  key={msg.id}
                  className={cn("flex flex-col", isMe ? "items-end" : "items-start")}
                >
                  <div className="mb-1 flex items-center gap-1.5 px-1 text-[10.5px] text-muted-foreground">
                    <span className="font-semibold text-foreground/80">
                      {isMe ? "You" : msg.senderName}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums">{formatMessageTime(msg.createdAt)}</span>
                  </div>
                  <div
                    className={cn(
                      "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-sm",
                      isMe
                        ? "bg-primary text-white rounded-br-md"
                        : "bg-card border border-border/80 text-foreground rounded-bl-md",
                    )}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {errorMsg && (
          <div className="border-t border-amber-500/20 bg-amber-500/10 px-4 py-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
            {errorMsg}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex items-center gap-2 border-t border-border/70 bg-card p-3"
        >
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={
              status === "connected"
                ? `Message batch ${cleanCode} (e.g. "Let's solve 0625 Q4 together")...`
                : "Connecting to live study room..."
            }
            maxLength={1000}
            className="rounded-xl"
            disabled={status !== "connected"}
          />
          <Button
            type="submit"
            disabled={status !== "connected" || !draft.trim()}
            className="rounded-xl gap-1.5 shrink-0"
          >
            <Send className="h-4 w-4" />
            Send
          </Button>
        </form>
      </div>

      {/* Live Presence Sidebar */}
      <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm lg:col-span-4 space-y-4 h-fit">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold font-display text-foreground">
            <Users className="h-4 w-4 text-primary" />
            <span>Online in Batch</span>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {members.length} online
          </span>
        </div>

        <div className="space-y-2">
          {members.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Waiting for classmates to join {cleanCode}...
            </p>
          ) : (
            members.map((m) => (
              <div
                key={`${m.email}-${m.name}`}
                className="flex items-center gap-2.5 rounded-xl border border-border/60 bg-background/70 px-3 py-2"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold text-foreground">{m.name}</div>
                  {m.email && (
                    <div className="truncate text-[10.5px] text-muted-foreground">{m.email}</div>
                  )}
                </div>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/[0.06] p-3 text-[11.5px] text-foreground/85 leading-relaxed">
          <strong>Study Group Tips:</strong> Share your batch code{" "}
          <span className="font-mono font-bold text-primary">{cleanCode}</span> with classmates so they join this exact live room. Messages are broadcast in real time through the TheStandardStudy WebSocket server.
        </div>
      </div>
    </div>
  );
}
