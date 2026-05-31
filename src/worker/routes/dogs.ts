import { type Hono } from "hono";
import type { AppType } from "../middleware";
import {
  getAllDogs, getDogById, saveDog, deleteDog, incrementContact,
} from "../../lib/server/kv";
import type { Dog, AnimalType, Sex, Size, AgeCategory } from "../../shared/types";
import { applyStatusChange } from "../services/dogHistory";

export function registerPublicDogRoutes(app: Hono<AppType>): void {
  /** @endpoint GET /api/dogs */
  app.get("/api/dogs", async (c) => {
    const dogs = await getAllDogs(c.env.KV);
    return c.json(dogs);
  });

  /** @endpoint GET /api/dogs/:id */
  app.get("/api/dogs/:id", async (c) => {
    const dog = await getDogById(c.env.KV, c.req.param("id"));
    if (!dog) return c.json({ error: "Not found" }, 404);
    return c.json(dog);
  });

  /** @endpoint POST /api/dogs/:id/contact */
  app.post("/api/dogs/:id/contact", async (c) => {
    const id = c.req.param("id");
    await incrementContact(c.env.KV, id);
    const dog = await getDogById(c.env.KV, id);
    if (dog && !dog.isContacted) {
      await saveDog(c.env.KV, { ...dog, isContacted: true, updatedAt: new Date().toISOString() });
    }
    return c.json({ ok: true });
  });
}

export function registerPrivateDogRoutes(router: Hono<AppType>): void {
  /** @endpoint PATCH /api/dogs/:id */
  router.patch("/api/dogs/:id", async (c) => {
    const id = c.req.param("id");
    const existing = await getDogById(c.env.KV, id);
    if (!existing) return c.json({ error: "Not found" }, 404);
    const { status } = await c.req.json<{ status: Dog["status"] }>();
    const now = new Date().toISOString();
    const updated = applyStatusChange(existing, status, now);
    await saveDog(c.env.KV, updated);
    return c.json(updated);
  });

  /** @endpoint DELETE /api/dogs/:id */
  router.delete("/api/dogs/:id", async (c) => {
    const id = c.req.param("id");
    const existing = await getDogById(c.env.KV, id);
    if (!existing) return c.json({ error: "Not found" }, 404);
    await Promise.all(existing.mediaKeys.map((key: string) => c.env.MEDIA.delete(key)));
    await deleteDog(c.env.KV, id);
    return c.json({ ok: true });
  });

  /** @endpoint POST /api/imagesVideo/upload */
  router.post("/api/imagesVideo/upload", async (c) => {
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

  /** @endpoint POST /api/dogs */
  router.post("/api/dogs", async (c) => {
    const body = await c.req.json<{
      animal?: AnimalType;
      name: string;
      breed: string;
      ageYears: number;
      ageMonths: number;
      sex: Sex;
      size: Size;
      ageCategory: AgeCategory;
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

  /** @endpoint GET /api/admin/dogs */
  router.get("/api/admin/dogs", async (c) => {
    const dogs = await getAllDogs(c.env.KV);
    return c.json(dogs);
  });

  /** @endpoint PUT /api/admin/dogs/:id */
  router.put("/api/admin/dogs/:id", async (c) => {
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
    const { statusHistory: _ignored, ...bodyWithoutHistory } = body;
    const updated: Dog = {
      ...withHistory,
      ...bodyWithoutHistory,
      id,
      animal: body.animal ?? existing.animal ?? "cane",
      primaryMediaKey: mergedKeys[0] ?? "",
      updatedAt: now,
    };
    await saveDog(c.env.KV, updated);
    return c.json(updated);
  });

  /** @endpoint DELETE /api/admin/dogs/:id */
  router.delete("/api/admin/dogs/:id", async (c) => {
    const id = c.req.param("id");
    const existing = await getDogById(c.env.KV, id);
    if (!existing) return c.json({ error: "Not found" }, 404);
    await Promise.all(existing.mediaKeys.map((key: string) => c.env.MEDIA.delete(key)));
    await deleteDog(c.env.KV, id);
    return c.json({ ok: true });
  });
}
