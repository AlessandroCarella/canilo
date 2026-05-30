import { Hono, type MiddlewareHandler } from "hono";
import { zipSync, strToU8 } from "fflate";
import * as XLSX from "xlsx";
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
  recordUniqueVisitor,
  getUniqueVisitorCountsForDateRange,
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
// Mock-cat seeding
// ---------------------------------------------------------------------------

const MOCK_CATS_SEED: Dog[] = [
  { id: "c1a2b3d4-0001-4000-8000-000000000001", animal: "gatto", name: "Luna", breed: "Europeo a pelo corto", ageYears: 2, ageMonths: 3, sex: "F", size: "medio", ageCategory: "adulto", description: "Luna è una gattina dolcissima e curiosa. Ama le coccole sul divano e giocare con il laser. Va d'accordo con altri gatti tranquilli e si abitua facilmente alla vita in appartamento.", isVaccinated: true, isSterilized: true, isMicrochipped: true, personalityTags: ["Affettuosa", "Giocosa", "Adatta ad appartamento"], arrivalDate: "2025-09-12", status: "disponibile", isContacted: false, primaryMediaKey: "", mediaKeys: [], createdAt: "2025-09-12T10:00:00.000Z", updatedAt: "2025-09-12T10:00:00.000Z" },
  { id: "c1a2b3d4-0001-4000-8000-000000000002", animal: "gatto", name: "Micio", breed: "Europeo a pelo lungo", ageYears: 0, ageMonths: 5, sex: "M", size: "piccolo", ageCategory: "cucciolo", description: "Micio è un cucciolo vivace e socievole, trovato in strada e portato in canile pochi mesi fa. Cerca una famiglia paziente che lo aiuti a crescere sereno.", isVaccinated: true, isSterilized: false, isMicrochipped: true, personalityTags: ["Giocoso", "Socievole", "Buono con i bambini"], arrivalDate: "2026-02-08", status: "disponibile", isContacted: false, primaryMediaKey: "", mediaKeys: [], createdAt: "2026-02-08T09:30:00.000Z", updatedAt: "2026-02-08T09:30:00.000Z" },
  { id: "c1a2b3d4-0001-4000-8000-000000000003", animal: "gatto", name: "Birba", breed: "Siamese", ageYears: 4, ageMonths: 0, sex: "F", size: "medio", ageCategory: "adulto", description: "Birba è una siamese elegante e indipendente. Preferisce ambienti tranquilli e una persona di riferimento a cui affezionarsi.", isVaccinated: true, isSterilized: true, isMicrochipped: true, personalityTags: ["Indipendente", "Tranquilla e docile", "Affettuosa"], arrivalDate: "2025-06-22", status: "riservato", isContacted: true, primaryMediaKey: "", mediaKeys: [], createdAt: "2025-06-22T14:15:00.000Z", updatedAt: "2026-03-01T11:00:00.000Z" },
  { id: "c1a2b3d4-0001-4000-8000-000000000004", animal: "gatto", name: "Pepe", breed: "Europeo", ageYears: 10, ageMonths: 6, sex: "M", size: "grande", ageCategory: "anziano", description: "Pepe è un gatto anziano dal carattere mite. Ha trovato la sua casa per sempre dopo tanti anni in canile.", isVaccinated: true, isSterilized: true, isMicrochipped: true, personalityTags: ["Tranquillo e docile", "Affettuoso"], arrivalDate: "2024-11-05", status: "adottato", isContacted: true, primaryMediaKey: "", mediaKeys: [], createdAt: "2024-11-05T08:00:00.000Z", updatedAt: "2026-01-20T16:45:00.000Z" },
  { id: "c1a2b3d4-0001-4000-8000-000000000005", animal: "gatto", name: "Mimi", breed: "Certosino", ageYears: 1, ageMonths: 8, sex: "F", size: "piccolo", ageCategory: "adulto", description: "Mimi è una piccola gattina certosina dal manto grigio splendente. Timida all'inizio, una volta in confidenza diventa una compagna fedele e affettuosa.", isVaccinated: true, isSterilized: true, isMicrochipped: true, personalityTags: ["Timida con gli estranei", "Affettuosa", "Adatta ad appartamento"], arrivalDate: "2026-01-18", status: "disponibile", isContacted: false, primaryMediaKey: "", mediaKeys: [], createdAt: "2026-01-18T12:00:00.000Z", updatedAt: "2026-01-18T12:00:00.000Z" },
];

async function seedCatsIfNeeded(kv: KVNamespace): Promise<void> {
  const seeded = await kv.get("cats:seeded");
  if (seeded) return;
  const animals = await getAllDogs(kv);
  const catId = "c1a2b3d4-0001-4000-8000-000000000001";
  if (!animals.some((a) => a.id === catId)) {
    for (const cat of MOCK_CATS_SEED) {
      await saveDog(kv, cat);
    }
  }
  await kv.put("cats:seeded", "1");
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
 * Returns all animal profiles stored in KV in insertion order.
 * Seeds mock cats on first call after deployment.
 * @endpoint GET /api/dogs
 */
app.get("/api/dogs", async (c) => {
  await seedCatsIfNeeded(c.env.KV);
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
    caniDisponibili: dogs.filter((d) => d.animal === "cane" && d.status === "disponibile").length,
    caniAdottati: dogs.filter((d) => d.animal === "cane" && d.status === "adottato").length,
    gattiDisponibili: dogs.filter((d) => d.animal === "gatto" && d.status === "disponibile").length,
    gattiAdottati: dogs.filter((d) => d.animal === "gatto" && d.status === "adottato").length,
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
  const { page, visitorId } = await c.req.json<{ page: string; visitorId?: string }>();
  const date = new Date().toISOString().slice(0, 10);
  await incrementPageView(c.env.KV, page, date);
  if (visitorId) {
    await recordUniqueVisitor(c.env.KV, visitorId, date);
  }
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
// Status-history helper
// ---------------------------------------------------------------------------

function applyStatusChange(existing: Dog, newStatus: Dog["status"], now: string): Dog {
  const history = [...(existing.statusHistory ?? [])];
  const last = history[history.length - 1];
  const beforeLast: Dog["status"] = history[history.length - 2]?.status ?? "disponibile";
  const isReversal = !!last && newStatus === beforeLast;
  const withinWindow =
    !!last &&
    new Date(now).getTime() - new Date(last.changedAt).getTime() < 12 * 3600 * 1000;

  if (isReversal && withinWindow) {
    history.pop();
  } else {
    history.push({ status: newStatus, changedAt: now });
  }
  return { ...existing, status: newStatus, updatedAt: now, statusHistory: history };
}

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
  const now = new Date().toISOString();
  const updated = applyStatusChange(existing, status, now);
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
 * Creates a new animal profile from a JSON body.
 * @endpoint POST /api/dogs
 */
app.post("/api/dogs", requireAuth, async (c) => {
  const body = await c.req.json<{
    animal?: "cane" | "gatto";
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
    animal: body.animal ?? "cane",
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
 * Fully replaces an existing animal profile.
 * @endpoint PUT /api/admin/dogs/:id
 */
app.put("/api/admin/dogs/:id", async (c) => {
  const id = c.req.param("id");
  const existing = await getDogById(c.env.KV, id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  const body = await c.req.json<Partial<Dog>>();
  const now = new Date().toISOString();
  const mergedKeys = body.mediaKeys ?? existing.mediaKeys;
  const incomingStatus: Dog["status"] = body.status ?? existing.status;
  const withHistory =
    incomingStatus !== existing.status
      ? applyStatusChange(existing, incomingStatus, now)
      : existing;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { statusHistory: _ignored, ...bodyWithoutHistory } = body;
  const updated: Dog = {
    ...existing,
    ...bodyWithoutHistory,
    id,
    animal: body.animal ?? existing.animal ?? "cane",
    primaryMediaKey: mergedKeys[0] ?? "",
    updatedAt: now,
    statusHistory: withHistory.statusHistory,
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

/**
 * Returns a zip archive organised as:
 *   animals/dogs/{name-slug}/   — image binaries for each dog
 *   animals/dogs/dogs.json      — all dog profiles
 *   animals/cats/{name-slug}/   — image binaries for each cat
 *   animals/cats/cats.json      — all cat profiles
 *   statistiche.xlsx            — full statistics Excel workbook (all-time data)
 * @endpoint GET /api/admin/backup
 */
app.get("/api/admin/backup", requireAuth, async (c) => {
  function toSlug(name: string): string {
    return (name ?? "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "animale";
  }

  function uniqueFolderNames(animals: Dog[]): string[] {
    const seen = new Map<string, number>();
    return animals.map((a) => {
      const base = toSlug(a.name);
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return count === 0 ? base : `${base}-${count}`;
    });
  }

  const allAnimals = await getAllDogs(c.env.KV);
  const dogs = allAnimals.filter((a) => a.animal === "cane");
  const cats = allAnimals.filter((a) => a.animal === "gatto");

  const dogFolders = uniqueFolderNames(dogs);
  const catFolders = uniqueFolderNames(cats);

  // Collect all views data organised by date
  const viewsByDate: Record<string, Record<string, number>> = {};
  let cursor: string | undefined;
  while (true) {
    const result = await c.env.KV.list({ prefix: "stats:views:", cursor });
    for (const { name } of result.keys) {
      const raw = await c.env.KV.get(name);
      if (raw === null) continue;
      const date = name.slice("stats:views:".length);
      viewsByDate[date] = JSON.parse(raw) as Record<string, number>;
    }
    if (result.list_complete) break;
    cursor = result.cursor;
  }

  // Collect all unique-visitor counts organised by date
  const uniqueVisitorsByDate: Record<string, number> = {};
  cursor = undefined;
  while (true) {
    const result = await c.env.KV.list({ prefix: "stats:uniq:", cursor });
    for (const { name } of result.keys) {
      const raw = await c.env.KV.get(name);
      if (raw !== null) {
        const date = name.slice("stats:uniq:".length);
        uniqueVisitorsByDate[date] = Object.keys(JSON.parse(raw) as Record<string, 1>).length;
      }
    }
    if (result.list_complete) break;
    cursor = result.cursor;
  }

  // Collect all-time contacts per animal id
  const contactsMap: Record<string, number> = {};
  cursor = undefined;
  while (true) {
    const result: KVNamespaceListResult<unknown, string> = await c.env.KV.list({ prefix: "stats:contacts:", cursor });
    for (const { name } of result.keys) {
      const raw = await c.env.KV.get(name);
      if (raw !== null) {
        const id = name.slice("stats:contacts:".length);
        contactsMap[id] = parseInt(raw, 10) || 0;
      }
    }
    if (result.list_complete) break;
    cursor = result.cursor;
  }

  // Determine date range: earliest recorded date → today
  const today = new Date().toISOString().slice(0, 10);
  const viewDates = Object.keys(viewsByDate).sort();
  const earliestDate = viewDates[0] ?? today;

  const dateRange: string[] = [];
  {
    const cur = new Date(earliestDate);
    const end = new Date(today);
    while (cur <= end) {
      dateRange.push(cur.toISOString().slice(0, 10));
      cur.setUTCDate(cur.getUTCDate() + 1);
    }
  }

  // Per-animal view totals (all time)
  const viewsMap: Record<string, number> = {};
  for (const dayViews of Object.values(viewsByDate)) {
    for (const [page, count] of Object.entries(dayViews)) {
      let id: string | null = null;
      if (page.startsWith("/adotta/")) id = page.slice(8);
      else if (page.startsWith("/animali/")) id = page.slice(9);
      else if (page.startsWith("/cani/")) id = page.slice(6);
      if (id) viewsMap[id] = (viewsMap[id] ?? 0) + count;
    }
  }

  // Daily views array used for the Excel sheet
  const dailyViews = dateRange.map((full) => ({
    date: `${full.slice(8)}-${full.slice(5, 7)}`,
    visite: Object.values(viewsByDate[full] ?? {}).reduce((s, n) => s + n, 0),
    visitatori: uniqueVisitorsByDate[full] ?? 0,
  }));

  // Build zip entries
  type ZipEntries = Record<string, Uint8Array>;
  const zipEntries: ZipEntries = {};

  zipEntries["animals/dogs/dogs.json"] = strToU8(JSON.stringify(dogs, null, 2));
  for (let i = 0; i < dogs.length; i++) {
    for (const mediaKey of dogs[i].mediaKeys ?? []) {
      if (!mediaKey) continue;
      const obj = await c.env.MEDIA.get(mediaKey);
      if (!obj) continue;
      zipEntries[`animals/dogs/${dogFolders[i]}/${mediaKey}`] = new Uint8Array(await obj.arrayBuffer());
    }
  }

  zipEntries["animals/cats/cats.json"] = strToU8(JSON.stringify(cats, null, 2));
  for (let i = 0; i < cats.length; i++) {
    for (const mediaKey of cats[i].mediaKeys ?? []) {
      if (!mediaKey) continue;
      const obj = await c.env.MEDIA.get(mediaKey);
      if (!obj) continue;
      zipEntries[`animals/cats/${catFolders[i]}/${mediaKey}`] = new Uint8Array(await obj.arrayBuffer());
    }
  }

  // Statistics Excel — mirrors the export in AdminStatsPage
  const fmtDate = (iso: string): string => {
    const [y, m, d] = iso.split("-");
    return `${d}-${m}-${y}`;
  };

  const disponibili = allAnimals.filter((a) => a.status === "disponibile").length;
  const riservati = allAnimals.filter((a) => a.status === "riservato").length;
  const adottati = allAnimals.filter((a) => a.status === "adottato").length;
  const totalContacts = Object.values(contactsMap).reduce((s, n) => s + n, 0);
  const totalVisite = dailyViews.reduce((s, d) => s + d.visite, 0);
  const totalVisitatori = dailyViews.reduce((s, d) => s + d.visitatori, 0);

  const wb = XLSX.utils.book_new();

  // Sheet 1 — Riepilogo
  const wsRiepilogo = XLSX.utils.aoa_to_sheet([
    ["Periodo", `${fmtDate(earliestDate)} → ${fmtDate(today)}`],
    ["Giorni", dateRange.length],
    [],
    ["Animali disponibili", disponibili],
    ["Animali riservati", riservati],
    ["Animali adottati", adottati],
    [],
    ["Pagine visitate (totale periodo)", totalVisite],
    ["Visitatori unici (totale periodo)", totalVisitatori],
    ["Clic sul bottone contatta (totale periodo)", totalContacts],
  ]);
  wsRiepilogo["!cols"] = [{ wch: 42 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, wsRiepilogo, "Riepilogo");

  // Sheet 2 — Visite giornaliere
  const wsDaily = XLSX.utils.aoa_to_sheet([
    ["Data", "Pagine visitate", "Visitatori unici"],
    ...dailyViews.map((d) => [d.date, d.visite, d.visitatori]),
  ]);
  wsDaily["!cols"] = [{ wch: 12 }, { wch: 18 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsDaily, "Visite giornaliere");

  // Sheets 3 & 4 — Cani / Gatti
  const animalHeaders = [
    "Nome", "Razza", "Sesso", "Anni", "Mesi aggiuntivi", "Taglia", "Fascia d'età",
    "Stato", "Vaccinato", "Sterilizzato", "Microchippato", "Tag personalità", "Descrizione",
    "Data arrivo", "Data creazione", "Ultimo aggiornamento",
    "Visite (tutto il periodo)", "Clic contatta (tutto il periodo)",
    "Data ultima prenotazione", "Data ultima adozione", "Storico stati completo",
  ];
  const animalCols = [
    { wch: 18 }, { wch: 20 }, { wch: 10 }, { wch: 6 },
    { wch: 18 }, { wch: 10 }, { wch: 14 }, { wch: 14 }, { wch: 12 },
    { wch: 14 }, { wch: 14 }, { wch: 30 }, { wch: 40 }, { wch: 14 },
    { wch: 18 }, { wch: 22 }, { wch: 20 }, { wch: 26 },
    { wch: 24 }, { wch: 20 }, { wch: 60 },
  ];
  const animalToRow = (a: Dog) => {
    const history = a.statusHistory ?? [];
    const lastReserved = [...history].reverse().find((e) => e.status === "riservato");
    const lastAdopted = [...history].reverse().find((e) => e.status === "adottato");
    const historyStr = history
      .map((e) => `${e.status} ${fmtDate(e.changedAt.slice(0, 10))} ${e.changedAt.slice(11, 16)}`)
      .join(" → ");
    return [
      a.name, a.breed,
      a.sex === "M" ? "Maschio" : "Femmina",
      a.ageYears, a.ageMonths, a.size, a.ageCategory, a.status,
      a.isVaccinated ? "Sì" : "No",
      a.isSterilized ? "Sì" : "No",
      a.isMicrochipped ? "Sì" : "No",
      a.personalityTags.join(", "),
      a.description,
      fmtDate(a.arrivalDate),
      fmtDate(a.createdAt.slice(0, 10)),
      fmtDate(a.updatedAt.slice(0, 10)),
      viewsMap[a.id] ?? 0,
      contactsMap[a.id] ?? 0,
      lastReserved ? fmtDate(lastReserved.changedAt.slice(0, 10)) : "",
      lastAdopted ? fmtDate(lastAdopted.changedAt.slice(0, 10)) : "",
      historyStr,
    ];
  };

  const wsCani = XLSX.utils.aoa_to_sheet([animalHeaders, ...allAnimals.filter((a) => a.animal !== "gatto").map(animalToRow)]);
  wsCani["!cols"] = animalCols;
  XLSX.utils.book_append_sheet(wb, wsCani, "Cani");

  const wsGatti = XLSX.utils.aoa_to_sheet([animalHeaders, ...allAnimals.filter((a) => a.animal === "gatto").map(animalToRow)]);
  wsGatti["!cols"] = animalCols;
  XLSX.utils.book_append_sheet(wb, wsGatti, "Gatti");

  zipEntries["statistiche.xlsx"] = XLSX.write(wb, { bookType: "xlsx", type: "array" }) as Uint8Array;
  const zipped = zipSync(zipEntries);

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
