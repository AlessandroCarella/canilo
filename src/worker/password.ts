import { listUsernames, saveAuthUser } from "../lib/server/kv";

export async function generateSalt(): Promise<string> {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(salt), iterations: 100_000, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

export async function verifyPassword(password: string, salt: string, expectedHash: string): Promise<boolean> {
  return (await hashPassword(password, salt)) === expectedHash;
}

/** Seeds the admin/admin account on first startup if no users exist. */
export async function bootstrapAuth(kv: KVNamespace): Promise<void> {
  const users = await listUsernames(kv);
  if (users.length === 0) {
    const salt = await generateSalt();
    const hash = await hashPassword("admin", salt);
    await saveAuthUser(kv, { username: "admin", passwordHash: hash, salt, role: "admin" });
  }
}
