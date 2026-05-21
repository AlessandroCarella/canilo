import { Hono } from "hono";
import { getAllDogs, getDogById, saveDog, deleteDog, incrementPageView, incrementContact, getViewsForDateRange, getContactCount } from "../lib/kv";
import type { Dog } from "../lib/kv";
import { getSiteConfig } from "../../config/site.config";

const app = new Hono<{ Bindings: Env }>();

app.get("/api/", (c) => c.json({ name: "Cloudflare" }));

app.get("/api/config", (c) => c.json(getSiteConfig(c.env)));

app.get("/api/dogs", async (c) => {
  const dogs = await getAllDogs(c.env.KV);
  return c.json(dogs);
});

app.patch("/api/dogs/:id", async (c) => {
  const id = c.req.param("id");
  const existing = await getDogById(c.env.KV, id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  const { status } = await c.req.json<{ status: Dog["status"] }>();
  const updated: Dog = { ...existing, status, updatedAt: new Date().toISOString() };
  await saveDog(c.env.KV, updated);
  return c.json(updated);
});

app.delete("/api/dogs/:id", async (c) => {
  const id = c.req.param("id");
  const existing = await getDogById(c.env.KV, id);
  if (!existing) return c.json({ error: "Not found" }, 404);
  await Promise.all(existing.mediaKeys.map((key) => c.env.MEDIA.delete(key)));
  await deleteDog(c.env.KV, id);
  return c.json({ ok: true });
});

app.get("/api/dogs/:id", async (c) => {
  const dog = await getDogById(c.env.KV, c.req.param("id"));
  if (!dog) return c.json({ error: "Not found" }, 404);
  return c.json(dog);
});

app.post("/api/dogs/:id/contact", async (c) => {
  const id = c.req.param("id");
  await incrementContact(c.env.KV, id);
  const dog = await getDogById(c.env.KV, id);
  if (dog && !dog.isContacted) {
    await saveDog(c.env.KV, { ...dog, isContacted: true, updatedAt: new Date().toISOString() });
  }
  return c.json({ ok: true });
});

app.get("/api/stats", async (c) => {
  const dogs = await getAllDogs(c.env.KV);
  return c.json({
    disponibili: dogs.filter((d) => d.status === "disponibile").length,
    adottati: dogs.filter((d) => d.status === "adottato").length,
  });
});

app.post("/api/stats/pageview", async (c) => {
  const { page } = await c.req.json<{ page: string }>();
  const date = new Date().toISOString().slice(0, 10);
  await incrementPageView(c.env.KV, page, date);
  return c.json({ ok: true });
});

app.post("/api/stats/contact", async (c) => {
  const { dog_id } = await c.req.json<{ dog_id: string }>();
  await incrementContact(c.env.KV, dog_id);
  return c.json({ ok: true });
});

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

app.get("/api/admin/stats", async (c) => {
  const today = new Date().toISOString().slice(0, 10);
  const thirtyDaysAgo = new Date(Date.now() - 29 * 86_400_000).toISOString().slice(0, 10);
  const from = c.req.query("from") ?? thirtyDaysAgo;
  const to   = c.req.query("to")   ?? today;

  const [dogs, views] = await Promise.all([
    getAllDogs(c.env.KV),
    getViewsForDateRange(c.env.KV, from, to),
  ]);

  const ids = [...dogs.map((d) => d.id), "general"];
  const counts = await Promise.all(ids.map((id) => getContactCount(c.env.KV, id)));
  const contacts = Object.fromEntries(ids.map((id, i) => [id, counts[i]]));

  return c.json({ views, contacts });
});

app.get("/r2/:key", async (c) => {
  const object = await c.env.MEDIA.get(c.req.param("key"));
  if (!object) return c.json({ error: "Not found" }, 404);
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  return new Response(object.body, { headers });
});

export default app;
