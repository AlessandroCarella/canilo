import { Hono } from "hono";
import { getSiteConfig } from "../../config/site.config";
import { type AppType, requireAuth, getClientIp } from "./middleware";
import { bootstrapAuth, verifyPassword } from "./password";
import {
  getUserByUsername, saveSession, deleteSession,
  registerLoginAttempt, clearLoginAttempts,
  type SessionRecord,
} from "../lib/server/kv";
import { registerPublicDogRoutes, registerPrivateDogRoutes } from "./routes/dogs";
import { registerPublicBannerRoutes, registerPrivateBannerRoutes } from "./routes/banner";
import { registerPublicStatsRoutes, registerPrivateStatsRoutes } from "./routes/stats";
import { registerUserRoutes } from "./routes/users";
import { registerBackupRoute } from "./routes/backup";

const app = new Hono<AppType>();

let bootstrapped = false;

// ── Private router: requireAuth applied once for all protected mutations ───────
const privateRouter = new Hono<AppType>();
privateRouter.use("*", requireAuth);

// ── Public routes ──────────────────────────────────────────────────────────────

app.get("/api/", (c) => c.json({ name: "Cloudflare" }));
app.get("/api/config", (c) => c.json(getSiteConfig(c.env)));

/** @endpoint POST /api/auth/login */
app.post("/api/auth/login", async (c) => {
  if (!bootstrapped) { await bootstrapAuth(c.env.KV); bootstrapped = true; }

  // Throttle brute-force attempts per IP before touching credentials.
  const ip = getClientIp(c);
  const limit = await registerLoginAttempt(c.env.KV, ip);
  if (!limit.allowed) {
    const minutes = Math.ceil(limit.retryAfterSeconds / 60);
    c.header("Retry-After", String(limit.retryAfterSeconds));
    return c.json(
      { error: `Troppi tentativi di accesso. Riprova tra ${minutes} ${minutes === 1 ? "minuto" : "minuti"}.` },
      429
    );
  }

  const { username, password } = await c.req.json<{ username: string; password: string }>();
  const user = await getUserByUsername(c.env.KV, username);
  if (!user) return c.json({ error: "Credenziali non valide" }, 401);
  const valid = await verifyPassword(password, user.salt, user.passwordHash);
  if (!valid) return c.json({ error: "Credenziali non valide" }, 401);
  // Successful login: wipe the counter so earlier typos don't count against the user.
  await clearLoginAttempts(c.env.KV, ip);
  const token = crypto.randomUUID();
  const session: SessionRecord = { username, role: user.role, expiresAt: Date.now() + 86_400_000 };
  await saveSession(c.env.KV, token, session, 86_400);
  return c.json({ token, username, role: user.role });
});

/** @endpoint POST /api/auth/logout */
app.post("/api/auth/logout", async (c) => {
  const auth = c.req.header("Authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (token) await deleteSession(c.env.KV, token);
  return c.json({ ok: true });
});

/** @endpoint GET /api/auth/me */
app.get("/api/auth/me", requireAuth, (c) => c.json({ username: c.get("username"), role: c.get("role") }));

registerPublicDogRoutes(app);
registerPublicBannerRoutes(app);
registerPublicStatsRoutes(app);

/** @endpoint GET /r2/:key */
app.get("/r2/:key", async (c) => {
  const object = await c.env.MEDIA.get(c.req.param("key"));
  if (!object) return c.json({ error: "Not found" }, 404);
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  return new Response(object.body, { headers });
});

// ── Private routes (all protected by requireAuth via privateRouter.use) ────────

registerPrivateDogRoutes(privateRouter);
registerPrivateBannerRoutes(privateRouter);
registerPrivateStatsRoutes(privateRouter);
registerUserRoutes(privateRouter);
registerBackupRoute(privateRouter);

app.route("/", privateRouter);

// ── Catch-alls ─────────────────────────────────────────────────────────────────
app.all("/api/*", (c) => c.json({ error: "Not found" }, 404));  // §6.7: API 404 instead of redirect
app.all("*", (c) => c.redirect("/", 302));

export default app;
