import { type Hono } from "hono";
import type { AppType } from "../middleware";
import { requireAdmin } from "../middleware";
import {
  getUserByUsername, saveAuthUser, deleteAuthUser, listUsernames,
} from "../../lib/server/kv";
import { generateSalt, hashPassword, verifyPassword } from "../password";

export function registerUserRoutes(router: Hono<AppType>): void {
  /** @endpoint GET /api/admin/users */
  router.get("/api/admin/users", requireAdmin, async (c) => {
    const users = await listUsernames(c.env.KV);
    return c.json(users);
  });

  /** @endpoint POST /api/admin/users */
  router.post("/api/admin/users", requireAdmin, async (c) => {
    const { username, password } = await c.req.json<{ username: string; password: string }>();
    if (!username || !password) return c.json({ error: "username e password richiesti" }, 400);

    const existing = await getUserByUsername(c.env.KV, username);
    if (existing) return c.json({ error: `Utente "${username}" già esistente` }, 409);

    const salt = await generateSalt();
    const hash = await hashPassword(password, salt);
    await saveAuthUser(c.env.KV, { username, passwordHash: hash, salt, role: "user" });
    return c.json({ ok: true }, 201);
  });

  /** @endpoint PUT /api/admin/users/:username/password */
  router.put("/api/admin/users/:username/password", async (c) => {
    const target = c.req.param("username");
    const caller = c.get("username");

    if (c.get("role") !== "admin" && caller !== target) {
      return c.json({ error: "Accesso negato" }, 403);
    }

    const { currentPassword, newPassword } = await c.req.json<{ currentPassword?: string; newPassword: string }>();
    if (!newPassword) return c.json({ error: "newPassword richiesta" }, 400);

    const user = await getUserByUsername(c.env.KV, target);
    if (!user) return c.json({ error: "Utente non trovato" }, 404);

    if (c.get("role") !== "admin") {
      if (!currentPassword) return c.json({ error: "Password attuale richiesta" }, 400);
      const valid = await verifyPassword(currentPassword, user.salt, user.passwordHash);
      if (!valid) return c.json({ error: "Password attuale non corretta" }, 400);
    }

    const salt = await generateSalt();
    const hash = await hashPassword(newPassword, salt);
    await saveAuthUser(c.env.KV, { ...user, passwordHash: hash, salt });
    return c.json({ ok: true });
  });

  /** @endpoint DELETE /api/admin/users/:username */
  router.delete("/api/admin/users/:username", requireAdmin, async (c) => {
    const target = c.req.param("username");
    const targetUser = await getUserByUsername(c.env.KV, target);
    if (!targetUser) return c.json({ error: "Utente non trovato" }, 404);
    if (targetUser.role === "admin") return c.json({ error: "Impossibile eliminare un account admin" }, 400);
    await deleteAuthUser(c.env.KV, target);
    return c.json({ ok: true });
  });
}
