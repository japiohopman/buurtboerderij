import { DurableObject } from "cloudflare:workers";

const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAXIMUM_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 15 * 60 * 1000;

export class PinAttemptLimiter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);

    // Keep only short-lived failed-attempt state; no PIN or session data is stored.
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS pin_attempts (
        ip_address TEXT PRIMARY KEY,
        window_started_at INTEGER NOT NULL,
        attempts INTEGER NOT NULL,
        blocked_until INTEGER NOT NULL DEFAULT 0
      )
    `);
    ctx.storage.sql.exec(
      "CREATE INDEX IF NOT EXISTS pin_attempts_window_idx ON pin_attempts(window_started_at)"
    );
  }

  async checkAttempt(ipAddress, pinIsValid) {
    const clientKey = typeof ipAddress === "string" && ipAddress.trim()
      ? ipAddress.slice(0, 128)
      : "unknown";
    const now = Date.now();

    // Remove expired rows opportunistically so old client addresses do not accumulate.
    this.ctx.storage.sql.exec(
      "DELETE FROM pin_attempts WHERE window_started_at <= ? AND blocked_until <= ?",
      now - ATTEMPT_WINDOW_MS,
      now
    );

    const rows = this.ctx.storage.sql.exec(
      "SELECT window_started_at, attempts, blocked_until FROM pin_attempts WHERE ip_address = ?",
      clientKey
    ).toArray();
    const current = rows[0] || null;

    if (current && current.blocked_until > now) {
      return {
        status: "locked",
        retryAfterSeconds: Math.ceil((current.blocked_until - now) / 1000)
      };
    }

    if (pinIsValid) {
      this.ctx.storage.sql.exec("DELETE FROM pin_attempts WHERE ip_address = ?", clientKey);
      return { status: "success" };
    }

    const windowIsCurrent = current && now - current.window_started_at < ATTEMPT_WINDOW_MS;
    const windowStartedAt = windowIsCurrent ? current.window_started_at : now;
    const attempts = windowIsCurrent ? current.attempts + 1 : 1;
    const blockedUntil = attempts >= MAXIMUM_ATTEMPTS ? now + BLOCK_DURATION_MS : 0;

    this.ctx.storage.sql.exec(
      `INSERT INTO pin_attempts (ip_address, window_started_at, attempts, blocked_until)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(ip_address) DO UPDATE SET
         window_started_at = excluded.window_started_at,
         attempts = excluded.attempts,
         blocked_until = excluded.blocked_until`,
      clientKey,
      windowStartedAt,
      attempts,
      blockedUntil
    );

    return blockedUntil > now
      ? { status: "locked", retryAfterSeconds: Math.ceil(BLOCK_DURATION_MS / 1000) }
      : { status: "invalid" };
  }
}
