import type { Server as HttpServer } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { logger } from "./logger";

export interface ClassroomChatMessage {
  id: string;
  batchCode: string;
  senderName: string;
  senderEmail: string;
  text: string;
  createdAt: string;
}

interface RoomClient {
  ws: WebSocket;
  batchCode: string;
  userName: string;
  userEmail: string;
}

const MAX_HISTORY_PER_ROOM = 100;
const MAX_MESSAGE_LENGTH = 1000;

// Server-authoritative room history & connected presence
const roomMessages = new Map<string, ClassroomChatMessage[]>();
const roomClients = new Map<string, Set<RoomClient>>();

function sanitizeBatchCode(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24);
}

function getPresenceList(batchCode: string) {
  const clients = roomClients.get(batchCode);
  if (!clients) return [];
  const seen = new Map<string, { name: string; email: string }>();
  for (const c of clients) {
    const key = `${c.userEmail || c.userName}`.toLowerCase();
    if (!seen.has(key)) seen.set(key, { name: c.userName, email: c.userEmail });
  }
  return Array.from(seen.values());
}

function broadcast(batchCode: string, payload: unknown) {
  const clients = roomClients.get(batchCode);
  if (!clients) return;
  const serialized = JSON.stringify(payload);
  for (const client of clients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(serialized);
    }
  }
}

export function attachClassroomWebSocket(server: HttpServer) {
  const wss = new WebSocketServer({ server, path: "/ws/classroom" });

  wss.on("connection", (ws) => {
    let activeClient: RoomClient | null = null;

    const leaveCurrentRoom = () => {
      if (!activeClient) return;
      const set = roomClients.get(activeClient.batchCode);
      if (set) {
        set.delete(activeClient);
        if (set.size === 0) {
          roomClients.delete(activeClient.batchCode);
        } else {
          broadcast(activeClient.batchCode, {
            type: "presence",
            batchCode: activeClient.batchCode,
            members: getPresenceList(activeClient.batchCode),
          });
        }
      }
      activeClient = null;
    };

    ws.on("message", (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString()) as Record<string, unknown>;
      } catch {
        return;
      }

      if (msg.type === "join") {
        const batchCode = sanitizeBatchCode(msg.batchCode);
        if (!batchCode) {
          ws.send(JSON.stringify({ type: "error", message: "Invalid batch code" }));
          return;
        }
        leaveCurrentRoom();

        const userName =
          typeof msg.userName === "string" && msg.userName.trim()
            ? msg.userName.trim().slice(0, 60)
            : "Student";
        const userEmail =
          typeof msg.userEmail === "string" ? msg.userEmail.trim().slice(0, 120) : "";

        activeClient = { ws, batchCode, userName, userEmail };
        if (!roomClients.has(batchCode)) roomClients.set(batchCode, new Set());
        roomClients.get(batchCode)!.add(activeClient);

        const history = roomMessages.get(batchCode) ?? [];
        ws.send(
          JSON.stringify({
            type: "init",
            batchCode,
            messages: history,
            members: getPresenceList(batchCode),
          }),
        );
        broadcast(batchCode, {
          type: "presence",
          batchCode,
          members: getPresenceList(batchCode),
        });
        return;
      }

      if (msg.type === "chat") {
        if (!activeClient) {
          ws.send(JSON.stringify({ type: "error", message: "Join a classroom batch first" }));
          return;
        }
        const text = typeof msg.text === "string" ? msg.text.trim().slice(0, MAX_MESSAGE_LENGTH) : "";
        if (!text) return;

        // Idempotent ID support so reconnect retries never duplicate messages
        const clientMsgId =
          typeof msg.id === "string" && msg.id.trim()
            ? msg.id.trim().slice(0, 80)
            : `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        const existing = roomMessages.get(activeClient.batchCode) ?? [];
        if (existing.some((m) => m.id === clientMsgId)) return;

        const record: ClassroomChatMessage = {
          id: clientMsgId,
          batchCode: activeClient.batchCode,
          senderName: activeClient.userName,
          senderEmail: activeClient.userEmail,
          text,
          createdAt: new Date().toISOString(),
        };

        const next = [...existing, record].slice(-MAX_HISTORY_PER_ROOM);
        roomMessages.set(activeClient.batchCode, next);

        broadcast(activeClient.batchCode, {
          type: "message:created",
          batchCode: activeClient.batchCode,
          message: record,
        });
        return;
      }
    });

    ws.on("close", leaveCurrentRoom);
    ws.on("error", leaveCurrentRoom);
  });

  logger.info("[AI Studio] Real-time classroom WebSocket attached at /ws/classroom");
  return wss;
}
