import fs from "node:fs";
import path from "node:path";
import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";
import router from "./routes";
import { logger } from "./lib/logger";

const app: Express = express();

app.use(
  (pinoHttp as any)({
    logger,
    serializers: {
      req(req: any) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res: any) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

app.use(cors({
  credentials: true,
  origin: (origin, cb) => {
    const allow = (process.env.APP_ORIGIN || "http://localhost:3000,http://localhost:5173")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!origin) return cb(null, true);
    if (allow.includes(origin)) return cb(null, true);
    try {
      const u = new URL(origin);
      if (
        u.hostname === "localhost" ||
        u.hostname === "127.0.0.1" ||
        u.hostname.endsWith(".run.app") ||
        u.hostname.endsWith(".web.app") ||
        u.hostname.endsWith(".firebaseapp.com")
      ) {
        return cb(null, true);
      }
    } catch {
      // ignore invalid origin
    }
    return cb(null, false);
  },
}));
app.use("/api/gemini", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  next();
});
app.use(
  express.json({
    limit: "10mb",
    verify: (req, _res, buf) => {
      if (req.url?.startsWith("/api/webhooks/whop")) {
        (req as { rawBody?: Buffer }).rawBody = Buffer.from(buf);
      }
    },
  }),
);
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

const hasClerkKeys = Boolean(
  process.env.CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY,
);

if (hasClerkKeys) {
  app.use(
    clerkMiddleware((req: any) => ({
      publishableKey: publishableKeyFromHost(
        getClerkProxyHost(req) ?? "",
        process.env.CLERK_PUBLISHABLE_KEY,
      ),
    })),
  );
} else {
  logger.warn(
    "[AI Studio] CLERK_PUBLISHABLE_KEY / CLERK_SECRET_KEY not set — Clerk middleware bypassed.",
  );
}

app.use("/api", router);

// Serve built React SPA frontend from artifacts/learnmate/dist/public
const candidateDistDirs = [
  path.resolve(process.cwd(), "artifacts/learnmate/dist/public"),
  path.resolve(__dirname, "../../learnmate/dist/public"),
  path.resolve(__dirname, "../learnmate/dist/public"),
];
const frontendDistDir = candidateDistDirs.find((dir) => fs.existsSync(dir));

if (frontendDistDir) {
  app.use(express.static(frontendDistDir, { redirect: false }));
  app.get(/.*/, (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(frontendDistDir, "index.html"));
  });
} else {
  logger.warn(
    { candidateDistDirs },
    "[AI Studio] Frontend dist directory not found — run frontend build first.",
  );
}

// Global error handler — logs full context server-side and returns clean JSON
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    const status =
      typeof err?.status === "number" && err.status >= 400 && err.status < 600
        ? err.status
        : typeof err?.statusCode === "number" && err.statusCode >= 400 && err.statusCode < 600
          ? err.statusCode
          : 500;

    logger.error(
      {
        err: {
          name: err?.name,
          code: err?.code,
          message: err?.message,
        },
        method: req.method,
        path: req.originalUrl?.split("?")[0] ?? req.path,
        status,
      },
      "Unhandled Express request error",
    );

    if (res.headersSent) return;
    res.status(status).json({
      error:
        status >= 500
          ? "Something went wrong on our server. Please try again in a moment."
          : err?.message || "Request could not be processed.",
    });
  },
);

export default app;
