import { type MiddlewareHandler } from "hono";
import { getSession, deleteSession } from "../lib/server/kv";
import type { Role } from "../shared/types";

export type Variables = { username: string; role: Role };
export type AppType = { Bindings: Env; Variables: Variables };

export const requireAuth: MiddlewareHandler<AppType> = async (c, next) => {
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
  c.set("role", session.role);
  await next();
};

export const requireAdmin: MiddlewareHandler<AppType> = async (c, next) => {
  if (c.get("role") !== "admin") return c.json({ error: "Accesso negato" }, 403);
  await next();
};
