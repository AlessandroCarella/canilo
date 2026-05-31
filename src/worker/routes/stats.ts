import { type Hono } from "hono";
import type { AppType } from "../middleware";
import {
  getAllDogs,
  incrementPageView,
  incrementContact,
  recordUniqueVisitor,
  getViewsForDateRange,
  getContactCount,
  getUniqueVisitorCountsForDateRange,
} from "../../lib/server/kv";

export function registerPublicStatsRoutes(app: Hono<AppType>): void {
  /** @endpoint GET /api/stats */
  app.get("/api/stats", async (c) => {
    const dogs = await getAllDogs(c.env.KV);
    return c.json({
      caniDisponibili: dogs.filter((d) => d.animal === "cane" && d.status === "disponibile").length,
      caniAdottati: dogs.filter((d) => d.animal === "cane" && d.status === "adottato").length,
      gattiDisponibili: dogs.filter((d) => d.animal === "gatto" && d.status === "disponibile").length,
      gattiAdottati: dogs.filter((d) => d.animal === "gatto" && d.status === "adottato").length,
    });
  });

  /** @endpoint POST /api/stats/pageview */
  app.post("/api/stats/pageview", async (c) => {
    const { page, visitorId } = await c.req.json<{ page: string; visitorId?: string }>();
    const date = new Date().toISOString().slice(0, 10);
    await incrementPageView(c.env.KV, page, date);
    if (visitorId) await recordUniqueVisitor(c.env.KV, visitorId, date);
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
