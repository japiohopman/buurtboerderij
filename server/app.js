import crypto from "node:crypto";
import express from "express";
import { createSupabaseRest } from "./supabase-rest.js";

const cookieName = "buurtboerderij_access";
const attemptWindowMs = 15 * 60 * 1000;
const maximumAttempts = 5;
const blockDurationMs = 15 * 60 * 1000;

export function createKitchenApp(configuration = {}, {
  isDevelopment = false,
  requireDurablePinLimiter = false
} = {}) {
  // Read configuration values when a request uses them. Cloudflare may reuse
  // a warm isolate after a binding-only deploy, so derived secrets and clients
  // must not be captured as immutable module/app-level values.
  const getAccessPin = () => String(configuration.APP_ACCESS_PIN || "");
  const getSessionSecret = () => {
    const secret = String(configuration.APP_SESSION_SECRET || "");
    if (secret.length < 32) {
      throw new Error("APP_SESSION_SECRET must be at least 32 characters.");
    }
    return secret;
  };
  const getPinLimiterSecret = () => String(configuration.APP_PIN_LIMITER_SECRET || "");
  const getSessionDurationMs = () => {
    const configuredSessionHours = Number(configuration.APP_SESSION_HOURS || 12);
    const sessionHours = Number.isFinite(configuredSessionHours)
      ? Math.min(24, Math.max(1, configuredSessionHours))
      : 12;
    return sessionHours * 60 * 60 * 1000;
  };
  const supabase = createSupabaseRest(configuration);
  const {
    clearKitchenBoard,
    createKitchenBoardItem,
    deleteKitchenBoardItem,
    fetchKitchenBoard,
    fetchKitchenLocations,
    isSupabaseConfigured,
    updateKitchenBoardItemStatus
  } = supabase;

  if (!/^\d{4}$/.test(getAccessPin())) {
    throw new Error("APP_ACCESS_PIN must be exactly four digits. Set it in the server environment.");
  }

  if (getSessionSecret().length < 32) {
    throw new Error("APP_SESSION_SECRET must be at least 32 characters. Generate a random secret and set it in the server environment.");
  }

  // Keep the Durable Object namespace and limiter key secret as live bindings.
  // Create the Durable Object stub only inside the PIN request handler.
  if (requireDurablePinLimiter && typeof configuration.PIN_ATTEMPT_LIMITER?.getByName !== "function") {
    throw new Error("The PIN_ATTEMPT_LIMITER Durable Object binding is required in the Cloudflare Worker.");
  }

  if (requireDurablePinLimiter && getPinLimiterSecret().length < 32) {
    throw new Error("APP_PIN_LIMITER_SECRET must be at least 32 characters for the Cloudflare PIN limiter.");
  }

  // Node development keeps the same five-attempt behavior locally.
  // Cloudflare production uses the durable SQLite-backed limiter above.
  const attemptsByIp = new Map();
  const app = express();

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

  function signSession(value) {
    return crypto.createHmac("sha256", getSessionSecret()).update(value).digest("base64url");
  }

  function signPinLimiterKey(value) {
    return crypto.createHmac("sha256", getPinLimiterSecret()).update(value).digest("base64url");
  }

  function createSessionToken(expiresAt) {
    const payload = `${Date.now()}.${expiresAt}`;
    return `${Buffer.from(payload).toString("base64url")}.${signSession(payload)}`;
  }

  function hasValidSession(request) {
    try {
      const token = readCookie(request, cookieName);
      if (!token) return false;

      const [encodedPayload, suppliedSignature] = token.split(".");
      if (!encodedPayload || !suppliedSignature) return false;

      const payload = Buffer.from(encodedPayload, "base64url").toString("utf8");
      const expectedSignature = Buffer.from(signSession(payload));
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
        && expiresAt - issuedAt <= getSessionDurationMs();
    } catch {
      return false;
    }
  }

  function setSessionCookie(response) {
    const sessionDurationMs = getSessionDurationMs();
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
    const expected = Buffer.from(getAccessPin());
    const supplied = Buffer.from(candidate);
    return expected.length === supplied.length && crypto.timingSafeEqual(expected, supplied);
  }

  function checkInMemoryAttempt(ipAddress, pinIsValid) {
    const now = Date.now();
    const current = attemptsByIp.get(ipAddress);

    // Check an active lock before resetting an expired counting window.
    // The lock can legitimately outlive the 15-minute attempt window.
    if (current?.blockedUntil > now) {
      return {
        status: "locked",
        retryAfterSeconds: Math.ceil((current.blockedUntil - now) / 1000)
      };
    }

    const attempt = !current || now - current.windowStartedAt >= attemptWindowMs
      ? { windowStartedAt: now, count: 0, blockedUntil: 0 }
      : current;

    if (pinIsValid) {
      attemptsByIp.delete(ipAddress);
      return { status: "success" };
    }

    attempt.count += 1;
    if (attempt.count >= maximumAttempts) {
      attempt.blockedUntil = now + blockDurationMs;
      attemptsByIp.set(ipAddress, attempt);
      return { status: "locked", retryAfterSeconds: Math.ceil(blockDurationMs / 1000) };
    }

    attemptsByIp.set(ipAddress, attempt);
    return { status: "invalid" };
  }

  async function checkPinAttempt(request, candidate) {
    const pinIsValid = pinMatches(candidate);
    const limiterNamespace = configuration.PIN_ATTEMPT_LIMITER;

    if (typeof limiterNamespace?.getByName !== "function") {
      if (requireDurablePinLimiter) return { status: "unavailable" };
      const ipAddress = request.ip || "unknown";
      return checkInMemoryAttempt(ipAddress, pinIsValid);
    }

    try {
      const limiterSecret = getPinLimiterSecret();
      if (limiterSecret.length < 32) {
        console.error("PIN rate limiter unavailable: APP_PIN_LIMITER_SECRET is missing or too short.");
        return { status: "unavailable" };
      }

      // Create the Durable Object stub and read its namespace inside the request.
      const durablePinLimiter = limiterNamespace.getByName("buurtboerderij-pin-attempts");
      const ipAddress = request.get("cf-connecting-ip") || request.ip || "unknown";

      // Use a dedicated stable secret so rotating the session key does not reset
      // active PIN lockouts. The Durable Object never stores the raw IP address.
      return await durablePinLimiter.checkAttempt(signPinLimiterKey(ipAddress), pinIsValid);
    } catch (error) {
      console.error("PIN rate limiter unavailable:", error?.message || "Unknown error");
      return { status: "unavailable" };
    }
  }

  function requireKitchenSession(request, response) {
    if (hasValidSession(request)) return true;
    response.status(401).json({ error: "Voer eerst de toegangscode in." });
    return false;
  }

  function sendKitchenDatabaseError(response, error, action) {
    const isTimeout = error?.name === "AbortError" || error?.name === "TimeoutError";
    console.error("Keukenbord " + action + " mislukt:", error?.message || "Onbekende fout");
    response.status(isTimeout ? 504 : 502).json({
      error: isTimeout
        ? "De database reageert te langzaam. Probeer het opnieuw."
        : "Het keukenbord kon niet worden bijgewerkt. Controleer de databaseverbinding."
    });
  }

  function isValidBoardItemId(value) {
    return typeof value === "string"
      && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  }

  app.get("/api/access/session", (request, response) => {
    response.setHeader("Cache-Control", "no-store");
    response.json({ authenticated: hasValidSession(request) });
  });

  app.post("/api/access/verify", async (request, response) => {
    response.setHeader("Cache-Control", "no-store");
    const result = await checkPinAttempt(request, request.body?.pin);

    if (result.status === "unavailable") {
      return response.status(503).json({
        error: "De toegangscodecontrole is tijdelijk niet beschikbaar. Probeer het opnieuw."
      });
    }

    if (result.status === "locked") {
      const retryAfter = Math.max(1, Number(result.retryAfterSeconds) || 1);
      response.setHeader("Retry-After", String(retryAfter));
      return response.status(429).json({
        error: "Te veel pogingen. Probeer het over 15 minuten opnieuw."
      });
    }

    if (result.status !== "success") {
      return response.status(401).json({ error: "De code klopt niet. Probeer het opnieuw." });
    }

    setSessionCookie(response);
    return response.json({ authenticated: true });
  });

  app.get("/api/kitchen/locations", async (request, response) => {
    response.setHeader("Cache-Control", "no-store");

    if (!requireKitchenSession(request, response)) return;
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

  app.get("/api/kitchen/board", async (request, response) => {
    response.setHeader("Cache-Control", "no-store");
    if (!requireKitchenSession(request, response)) return;
    if (!isSupabaseConfigured()) {
      return response.status(503).json({ error: "De databaseverbinding is nog niet ingesteld." });
    }

    try {
      const items = await fetchKitchenBoard();
      return response.json({ items });
    } catch (error) {
      return sendKitchenDatabaseError(response, error, "laden");
    }
  });

  app.post("/api/kitchen/board", async (request, response) => {
    response.setHeader("Cache-Control", "no-store");
    if (!requireKitchenSession(request, response)) return;
    if (!isSupabaseConfigured()) {
      return response.status(503).json({ error: "De databaseverbinding is nog niet ingesteld." });
    }

    const itemType = request.body?.item_type;
    const title = typeof request.body?.title === "string" ? request.body.title.trim() : "";
    const description = typeof request.body?.description === "string"
      ? request.body.description.trim()
      : null;

    if (!["task", "low_stock"].includes(itemType)) {
      return response.status(400).json({ error: "Kies een taak of een product dat bijna op is." });
    }
    if (!title || title.length > 160) {
      return response.status(400).json({ error: "Vul een omschrijving in van maximaal 160 tekens." });
    }
    if (description && description.length > 600) {
      return response.status(400).json({ error: "De extra toelichting mag maximaal 600 tekens bevatten." });
    }

    try {
      const item = await createKitchenBoardItem({ itemType, title, description });
      return response.status(201).json({ item });
    } catch (error) {
      return sendKitchenDatabaseError(response, error, "toevoegen");
    }
  });

  app.patch("/api/kitchen/board/:id", async (request, response) => {
    response.setHeader("Cache-Control", "no-store");
    if (!requireKitchenSession(request, response)) return;
    if (!isSupabaseConfigured()) {
      return response.status(503).json({ error: "De databaseverbinding is nog niet ingesteld." });
    }
    if (!isValidBoardItemId(request.params.id)) {
      return response.status(400).json({ error: "Ongeldige keukenbordregel." });
    }

    const itemStatus = request.body?.item_status;
    if (!["open", "in_progress", "done"].includes(itemStatus)) {
      return response.status(400).json({ error: "Ongeldige taakstatus." });
    }

    try {
      const item = await updateKitchenBoardItemStatus(request.params.id, itemStatus);
      return response.json({ item });
    } catch (error) {
      return sendKitchenDatabaseError(response, error, "bijwerken");
    }
  });

  app.delete("/api/kitchen/board/:id", async (request, response) => {
    response.setHeader("Cache-Control", "no-store");
    if (!requireKitchenSession(request, response)) return;
    if (!isSupabaseConfigured()) {
      return response.status(503).json({ error: "De databaseverbinding is nog niet ingesteld." });
    }
    if (!isValidBoardItemId(request.params.id)) {
      return response.status(400).json({ error: "Ongeldige keukenbordregel." });
    }

    try {
      await deleteKitchenBoardItem(request.params.id);
      return response.status(204).end();
    } catch (error) {
      return sendKitchenDatabaseError(response, error, "verwijderen");
    }
  });

  app.delete("/api/kitchen/board", async (request, response) => {
    response.setHeader("Cache-Control", "no-store");
    if (!requireKitchenSession(request, response)) return;
    if (!isSupabaseConfigured()) {
      return response.status(503).json({ error: "De databaseverbinding is nog niet ingesteld." });
    }
    if (request.body?.confirm !== true) {
      return response.status(400).json({ error: "Bevestig eerst dat het hele keukenbord gewist mag worden." });
    }

    try {
      await clearKitchenBoard();
      return response.status(204).end();
    } catch (error) {
      return sendKitchenDatabaseError(response, error, "wissen");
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

  return app;
}
