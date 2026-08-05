import { type Hono } from "hono";
import { type AppType, getClientIp } from "../middleware";
import {
  getAllDogs,
  incrementPageView,
  incrementContact,
  recordUniqueVisitor,
  getViewsForDateRange,
  getContactCount,
  getUniqueVisitorCountsForDateRange,
  registerPageLoad,
  clearPageLoads,
} from "../../lib/server/kv";

/**
 * Verifies a Google reCAPTCHA v2 token against the siteverify API.
 *
 * @param secret - The reCAPTCHA v2 secret key (Worker secret `RECAPTCHA_SECRET`).
 * @param token - The `g-recaptcha-response` token produced by the widget.
 * @param ip - Client IP, forwarded to Google as `remoteip` for extra scoring.
 * @returns `true` when Google confirms the token is valid.
 */
async function verifyRecaptcha(secret: string, token: string, ip: string): Promise<boolean> {
  const body = new URLSearchParams({ secret, response: token, remoteip: ip });
  const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

export function registerPublicStatsRoutes(app: Hono<AppType>): void {
  /** @endpoint GET /api/stats */
  app.get("/api/stats", async (c) => {
    const dogs = await getAllDogs(c.env.KV);
    return c.json({
      disponibili: dogs.filter((d) => d.status === "disponibile").length,
      adottati:    dogs.filter((d) => d.status === "adottato").length,
    });
  });

  /** @endpoint POST /api/stats/pageview */
  app.post("/api/stats/pageview", async (c) => {
    // Throttle page loads per IP. Once an IP loads the site more than the
    // permitted number of times in the window, stop recording stats and tell the
    // client to present a captcha. Tracking resumes after the captcha is solved
    // (POST /api/captcha/verify clears the counter).
    const ip = getClientIp(c);
    const limit = await registerPageLoad(c.env.KV, ip);
    if (!limit.allowed) {
      c.header("Retry-After", String(limit.retryAfterSeconds));
      return c.json({ captchaRequired: true, retryAfterSeconds: limit.retryAfterSeconds }, 429);
    }

    const { page, visitorId } = await c.req.json<{ page: string; visitorId?: string }>();
    const date = new Date().toISOString().slice(0, 10);
    await incrementPageView(c.env.KV, page, date);
    if (visitorId) await recordUniqueVisitor(c.env.KV, visitorId, date);
    return c.json({ ok: true });
  });

  /** @endpoint POST /api/captcha/verify
   *  Validates a reCAPTCHA v2 token and, on success, clears the caller's
   *  page-load rate-limit counter so they can keep browsing. */
  app.post("/api/captcha/verify", async (c) => {
    const secret = (c.env as { RECAPTCHA_SECRET?: string }).RECAPTCHA_SECRET;
    if (!secret) return c.json({ error: "Captcha non configurato" }, 503);

    const { token } = await c.req.json<{ token?: string }>();
    if (!token) return c.json({ error: "Token mancante" }, 400);

    const ip = getClientIp(c);
    const ok = await verifyRecaptcha(secret, token, ip);
    if (!ok) return c.json({ error: "Verifica captcha fallita" }, 400);

    await clearPageLoads(c.env.KV, ip);
    return c.json({ ok: true });
  });

  /** @endpoint POST /api/stats/contact */
  app.post("/api/stats/contact", async (c) => {
    const { dog_id } = await c.req.json<{ dog_id: string }>();
    await incrementContact(c.env.KV, dog_id);
    return c.json({ ok: true });
  });
}

export function registerPrivateStatsRoutes(router: Hono<AppType>): void {
  /** @endpoint GET /api/admin/stats?from=YYYY-MM-DD&to=YYYY-MM-DD */
  router.get("/api/admin/stats", async (c) => {
    const today = new Date().toISOString().slice(0, 10);
    const thirtyDaysAgo = new Date(Date.now() - 29 * 86_400_000).toISOString().slice(0, 10);
    const from = c.req.query("from") ?? thirtyDaysAgo;
    const to = c.req.query("to") ?? today;

    const [dogs, views, uniqueVisitors] = await Promise.all([
      getAllDogs(c.env.KV),
      getViewsForDateRange(c.env.KV, from, to),
      getUniqueVisitorCountsForDateRange(c.env.KV, from, to),
    ]);

    const ids = [...dogs.map((d) => d.id), "general"];
    const counts = await Promise.all(ids.map((id) => getContactCount(c.env.KV, id)));
    const contacts = Object.fromEntries(ids.map((id, i) => [id, counts[i]]));

    return c.json({ views, contacts, uniqueVisitors });
  });
}
