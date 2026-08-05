import type { Animal, Banner, SiteConfig, CreateAnimalPayload, UpdateAnimalPayload, Role } from "../../shared/types";
export type { AnimalType, Sex, Size, AgeCategory, Status, SiteConfig, Role, Animal, CreateAnimalPayload, UpdateAnimalPayload } from "../../shared/types";

/** @deprecated Use Animal */
export type Dog = Animal;
/** @deprecated Use CreateAnimalPayload from shared/types */
export type CreateDogPayload = CreateAnimalPayload;
/** @deprecated Use UpdateAnimalPayload from shared/types */
export type UpdateDogPayload = UpdateAnimalPayload;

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

/**
 * Response shape returned by `GET /api/stats`.
 */
export interface PublicStatsResponse {
  disponibili: number;
  adottati: number;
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
 * Returns every animal profile available for adoption.
 *
 * @returns Array of `Animal` objects in insertion order, or `[]` if none exist.
 * @endpoint `GET /api/dogs`
 */
export async function getAllAnimals(): Promise<Animal[]> {
  return fetchJSON<Animal[]>("/api/dogs");
}

/** @deprecated Use getAllAnimals */
export const getAllDogs = getAllAnimals;

/**
 * Returns a single animal profile by its slug id.
 *
 * @param id - The animal's slug id.
 * @returns The matching `Animal`, or `null` if the worker returned 404.
 * @endpoint `GET /api/dogs/:id`
 */
export async function getAnimalById(id: string): Promise<Animal | null> {
  const res = await fetch(`/api/dogs/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/dogs/${id}`);
  return res.json() as Promise<Animal>;
}

/** @deprecated Use getAnimalById */
export const getDogById = getAnimalById;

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
 * Creates a new animal profile in KV with the given payload.
 * Media must be uploaded first via `uploadMedia()`; pass their keys in `mediaKeys`.
 * @returns The newly created `Animal` as persisted.
 * @endpoint `POST /api/dogs`
 */
export async function createAnimal(payload: CreateAnimalPayload): Promise<Animal> {
  return authFetchJSON<Animal>("/api/dogs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/** @deprecated Use createAnimal */
export const createDog = createAnimal;

/**
 * Updates the adoption status of an animal.
 *
 * @param id - Slug id of the animal.
 * @param status - The new adoption status.
 * @returns The updated `Animal` as persisted.
 * @endpoint `PATCH /api/dogs/:id`
 */
export async function updateAnimalStatus(id: string, status: Animal["status"]): Promise<Animal> {
  return authFetchJSON<Animal>(`/api/dogs/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
}

/** @deprecated Use updateAnimalStatus */
export const updateDogStatus = updateAnimalStatus;

/**
 * Deletes an animal profile and all associated R2 media.
 *
 * @param id - Slug id of the animal.
 * @endpoint `DELETE /api/admin/dogs/:id`
 */
export async function removeAnimal(id: string): Promise<void> {
  const res = await authFetch(`/api/admin/dogs/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/admin/dogs/${id}`);
}

/** @deprecated Use removeAnimal */
export const removeDog = removeAnimal;

// ---------------------------------------------------------------------------
// Admin API
// ---------------------------------------------------------------------------

/**
 * Updates an existing animal profile with the provided JSON payload.
 *
 * @param id - Slug id of the animal.
 * @param payload - All animal fields. Media must be uploaded first via
 *   `uploadMedia()`; pass their keys in `payload.mediaKeys`.
 * @returns The updated `Animal` as persisted in KV.
 * @endpoint `PUT /api/admin/dogs/:id`
 */
export async function adminUpdateAnimal(id: string, payload: UpdateAnimalPayload): Promise<Animal> {
  return authFetchJSON<Animal>(`/api/admin/dogs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

/** @deprecated Use adminUpdateAnimal */
export const adminUpdateDog = adminUpdateAnimal;

/** Fetches public adoption statistics (disponibili/adottati counts) from the API. */
export async function getStats(): Promise<PublicStatsResponse> {
  return fetchJSON<PublicStatsResponse>("/api/stats");
}

/** @deprecated Use getStats */ export const getPublicStats = getStats;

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
 * When the caller's IP has loaded the site too many times in a short window the
 * worker replies `429 { captchaRequired: true }` instead of recording the view;
 * this function then resolves with `{ captchaRequired: true }` so the UI can
 * present a captcha. All other non-OK responses throw.
 *
 * @param page - Free-form page identifier (e.g. `"/"`, `"dog:abc123"`).
 * @endpoint `POST /api/stats/pageview`
 */
export async function recordPageView(page: string): Promise<{ captchaRequired: boolean }> {
  const visitorId = getOrCreateVisitorId();
  const res = await fetch("/api/stats/pageview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ page, visitorId }),
  });
  if (res.status === 429) {
    const data = (await res.json().catch(() => ({}))) as { captchaRequired?: boolean };
    if (data.captchaRequired) return { captchaRequired: true };
  }
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/stats/pageview`);
  return { captchaRequired: false };
}

/**
 * Submits a solved reCAPTCHA v2 token to the worker. On success the caller's
 * page-load rate-limit counter is cleared and tracking resumes.
 *
 * @param token - The `g-recaptcha-response` token from the widget.
 * @returns `true` if the worker accepted the token.
 * @endpoint `POST /api/captcha/verify`
 */
export async function verifyCaptcha(token: string): Promise<boolean> {
  const res = await fetch("/api/captcha/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token }),
  });
  return res.ok;
}

/**
 * Records a general (non-dog-specific) WhatsApp contact event from the contact page.
 *
 * @endpoint `POST /api/stats/contact`
 */
export async function recordGeneralContact(): Promise<void> {
  const res = await fetch("/api/stats/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dog_id: "general" }),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — /api/stats/contact`);
}

/** @deprecated Use recordGeneralContact */ export const trackGeneralContact = recordGeneralContact;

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

/** Logs in and returns the JWT token, username, and role. */
export async function login(
  username: string,
  password: string
): Promise<{ token: string; username: string; role: Role }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = (await res.json()) as { error: string };
    throw new Error(err.error || "Login fallito");
  }
  return res.json() as Promise<{ token: string; username: string; role: Role }>;
}

/** Verifies a stored token and returns the user info, or null if invalid/expired. */
export async function checkAuth(token: string): Promise<{ username: string; role: Role } | null> {
  const res = await fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) return null;
  return res.json() as Promise<{ username: string; role: Role }>;
}

/** Invalidates the token server-side. Ignores network errors. */
export async function logout(token: string): Promise<void> {
  await fetch("/api/auth/logout", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}

/** @deprecated Use login */ export const apiLogin = login;
/** @deprecated Use checkAuth */ export const apiCheckAuth = checkAuth;
/** @deprecated Use logout */ export const apiLogout = logout;
