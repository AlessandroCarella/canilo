import { type Hono } from "hono";
import type { AppType } from "../middleware";
import { getBanner, saveBanner } from "../../lib/server/kv";
import type { Banner } from "../../shared/types";

export function registerPublicBannerRoutes(app: Hono<AppType>): void {
  /** @endpoint GET /api/banner */
  app.get("/api/banner", async (c) => {
    const banner = await getBanner(c.env.KV);
    if (!banner) return c.json({ error: "Not found" }, 404);
    return c.json(banner);
  });
}

export function registerPrivateBannerRoutes(router: Hono<AppType>): void {
  /** @endpoint PUT /api/banner */
  router.put("/api/banner", async (c) => {
    const body = await c.req.json<Banner>();
    await saveBanner(c.env.KV, body);
    return c.json(body);
  });
}
