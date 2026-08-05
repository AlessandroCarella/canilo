import { type Context, type MiddlewareHandler } from "hono";
import { getSession, deleteSession, registerRateLimit } from "../lib/server/kv";
import type { Role } from "../shared/types";

export type Variables = { username: string; role: Role };
export type AppType = { Bindings: Env; Variables: Variables };

/** Best-effort client IP for rate limiting. `CF-Connecting-IP` is always set
 *  behind Cloudflare; the fallbacks only matter in local dev. */
export function getClientIp(c: Context<AppType>): string {
  return (
    c.req.header("CF-Connecting-IP") ??
    c.req.header("X-Forwarded-For")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export const requireAuth: MiddlewareHandler<AppType> = async (c, next) => {
  const auth = c.req.header("Authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return c.json({ error: "Non autenticato" }, 401);

  const session = await getSession(c.env.KV, token);
  if (!session) return c.json({ error: "Sessione non valida" }, 401);
  if (Date.now() > session.expiresAt) {
    await deleteSession(c.env.KV, token);
    return c.json({ error: "Sessione scaduta" }, 401);
  }

  c.set("username", session.username);
  // Role is read from the session record, not from the user record on every request.
  // Sessions live up to 24 h (see index.ts SESSION_TTL_S). A role change (e.g. admin
  // → user demotion) takes effect only when the old session expires or is deleted.
  c.set("role", session.role);
  await next();
};

export const requireAdmin: MiddlewareHandler<AppType> = async (c, next) => {
  if (c.get("role") !== "admin") return c.json({ error: "Accesso negato" }, 403);
  await next();
};

/** Configuration for a {@link rateLimit} middleware instance. */
export interface RateLimitOptions {
  /** Bucket namespace, used to build the KV key `rl:${name}:${ip}`. */
  name: string;
  /** Maximum requests permitted per IP within one window. */
  max: number;
  /** Length of the fixed window, in seconds. */
  windowS: number;
  /** Italian message returned in the 429 JSON body when blocked. */
  message: string;
}

/**
 * Builds a per-IP fixed-window rate-limiting middleware.
 *
 * Derives the client IP via {@link getClientIp}, keys a bucket as
 * `rl:${name}:${ip}`, and counts requests through {@link registerRateLimit}.
 * When the limit is exceeded it responds `429` with a `Retry-After` header and
 * a JSON body `{ error: message }`; otherwise it calls `next()`.
 */
export function rateLimit({ name, max, windowS, message }: RateLimitOptions): MiddlewareHandler<AppType> {
  return async (c, next) => {
    const ip = getClientIp(c);
    const limit = await registerRateLimit(c.env.KV, `rl:${name}:${ip}`, max, windowS);
    if (!limit.allowed) {
      c.header("Retry-After", String(limit.retryAfterSeconds));
      return c.json({ error: message }, 429);
    }
    await next();
  };
}
