import { Hono } from "hono";
import {
  getAllDogs,
  getDogById,
  saveDog,
  deleteDog,
  incrementPageView,
  incrementContact,
  getViewsForDateRange,
  getContactCount,
} from "../lib/kv";
import type { Dog } from "../lib/kv";
import { getSiteConfig } from "../../config/site.config";

const app = new Hono<{ Bindings: Env }>();

/** Health-check endpoint. */
app.get("/api/", (c) => c.json({ name: "Cloudflare" }));

/**
 * Returns the shelter's public display configuration (name, address, city,
 * WhatsApp number and default message) read from `wrangler.json` vars.
 * @endpoint GET /api/config
 */
app.get("/api/config", (c) => c.json(getSiteConfig(c.env)));

/**
 * Returns all dog profiles stored in KV in insertion order.
 * @endpoint GET /api/dogs
 */
app.get("/api/dogs", async (c) => {
  const dogs = await getAllDogs(c.env.KV);
  return c.json(dogs);
});

/**
 * Updates the `status` field of an existing dog profile.
 * @endpoint PATCH /api/dogs/:id
 */
app.patch("/api/dogs/:id", async (c) => {
  const id = c.req.param("id");
  const existing = await getDogById(c.env.KV, id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  const { status } = await c.req.json<{ status: Dog["status"] }>();
  const updated: Dog = { ...existing, status, updatedAt: new Date().toISOString() };
  await saveDog(c.env.KV, updated);
  return c.json(updated);
});

/**
 * Deletes a dog profile and all associated R2 media objects.
 * @endpoint DELETE /api/dogs/:id
 */
app.delete("/api/dogs/:id", async (c) => {
  const id = c.req.param("id");
  const existing = await getDogById(c.env.KV, id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  await Promise.all(existing.mediaKeys.map((key: string) => c.env.MEDIA.delete(key)));
  await deleteDog(c.env.KV, id);
  return c.json({ ok: true });
});

/**
 * Returns a single dog profile by UUID. Returns 404 if not found.
 * @endpoint GET /api/dogs/:id
 */
app.get("/api/dogs/:id", async (c) => {
  const dog = await getDogById(c.env.KV, c.req.param("id"));
  if (!dog) return c.json({ error: "Not found" }, 404);
  return c.json(dog);
});

/**
 * Records a WhatsApp contact-link click: increments the dog's contact counter
 * in KV and sets `isContacted = true` on the dog profile if not already set.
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
 * Returns public adoption statistics: count of dogs with status "disponibile"
 * and count with status "adottato".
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
 * Increments the page-view counter for the given page slug on today's date.
 * @endpoint POST /api/stats/pageview
 */
app.post("/api/stats/pageview", async (c) => {
  const { page } = await c.req.json<{ page: string }>();
  const date = new Date().toISOString().slice(0, 10);
  await incrementPageView(c.env.KV, page, date);
  return c.json({ ok: true });
});

/**
 * Increments the general or per-dog contact counter. Pass `dog_id: "general"`
 * for non-dog-specific WhatsApp clicks.
 * @endpoint POST /api/stats/contact
 */
app.post("/api/stats/contact", async (c) => {
  const { dog_id } = await c.req.json<{ dog_id: string }>();
  await incrementContact(c.env.KV, dog_id);
  return c.json({ ok: true });
});

/**
 * Accepts a multipart file upload and stores it in the R2 bucket under a UUID
 * key. Returns the assigned key so the client can include it in dog payloads.
 * @endpoint POST /api/imagesVideo/upload
 */
app.post("/api/imagesVideo/upload", async (c) => {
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
 * Creates a new dog profile from a JSON body. Generates a UUID and timestamps
 * automatically. Media must be uploaded first via `POST /api/imagesVideo/upload`.
 * @endpoint POST /api/dogs
 */
app.post("/api/dogs", async (c) => {
  const body = await c.req.json<{
    name: string;
    breed: string;
    ageYears: number;
    ageMonths: number;
    sex: "M" | "F";
    size: "piccolo" | "medio" | "grande";
    description: string;
    isVaccinated: boolean;
    isSterilized: boolean;
    isMicrochipped: boolean;
    personalityTags: string[];
    arrivalDate: string;
    mediaKeys: string[];
  }>();
  const id = crypto.randomUUID();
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
// Admin routes
// ---------------------------------------------------------------------------

/**
 * Returns all dog profiles across all statuses (admin view — no filtering).
 * @endpoint GET /api/admin/dogs
 */
app.get("/api/admin/dogs", async (c) => {
  const dogs = await getAllDogs(c.env.KV);
  return c.json(dogs);
});

/**
 * Fully replaces an existing dog profile with the provided JSON body. All
 * fields should be supplied. Updates `primaryMediaKey` from the first entry of
 * `mediaKeys` and sets `updatedAt` automatically.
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
 * Deletes a dog profile and all associated R2 media objects (admin path).
 * Identical behaviour to `DELETE /api/dogs/:id`.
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
 * Defaults to the last 30 days when `from`/`to` query params are omitted.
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
 * Serves an R2 object by key, forwarding HTTP metadata headers (content-type,
 * etag) from the stored object.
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

export default app;
