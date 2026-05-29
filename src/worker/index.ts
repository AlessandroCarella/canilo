import { Hono, type MiddlewareHandler } from "hono";
import { zipSync, strToU8 } from "fflate";
import {
  getAllDogs,
  getDogById,
  saveDog,
  deleteDog,
  getBanner,
  saveBanner,
  incrementPageView,
  incrementContact,
  getViewsForDateRange,
  getContactCount,
  getUserByUsername,
  saveAuthUser,
  deleteAuthUser,
  listUsernames,
  getSession,
  saveSession,
  deleteSession,
  type SessionRecord,
} from "../lib/kv";
import type { Dog, Banner } from "../lib/kv";
import { getSiteConfig } from "../../config/site.config";

// ---------------------------------------------------------------------------
// Password helpers (Web Crypto / PBKDF2)
// ---------------------------------------------------------------------------

async function generateSalt(): Promise<string> {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(salt), iterations: 100_000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

async function verifyPassword(password: string, salt: string, expectedHash: string): Promise<boolean> {
  return (await hashPassword(password, salt)) === expectedHash;
}

/** Seed the admin/admin account if no users exist yet. */
async function bootstrapAuth(kv: KVNamespace): Promise<void> {
  const users = await listUsernames(kv);
  if (users.length === 0) {
    const salt = await generateSalt();
    const hash = await hashPassword("admin", salt);
    await saveAuthUser(kv, { username: "admin", passwordHash: hash, salt });
  }
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

type Variables = { username: string };
type AppType = { Bindings: Env; Variables: Variables };

const app = new Hono<AppType>();

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

const requireAuth: MiddlewareHandler<AppType> = async (c, next) => {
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
  await next();
};

const requireAdmin: MiddlewareHandler<AppType> = async (c, next) => {
  if (c.get("username") !== "admin") return c.json({ error: "Accesso negato" }, 403);
  await next();
};

// ---------------------------------------------------------------------------
// Auth routes
// ---------------------------------------------------------------------------

/** Health-check endpoint. */
app.get("/api/", (c) => c.json({ name: "Cloudflare" }));

/**
 * Returns the shelter's public display configuration.
 * @endpoint GET /api/config
 */
app.get("/api/config", (c) => c.json(getSiteConfig(c.env)));

/**
 * Authenticates a user and returns a session token. Seeds admin/admin on
 * first call if no users exist.
 * @endpoint POST /api/auth/login
 */
app.post("/api/auth/login", async (c) => {
  await bootstrapAuth(c.env.KV);

  const { username, password } = await c.req.json<{ username: string; password: string }>();
  const user = await getUserByUsername(c.env.KV, username);
  if (!user) return c.json({ error: "Credenziali non valide" }, 401);

  const valid = await verifyPassword(password, user.salt, user.passwordHash);
  if (!valid) return c.json({ error: "Credenziali non valide" }, 401);

  const token = crypto.randomUUID();
  const session: SessionRecord = { username, expiresAt: Date.now() + 86_400_000 };
  await saveSession(c.env.KV, token, session, 86_400);

  return c.json({ token, username });
});

/**
 * Invalidates the current session token.
 * @endpoint POST /api/auth/logout
 */
app.post("/api/auth/logout", async (c) => {
  const auth = c.req.header("Authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (token) await deleteSession(c.env.KV, token);
  return c.json({ ok: true });
});

/**
 * Returns the username for a valid session token, or 401.
 * @endpoint GET /api/auth/me
 */
app.get("/api/auth/me", requireAuth, (c) => {
  return c.json({ username: c.get("username") });
});

// ---------------------------------------------------------------------------
// Public dog routes
// ---------------------------------------------------------------------------

/**
 * Returns all dog profiles stored in KV in insertion order.
 * @endpoint GET /api/dogs
 */
app.get("/api/dogs", async (c) => {
  const dogs = await getAllDogs(c.env.KV);
  return c.json(dogs);
});

/**
 * Returns a single dog profile by UUID.
 * @endpoint GET /api/dogs/:id
 */
app.get("/api/dogs/:id", async (c) => {
  const dog = await getDogById(c.env.KV, c.req.param("id"));
  if (!dog) return c.json({ error: "Not found" }, 404);
  return c.json(dog);
});

/**
 * Records a WhatsApp contact-link click for a dog.
 * @endpoint POST /api/dogs/:id/contact
 */
app.post("/api/dogs/:id/contact", async (c) => {
  const id = c.req.param("id");
  await incrementContact(c.env.KV, id);
  const dog = await getDogById(c.env.KV, id);
  if (dog && !dog.isContacted) {
    await saveDog(c.env.KV, { ...dog, isContacted: true, updatedAt: new Date().toISOString() });
  }
  return c.json({ ok: true });
});

/**
 * Returns public adoption statistics.
 * @endpoint GET /api/stats
 */
app.get("/api/stats", async (c) => {
  const dogs = await getAllDogs(c.env.KV);
  return c.json({
    disponibili: dogs.filter((d) => d.status === "disponibile").length,
    adottati: dogs.filter((d) => d.status === "adottato").length,
  });
});

/**
 * Returns the current homepage banner, or 404 if not configured.
 * @endpoint GET /api/banner
 */
app.get("/api/banner", async (c) => {
  const banner = await getBanner(c.env.KV);
  if (!banner) return c.json({ error: "Not found" }, 404);
  return c.json(banner);
});

/**
 * Increments the page-view counter for a page slug on today's date.
 * @endpoint POST /api/stats/pageview
 */
app.post("/api/stats/pageview", async (c) => {
  const { page } = await c.req.json<{ page: string }>();
  const date = new Date().toISOString().slice(0, 10);
  await incrementPageView(c.env.KV, page, date);
  return c.json({ ok: true });
});

/**
 * Increments the general or per-dog contact counter.
 * @endpoint POST /api/stats/contact
 */
app.post("/api/stats/contact", async (c) => {
  const { dog_id } = await c.req.json<{ dog_id: string }>();
  await incrementContact(c.env.KV, dog_id);
  return c.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Protected dog mutation routes (require auth)
// ---------------------------------------------------------------------------

/**
 * Updates the adoption status of an existing dog profile.
 * @endpoint PATCH /api/dogs/:id
 */
app.patch("/api/dogs/:id", requireAuth, async (c) => {
  const id = c.req.param("id");
  const existing = await getDogById(c.env.KV, id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  const { status } = await c.req.json<{ status: Dog["status"] }>();
  const updated: Dog = { ...existing, status, updatedAt: new Date().toISOString() };
  await saveDog(c.env.KV, updated);
  return c.json(updated);
});

/**
 * Replaces the homepage banner.
 * @endpoint PUT /api/banner
 */
app.put("/api/banner", requireAuth, async (c) => {
  const body = await c.req.json<Banner>();
  await saveBanner(c.env.KV, body);
  return c.json(body);
});

/**
 * Deletes a dog profile and all associated R2 media objects.
 * @endpoint DELETE /api/dogs/:id
 */
app.delete("/api/dogs/:id", requireAuth, async (c) => {
  const id = c.req.param("id");
  const existing = await getDogById(c.env.KV, id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  await Promise.all(existing.mediaKeys.map((key: string) => c.env.MEDIA.delete(key)));
  await deleteDog(c.env.KV, id);
  return c.json({ ok: true });
});

/**
 * Accepts a multipart file upload and stores it in R2 under a UUID key.
 * @endpoint POST /api/imagesVideo/upload
 */
app.post("/api/imagesVideo/upload", requireAuth, async (c) => {
  const fd = await c.req.formData();
  const file = fd.get("file") as File | null;
  if (!file) return c.json({ error: "No file" }, 400);
  const ext = file.name.split(".").pop() ?? "bin";
  const key = `${crypto.randomUUID()}.${ext}`;
  await c.env.MEDIA.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type },
  });
  return c.json({ key });
});

/**
 * Creates a new dog profile from a JSON body.
 * @endpoint POST /api/dogs
 */
app.post("/api/dogs", requireAuth, async (c) => {
  const body = await c.req.json<{
    name: string;
    breed: string;
    ageYears: number;
    ageMonths: number;
    sex: "M" | "F";
    size: "piccolo" | "medio" | "grande";
    ageCategory: "cucciolo" | "adulto" | "anziano";
    description: string;
    isVaccinated: boolean;
    isSterilized: boolean;
    isMicrochipped: boolean;
    personalityTags: string[];
    arrivalDate: string;
    mediaKeys: string[];
  }>();
  const slug = body.name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const existing = await getAllDogs(c.env.KV);
  const sameSlugCount = existing.filter((d) =>
    d.id === slug || (d.id.startsWith(slug + "-") && /^\d+$/.test(d.id.slice(slug.length + 1)))
  ).length;
  const id = sameSlugCount === 0 ? slug : `${slug}-${sameSlugCount}`;
  const now = new Date().toISOString();
  const dog: Dog = {
    id,
    ...body,
    primaryMediaKey: body.mediaKeys[0] ?? "",
    status: "disponibile",
    isContacted: false,
    createdAt: now,
    updatedAt: now,
  };
  await saveDog(c.env.KV, dog);
  return c.json(dog, 201);
});

// ---------------------------------------------------------------------------
// Admin dog routes
// ---------------------------------------------------------------------------

app.use("/api/admin/*", requireAuth);

/**
 * Returns all dog profiles across all statuses.
 * @endpoint GET /api/admin/dogs
 */
app.get("/api/admin/dogs", async (c) => {
  const dogs = await getAllDogs(c.env.KV);
  return c.json(dogs);
});

/**
 * Fully replaces an existing dog profile.
 * @endpoint PUT /api/admin/dogs/:id
 */
app.put("/api/admin/dogs/:id", async (c) => {
  const id = c.req.param("id");
  const existing = await getDogById(c.env.KV, id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  const body = await c.req.json<Partial<Dog>>();
  const mergedKeys = body.mediaKeys ?? existing.mediaKeys;
  const updated: Dog = {
    ...existing,
    ...body,
    id,
    primaryMediaKey: mergedKeys[0] ?? "",
    updatedAt: new Date().toISOString(),
  };
  await saveDog(c.env.KV, updated);
  return c.json(updated);
});

/**
 * Deletes a dog profile and all associated R2 media (admin path).
 * @endpoint DELETE /api/admin/dogs/:id
 */
app.delete("/api/admin/dogs/:id", async (c) => {
  const id = c.req.param("id");
  const existing = await getDogById(c.env.KV, id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  await Promise.all(existing.mediaKeys.map((key: string) => c.env.MEDIA.delete(key)));
  await deleteDog(c.env.KV, id);
  return c.json({ ok: true });
});

/**
 * Returns aggregated view and contact stats for the given date range.
 * @endpoint GET /api/admin/stats?from=YYYY-MM-DD&to=YYYY-MM-DD
 */
app.get("/api/admin/stats", async (c) => {
  const today = new Date().toISOString().slice(0, 10);
  const thirtyDaysAgo = new Date(Date.now() - 29 * 86_400_000).toISOString().slice(0, 10);
  const from = c.req.query("from") ?? thirtyDaysAgo;
  const to = c.req.query("to") ?? today;

  const [dogs, views] = await Promise.all([
    getAllDogs(c.env.KV),
    getViewsForDateRange(c.env.KV, from, to),
  ]);

  const ids = [...dogs.map((d) => d.id), "general"];
  const counts = await Promise.all(ids.map((id) => getContactCount(c.env.KV, id)));
  const contacts = Object.fromEntries(ids.map((id, i) => [id, counts[i]]));

  return c.json({ views, contacts });
});

/**
 * Returns a zip archive containing a full dump of every KV entry plus a flat
 * list of `/r2/<key>` URLs referenced by dogs and the banner. Image binaries
 * are not included — only the URL inventory.
 * @endpoint GET /api/admin/backup
 */
app.get("/api/admin/backup", async (c) => {
  const allData: Record<string, unknown> = {};
  let cursor: string | undefined;

  while (true) {
    const result: KVNamespaceListResult<unknown, string> = await c.env.KV.list({ cursor });
    for (const { name } of result.keys) {
      const raw = await c.env.KV.get(name);
      if (raw === null) continue;
      try {
        allData[name] = JSON.parse(raw);
      } catch {
        allData[name] = raw;
      }
    }
    if (result.list_complete) break;
    cursor = result.cursor;
  }

  const imageUrls = new Set<string>();
  const collectFromDog = (dog: Dog) => {
    if (dog.primaryMediaKey) imageUrls.add(`/r2/${dog.primaryMediaKey}`);
    for (const key of dog.mediaKeys ?? []) {
      if (key) imageUrls.add(`/r2/${key}`);
    }
  };

  const dogsList = allData["dogs"];
  if (Array.isArray(dogsList)) {
    for (const dog of dogsList as Dog[]) collectFromDog(dog);
  }
  for (const [key, value] of Object.entries(allData)) {
    if (key.startsWith("dog:") && value && typeof value === "object") {
      collectFromDog(value as Dog);
    }
  }
  const banner = allData["banner:current"];
  if (banner && typeof banner === "object") {
    const url = (banner as Banner).imageUrl;
    if (typeof url === "string" && url.startsWith("/r2/")) imageUrls.add(url);
  }

  const today = new Date().toISOString().slice(0, 10);
  const readme =
    `Canilo KV backup\n` +
    `Timestamp: ${new Date().toISOString()}\n` +
    `Schema version: 1\n\n` +
    `Contents:\n` +
    `  data.json              — full JSON dump of every KV entry (parsed where valid JSON).\n` +
    `  images-manifest.json   — flat list of /r2/<key> URLs referenced by KV data.\n` +
    `  README.txt             — this file.\n\n` +
    `Image binaries are NOT included; only the URL inventory.\n`;

  const zipped = zipSync({
    "data.json": strToU8(JSON.stringify(allData, null, 2)),
    "images-manifest.json": strToU8(JSON.stringify({ urls: [...imageUrls] }, null, 2)),
    "README.txt": strToU8(readme),
  });

  return new Response(zipped, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="canilo-backup-${today}.zip"`,
    },
  });
});

// ---------------------------------------------------------------------------
// Admin user management routes
// ---------------------------------------------------------------------------

/**
 * Lists all registered usernames. Admin only.
 * @endpoint GET /api/admin/users
 */
app.get("/api/admin/users", requireAdmin, async (c) => {
  const users = await listUsernames(c.env.KV);
  return c.json(users);
});

/**
 * Creates a new user account. Admin only.
 * @endpoint POST /api/admin/users
 */
app.post("/api/admin/users", requireAdmin, async (c) => {
  const { username, password } = await c.req.json<{ username: string; password: string }>();
  if (!username || !password) return c.json({ error: "username e password richiesti" }, 400);

  const existing = await getUserByUsername(c.env.KV, username);
  if (existing) return c.json({ error: `Utente "${username}" già esistente` }, 409);

  const salt = await generateSalt();
  const hash = await hashPassword(password, salt);
  await saveAuthUser(c.env.KV, { username, passwordHash: hash, salt });
  return c.json({ ok: true }, 201);
});

/**
 * Changes the password for a user. Admins can change any password without
 * providing the current one; other users must provide their current password.
 * @endpoint PUT /api/admin/users/:username/password
 */
app.put("/api/admin/users/:username/password", async (c) => {
  const target = c.req.param("username");
  const caller = c.get("username");

  if (caller !== "admin" && caller !== target) {
    return c.json({ error: "Accesso negato" }, 403);
  }

  const { currentPassword, newPassword } = await c.req.json<{ currentPassword?: string; newPassword: string }>();
  if (!newPassword) return c.json({ error: "newPassword richiesta" }, 400);

  const user = await getUserByUsername(c.env.KV, target);
  if (!user) return c.json({ error: "Utente non trovato" }, 404);

  if (caller !== "admin") {
    if (!currentPassword) return c.json({ error: "Password attuale richiesta" }, 400);
    const valid = await verifyPassword(currentPassword, user.salt, user.passwordHash);
    if (!valid) return c.json({ error: "Password attuale non corretta" }, 400);
  }

  const salt = await generateSalt();
  const hash = await hashPassword(newPassword, salt);
  await saveAuthUser(c.env.KV, { ...user, passwordHash: hash, salt });
  return c.json({ ok: true });
});

/**
 * Deletes a user account. Admin only. Cannot delete the "admin" account.
 * @endpoint DELETE /api/admin/users/:username
 */
app.delete("/api/admin/users/:username", requireAdmin, async (c) => {
  const target = c.req.param("username");
  if (target === "admin") return c.json({ error: "Impossibile eliminare l'account admin" }, 400);
  await deleteAuthUser(c.env.KV, target);
  return c.json({ ok: true });
});

// ---------------------------------------------------------------------------
// R2 media serving
// ---------------------------------------------------------------------------

/**
 * Serves an R2 object by key.
 * @endpoint GET /r2/:key
 */
app.get("/r2/:key", async (c) => {
  const object = await c.env.MEDIA.get(c.req.param("key"));
  if (!object) return c.json({ error: "Not found" }, 404);
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  return new Response(object.body, { headers });
});

// Redirect any unmatched route to the homepage.
app.all("*", (c) => c.redirect("/", 302));

export default app;
