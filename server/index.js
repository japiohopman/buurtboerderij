import "dotenv/config";

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import express from "express";
import { fetchKitchenLocations, isSupabaseConfigured } from "./supabase-rest.js";

const isDevelopment = process.argv[2] === "dev";
const app = express();
const port = Number(process.env.PORT || 3000);
const accessPin = process.env.APP_ACCESS_PIN || "";
const sessionSecret = process.env.APP_SESSION_SECRET || "";
const configuredSessionHours = Number(process.env.APP_SESSION_HOURS || 12);
const sessionHours = Number.isFinite(configuredSessionHours)
  ? Math.min(24, Math.max(1, configuredSessionHours))
  : 12;
const sessionDurationMs = sessionHours * 60 * 60 * 1000;
const cookieName = "buurtboerderij_access";
const attemptsByIp = new Map();
const attemptWindowMs = 15 * 60 * 1000;
const maximumAttempts = 5;
const blockDurationMs = 15 * 60 * 1000;

if (!/^\d{4}$/.test(accessPin)) {
  throw new Error("APP_ACCESS_PIN must be exactly four digits. Copy .env.example to .env and set it.");
}

if (sessionSecret.length < 32) {
  throw new Error("APP_SESSION_SECRET must be at least 32 characters. Generate a random secret and set it in .env.");
}

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "4kb" }));

app.use((_request, response, next) => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("X-Frame-Options", "DENY");
  next();
});

function readCookie(request, name) {
  const cookieHeader = request.headers.cookie || "";
  const cookie = cookieHeader.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
}

function sign(value) {
  return crypto.createHmac("sha256", sessionSecret).update(value).digest("base64url");
}

function createSessionToken(expiresAt) {
  const payload = `${Date.now()}.${expiresAt}`;
  return `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`;
}

function hasValidSession(request) {
  try {
    const token = readCookie(request, cookieName);
    if (!token) return false;

    const [encodedPayload, suppliedSignature] = token.split(".");
    if (!encodedPayload || !suppliedSignature) return false;

    const payload = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const expectedSignature = Buffer.from(sign(payload));
    const actualSignature = Buffer.from(suppliedSignature);

    if (expectedSignature.length !== actualSignature.length) return false;
    if (!crypto.timingSafeEqual(expectedSignature, actualSignature)) return false;

    const [issuedAtText, expiresAtText] = payload.split(".");
    const issuedAt = Number(issuedAtText);
    const expiresAt = Number(expiresAtText);
    const now = Date.now();

    return Number.isFinite(issuedAt)
      && Number.isFinite(expiresAt)
      && issuedAt <= now
      && expiresAt > now
      && expiresAt - issuedAt <= sessionDurationMs;
  } catch {
    return false;
  }
}

function setSessionCookie(response) {
  const expiresAt = Date.now() + sessionDurationMs;
  response.cookie(cookieName, createSessionToken(expiresAt), {
    httpOnly: true,
    secure: !isDevelopment,
    sameSite: "lax",
    path: "/",
    maxAge: sessionDurationMs
  });
}

function pinMatches(candidate) {
  if (typeof candidate !== "string" || !/^\d{4}$/.test(candidate)) return false;
  const expected = Buffer.from(accessPin);
  const supplied = Buffer.from(candidate);
  return expected.length === supplied.length && crypto.timingSafeEqual(expected, supplied);
}

function getAttemptState(ipAddress, now) {
  const current = attemptsByIp.get(ipAddress);
  if (!current || now - current.windowStartedAt >= attemptWindowMs) {
    return { windowStartedAt: now, count: 0, blockedUntil: 0 };
  }
  return current;
}

app.get("/api/access/session", (request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.json({ authenticated: hasValidSession(request) });
});

app.post("/api/access/verify", (request, response) => {
  response.setHeader("Cache-Control", "no-store");
  const ipAddress = request.ip || "unknown";
  const now = Date.now();
  const attempt = getAttemptState(ipAddress, now);

  if (attempt.blockedUntil > now) {
    response.setHeader("Retry-After", String(Math.ceil((attempt.blockedUntil - now) / 1000)));
    return response.status(429).json({ error: "Te veel pogingen. Probeer het over 15 minuten opnieuw." });
  }

  if (pinMatches(request.body?.pin)) {
    attemptsByIp.delete(ipAddress);
    setSessionCookie(response);
    return response.json({ authenticated: true });
  }

  attempt.count += 1;
  if (attempt.count >= maximumAttempts) {
    attempt.blockedUntil = now + blockDurationMs;
    attemptsByIp.set(ipAddress, attempt);
    response.setHeader("Retry-After", String(Math.ceil(blockDurationMs / 1000)));
    return response.status(429).json({ error: "Te veel pogingen. Probeer het over 15 minuten opnieuw." });
  }

  attemptsByIp.set(ipAddress, attempt);
  return response.status(401).json({ error: "De code klopt niet. Probeer het opnieuw." });
});

app.get("/api/kitchen/locations", async (request, response) => {
  response.setHeader("Cache-Control", "no-store");

  if (!hasValidSession(request)) {
    return response.status(401).json({ error: "Voer eerst de toegangscode in." });
  }

  if (!isSupabaseConfigured()) {
    return response.status(503).json({
      error: "De databaseverbinding is nog niet ingesteld. Vul SUPABASE_URL en SUPABASE_SECRET_KEY in het serverbestand .env in."
    });
  }

  try {
    const locations = await fetchKitchenLocations();
    return response.json(locations);
  } catch (error) {
    const status = error?.name === "AbortError" || error?.name === "TimeoutError" ? 504 : 502;
    console.error("Keukeninventaris kon niet uit Supabase worden gelezen:", error?.message || "Onbekende fout");
    return response.status(status).json({
      error: status === 504
        ? "De database reageert te langzaam. Probeer het opnieuw."
        : "De keukeninventaris kon niet worden geladen. Controleer de databaseverbinding."
    });
  }
});

app.post("/api/access/logout", (_request, response) => {
  response.clearCookie(cookieName, {
    httpOnly: true,
    secure: !isDevelopment,
    sameSite: "lax",
    path: "/"
  });
  response.status(204).end();
});

if (isDevelopment) {
  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    configFile: path.resolve(process.cwd(), "vite.config.ts"),
    server: { middlewareMode: true },
    appType: "spa"
  });
  app.use(vite.middlewares);
} else {
  const distDirectory = path.resolve(process.cwd(), "dist");
  const indexFile = path.join(distDirectory, "index.html");

  if (!fs.existsSync(indexFile)) {
    throw new Error("The production build is missing. Run npm run build before npm start.");
  }

  app.use(express.static(distDirectory, {
    index: false,
    setHeaders(response, filePath) {
      if (filePath.endsWith("sw.js") || filePath.endsWith("index.html")) {
        response.setHeader("Cache-Control", "no-cache");
      }
    }
  }));

  app.use((request, response, next) => {
    if (request.method !== "GET" || request.path.startsWith("/api/")) return next();
    response.sendFile(indexFile);
  });
}

app.listen(port, "0.0.0.0", () => {
  console.log(`Buurtboerderij keukenapp draait op poort ${port}.`);
});
