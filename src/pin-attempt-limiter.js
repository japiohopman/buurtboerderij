import { DurableObject } from "cloudflare:workers";

const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAXIMUM_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 15 * 60 * 1000;

export class PinAttemptLimiter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);

    // Keep only short-lived HMAC client keys and failed-attempt state; no raw IP, PIN or session data is stored.
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS pin_attempts (
        client_key TEXT PRIMARY KEY,
        window_started_at INTEGER NOT NULL,
        attempts INTEGER NOT NULL,
        blocked_until INTEGER NOT NULL DEFAULT 0
      )
    `);
    ctx.storage.sql.exec(
      "CREATE INDEX IF NOT EXISTS pin_attempts_window_idx ON pin_attempts(window_started_at)"
    );
  }

  async checkAttempt(clientKey, pinIsValid) {
    const normalizedClientKey = typeof clientKey === "string" && clientKey.trim()
      ? clientKey.slice(0, 128)
      : "unknown";
    const now = Date.now();

    // Remove expired rows opportunistically so old client addresses do not accumulate.
    this.ctx.storage.sql.exec(
      "DELETE FROM pin_attempts WHERE window_started_at <= ? AND blocked_until <= ?",
      now - ATTEMPT_WINDOW_MS,
      now
    );

    const rows = this.ctx.storage.sql.exec(
      "SELECT window_started_at, attempts, blocked_until FROM pin_attempts WHERE client_key = ?",
      normalizedClientKey
    ).toArray();
    const current = rows[0] || null;

    if (current && current.blocked_until > now) {
      return {
        status: "locked",
        retryAfterSeconds: Math.ceil((current.blocked_until - now) / 1000)
      };
    }

    if (pinIsValid) {
      this.ctx.storage.sql.exec("DELETE FROM pin_attempts WHERE client_key = ?", normalizedClientKey);
      await this.scheduleNextCleanup();
      return { status: "success" };
    }

    const windowIsCurrent = current && now - current.window_started_at < ATTEMPT_WINDOW_MS;
    const windowStartedAt = windowIsCurrent ? current.window_started_at : now;
    const attempts = windowIsCurrent ? current.attempts + 1 : 1;
    const blockedUntil = attempts >= MAXIMUM_ATTEMPTS ? now + BLOCK_DURATION_MS : 0;

    this.ctx.storage.sql.exec(
      `INSERT INTO pin_attempts (client_key, window_started_at, attempts, blocked_until)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(client_key) DO UPDATE SET
         window_started_at = excluded.window_started_at,
         attempts = excluded.attempts,
         blocked_until = excluded.blocked_until`,
      normalizedClientKey,
      windowStartedAt,
      attempts,
      blockedUntil
    );

    await this.scheduleNextCleanup();

    return blockedUntil > now
      ? { status: "locked", retryAfterSeconds: Math.ceil(BLOCK_DURATION_MS / 1000) }
      : { status: "invalid" };
  }

  async scheduleNextCleanup() {
    const nextCleanupAt = this.ctx.storage.sql.exec(
      `SELECT MIN(
         CASE
           WHEN blocked_until > ? THEN blocked_until
           ELSE window_started_at + ?
         END
       ) AS next_cleanup_at
       FROM pin_attempts`,
      Date.now(),
      ATTEMPT_WINDOW_MS
    ).toArray()[0]?.next_cleanup_at;

    if (typeof nextCleanupAt === "number") {
      await this.ctx.storage.setAlarm(nextCleanupAt);
    } else {
      await this.ctx.storage.deleteAlarm();
    }
  }

  async alarm() {
    const now = Date.now();

    // Remove expired counting windows and lockouts. A lockout is retained
    // through its full block duration even after the original window expires.
    this.ctx.storage.sql.exec(
      `DELETE FROM pin_attempts
       WHERE (blocked_until > 0 AND blocked_until <= ?)
          OR (blocked_until = 0 AND window_started_at + ? <= ?)`,
      now,
      ATTEMPT_WINDOW_MS,
      now
    );

    await this.scheduleNextCleanup();
  }
}
