import type { Dog, Banner } from "./types";
export type { Banner } from "./types";

/**
 * Shelter display configuration returned by `GET /api/config`.
 * Mirrors `SiteConfig` from `config/site.config.ts` — redefined here so the
 * React app does not import from the worker-side config module.
 */
export interface SiteConfig {
  shelterName: string;
  shelterAddress: string;
  shelterCity: string;
  /** International format without leading `+` (e.g. `"393331234567"`). */
  whatsappNumber: string;
  /** Pre-filled message used in WhatsApp deep-links. */
  whatsappDefaultMessage: string;
}

/**
 * Response shape returned by `GET /api/admin/stats`.
 */
export interface StatsResponse {
  /** Daily page-view counts keyed by date (`YYYY-MM-DD`) then page name. */
  views: Record<string, Record<string, number>>;
  /** Total contact-link clicks keyed by dog UUID. */
  contacts: Record<string, number>;
  /** Daily unique visitor counts keyed by date (`YYYY-MM-DD`). */
  uniqueVisitors: Record<string, number>;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const TOKEN_KEY = "canilo_auth_token";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function storeToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  return res.json() as Promise<T>;
}

function authHeaders(extra?: HeadersInit): Headers {
  const h = new Headers(extra);
  const token = getStoredToken();
  if (token) h.set("Authorization", `Bearer ${token}`);
  return h;
}

async function authFetchJSON<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = authHeaders(init.headers);
  const res = await fetch(url, { ...init, headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url}`);
  return res.json() as Promise<T>;
}

async function authFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const headers = authHeaders(init.headers);
  return fetch(url, { ...init, headers });
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Fetches the shelter's display configuration from the worker.
 *
 * @returns Resolved `SiteConfig` with shelter name, address, city, and
 *   WhatsApp contact details.
 * @endpoint `GET /api/config`
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  return fetchJSON<SiteConfig>("/api/config");
}

/**
 * Returns every dog profile available for adoption.
 *
 * @returns Array of `Dog` objects in insertion order, or `[]` if none exist.
 * @endpoint `GET /api/dogs`
 */
export async function getAllDogs(): Promise<Dog[]> {
  return fetchJSON<Dog[]>("/api/dogs");
}

/**
 * Returns a single dog profile by its UUID.
 *
 * @param id - The dog's UUID.
 * @returns The matching `Dog`, or `null` if the worker returned 404.
 * @endpoint `GET /api/dogs/:id`
 */
export async function getDogById(id: string): Promise<Dog | null> {
  const res = await fetch(`/api/dogs/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/dogs/${id}`);
  return res.json() as Promise<Dog>;
}

/**
 * Records a WhatsApp contact-link click for a dog.
 * Call this when the visitor taps the WhatsApp CTA for a specific dog.
 *
 * @param dogId - UUID of the dog whose contact counter should be incremented.
 * @endpoint `POST /api/dogs/:id/contact`
 */
export async function recordContact(dogId: string): Promise<void> {
  const res = await fetch(`/api/dogs/${dogId}/contact`, { method: "POST" });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/dogs/${dogId}/contact`);
}

/**
 * Returns the current homepage banner, or `null` if none is configured.
 *
 * @endpoint `GET /api/banner`
 */
export async function getBanner(): Promise<Banner | null> {
  const res = await fetch("/api/banner");
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/banner`);
  return res.json() as Promise<Banner>;
}

/**
 * Replaces the homepage banner.
 *
 * @param banner - Banner fields to persist.
 * @endpoint `PUT /api/banner`
 */
export async function updateBanner(banner: Banner): Promise<Banner> {
  return authFetchJSON<Banner>("/api/banner", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(banner),
  });
}

/** Payload for creating a new animal via `POST /api/dogs`. */
export interface CreateDogPayload {
  animal: "cane" | "gatto";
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
}

/**
 * Uploads a single media file to R2 via the worker.
 * @returns The R2 object key assigned to the uploaded file.
 * @endpoint `POST /api/imagesVideo/upload`
 */
export async function uploadMedia(file: File): Promise<{ key: string }> {
  const fd = new FormData();
  fd.append("file", file);
  return authFetchJSON<{ key: string }>("/api/imagesVideo/upload", { method: "POST", body: fd });
}

/**
 * Creates a new dog profile in KV with the given payload.
 * Media must be uploaded first via `uploadMedia()`; pass their keys in `mediaKeys`.
 * @returns The newly created `Dog` as persisted.
 * @endpoint `POST /api/dogs`
 */
export async function createDog(payload: CreateDogPayload): Promise<Dog> {
  return authFetchJSON<Dog>("/api/dogs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/**
 * Updates the adoption status of a dog.
 *
 * @param id - UUID of the dog to update.
 * @param status - The new adoption status.
 * @returns The updated `Dog` as persisted.
 * @endpoint `PATCH /api/dogs/:id`
 */
export async function updateDogStatus(id: string, status: Dog["status"]): Promise<Dog> {
  return authFetchJSON<Dog>(`/api/dogs/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
}

/**
 * Deletes a dog profile and all associated R2 media.
 *
 * @param id - UUID of the dog to delete.
 * @endpoint `DELETE /api/dogs/:id`
 */
export async function removeDog(id: string): Promise<void> {
  const res = await authFetch(`/api/dogs/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/dogs/${id}`);
}

// ---------------------------------------------------------------------------
// Admin API
// ---------------------------------------------------------------------------

/**
 * Returns all dog profiles (admin view — may include non-public entries).
 *
 * @returns Array of all `Dog` objects.
 * @endpoint `GET /api/admin/dogs`
 */
export async function adminGetAllDogs(): Promise<Dog[]> {
  return authFetchJSON<Dog[]>("/api/admin/dogs");
}

/**
 * Creates a new dog profile, including optional media uploads.
 *
 * @param data - `FormData` containing the dog's fields and any attached media
 *   files. The worker is responsible for uploading files to R2 and generating
 *   the resulting `primaryMediaKey` / `mediaKeys`.
 * @returns The newly created `Dog` as persisted in KV.
 * @endpoint `POST /api/admin/dogs`
 */
export async function adminSaveDog(data: FormData): Promise<Dog> {
  return authFetchJSON<Dog>("/api/admin/dogs", { method: "POST", body: data });
}

/**
 * Payload for fully updating an existing animal via `PUT /api/admin/dogs/:id`.
 * All fields must be provided; the worker merges with timestamps automatically.
 */
export interface UpdateDogPayload {
  animal: "cane" | "gatto";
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
  status: Dog["status"];
  isContacted: boolean;
}

/**
 * Updates an existing dog profile with the provided JSON payload.
 *
 * @param id - UUID of the dog to update.
 * @param payload - All dog fields. Media must be uploaded first via
 *   `uploadMedia()`; pass their keys in `payload.mediaKeys`.
 * @returns The updated `Dog` as persisted in KV.
 * @endpoint `PUT /api/admin/dogs/:id`
 */
export async function adminUpdateDog(id: string, payload: UpdateDogPayload): Promise<Dog> {
  return authFetchJSON<Dog>(`/api/admin/dogs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/**
 * Deletes a dog profile and its associated media from R2.
 *
 * @param id - UUID of the dog to delete.
 * @endpoint `DELETE /api/admin/dogs/:id`
 */
export async function adminDeleteDog(id: string): Promise<void> {
  const res = await authFetch(`/api/admin/dogs/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/admin/dogs/${id}`);
}

/**
 * Returns the current public shelter stats: available and adopted dog counts.
 *
 * @returns `PublicStatsResponse` with `disponibili` and `adottati` counts.
 * @endpoint `GET /api/stats`
 */
export interface PublicStatsResponse {
  caniDisponibili: number;
  caniAdottati: number;
  gattiDisponibili: number;
  gattiAdottati: number;
}

/** Fetches public adoption statistics (disponibili/adottati counts) from the API. */
export async function getPublicStats(): Promise<PublicStatsResponse> {
  return fetchJSON<PublicStatsResponse>("/api/stats");
}

const VISITOR_ID_KEY = "canilo_visitor_id";

function getOrCreateVisitorId(): string {
  let id = localStorage.getItem(VISITOR_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VISITOR_ID_KEY, id);
  }
  return id;
}

/**
 * Records a page view for the given page identifier.
 * Call this on mount for every public page.
 *
 * @param page - Free-form page identifier (e.g. `"/"`, `"dog:abc123"`).
 * @endpoint `POST /api/stats/pageview`
 */
export async function recordPageView(page: string): Promise<void> {
  const visitorId = getOrCreateVisitorId();
  const res = await fetch("/api/stats/pageview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ page, visitorId }),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/stats/pageview`);
}

/**
 * Tracks a general (non-dog-specific) WhatsApp contact event.
 *
 * @endpoint `POST /api/stats/contact`
 */
export async function trackGeneralContact(): Promise<void> {
  const res = await fetch("/api/stats/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dog_id: "general" }),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/stats/contact`);
}

/**
 * Returns aggregated view and contact stats for the given date range.
 *
 * @param from - Start date, inclusive, in `YYYY-MM-DD` format.
 * @param to   - End date, inclusive, in `YYYY-MM-DD` format.
 * @returns `StatsResponse` containing daily view counts and per-dog contact
 *   click totals.
 * @endpoint `GET /api/admin/stats?from=YYYY-MM-DD&to=YYYY-MM-DD`
 */
export async function adminGetStats(from: string, to: string): Promise<StatsResponse> {
  const params = new URLSearchParams({ from, to });
  return authFetchJSON<StatsResponse>(`/api/admin/stats?${params}`);
}

/**
 * Downloads the admin KV backup as a zip Blob.
 * @endpoint GET /api/admin/backup
 */
export async function downloadBackup(): Promise<Blob> {
  const res = await authFetch("/api/admin/backup");
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/admin/backup`);
  return res.blob();
}

// ---------------------------------------------------------------------------
// Auth & user management API
// ---------------------------------------------------------------------------

/** Lists all registered usernames. Admin only. */
export async function listUsers(): Promise<string[]> {
  return authFetchJSON<string[]>("/api/admin/users");
}

/** Creates a new user account. Admin only. */
export async function createUser(username: string, password: string): Promise<void> {
  await authFetchJSON("/api/admin/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
}

/** Changes the password for a user. Non-admins must supply their current password. */
export async function changePassword(username: string, currentPassword: string, newPassword: string): Promise<void> {
  await authFetchJSON(`/api/admin/users/${encodeURIComponent(username)}/password`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

/** Deletes a user account. Admin only. */
export async function deleteAdminUser(username: string): Promise<void> {
  const res = await authFetch(`/api/admin/users/${encodeURIComponent(username)}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`${res.status} — eliminazione utente fallita`);
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

/** Logs in and returns the JWT token and username. */
export async function apiLogin(
  username: string,
  password: string
): Promise<{ token: string; username: string }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = (await res.json()) as { error: string };
    throw new Error(err.error || "Login fallito");
  }
  return res.json() as Promise<{ token: string; username: string }>;
}

/** Verifies a stored token and returns the user info, or null if invalid/expired. */
export async function apiCheckAuth(token: string): Promise<{ username: string } | null> {
  const res = await fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) return null;
  return res.json() as Promise<{ username: string }>;
}

/** Invalidates the token server-side. Ignores network errors. */
export async function apiLogout(token: string): Promise<void> {
  await fetch("/api/auth/logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}
