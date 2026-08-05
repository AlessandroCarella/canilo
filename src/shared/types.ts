/**
 * Typed configuration object used throughout the application.
 * Canonical definition — both api.ts (client) and site.config.ts (worker) import from here.
 */
export interface SiteConfig {
  /** Display name of the shelter shown in the header and page title. */
  shelterName: string;
  /** Street address displayed in the footer and contact section. */
  shelterAddress: string;
  /** City name displayed alongside the address. */
  shelterCity: string;
  /** WhatsApp contact number in international format without the leading `+` (e.g. `"393331234567"`). */
  whatsappNumber: string;
  /** URL-encoded default message pre-filled in the WhatsApp chat window. */
  whatsappDefaultMessage: string;
  /** Google reCAPTCHA v2 public site key, sourced from `[vars].RECAPTCHA_SITE_KEY`.
   *  Empty string disables the captcha challenge entirely. */
  recaptchaSiteKey: string;
}

export type AnimalType  = "cane";
export type Sex         = "M" | "F";
export type Size        = "piccolo" | "medio" | "grande";
export type AgeCategory = "cucciolo" | "adulto" | "anziano";
export type Status      = "disponibile" | "adottato";

/**
 * An animal profile stored in the shelter's KV namespace.
 *
 * `ageYears` and `ageMonths` are kept separate so puppies under one year can
 * be described accurately (e.g. `ageYears: 0, ageMonths: 6`).
 *
 * `primaryMediaKey` and `mediaKeys` hold R2 object keys (not URLs).
 * Generate signed or public URLs in the worker layer when needed.
 */
export interface Animal {
  /** Slug derived from the animal's name (e.g. "buddy", "buddy-1"). Unique within the shelter. */
  id: string;
  /** Always "cane". Legacy records without this field are treated as "cane". */
  animal: AnimalType;
  name: string;
  breed: string;
  ageYears: number;
  /** Additional months on top of `ageYears`. Useful for puppies under 1 year. */
  ageMonths: number;
  sex: Sex;
  size: Size;
  ageCategory: AgeCategory;
  description: string;
  isVaccinated: boolean;
  isSterilized: boolean;
  isMicrochipped: boolean;
  personalityTags: string[];
  /** ISO date string (e.g. `"2024-03-15"`). */
  arrivalDate: string;
  status: Status;
  /** True once a visitor has opened the WhatsApp contact flow for this dog. */
  isContacted: boolean;
  /** R2 object key for the main listing photo. */
  primaryMediaKey: string;
  /** R2 object keys for all photos and videos associated with this dog. */
  mediaKeys: string[];
  /** ISO 8601 timestamp set at creation. */
  createdAt: string;
  /** ISO 8601 timestamp updated on every save. */
  updatedAt: string;
  /** Ordered log of status transitions. Each entry is the status transitioned *to* plus an ISO timestamp. Changes that are reversed within 12 hours are cancelled out and removed from the log. */
  statusHistory?: Array<{ status: Status; changedAt: string }>;
}

export interface Banner {
  imageUrl: string;
  title: string;
  body: string;
  linkUrl: string;
}

/** User role — "admin" can manage animals and users; "user" has read-only admin access. */
export type Role = "admin" | "user";

/** Payload for creating a new animal. Server assigns id, primaryMediaKey, status, isContacted, createdAt, updatedAt. */
export type CreateAnimalPayload = Omit<
  Animal,
  "id" | "primaryMediaKey" | "status" | "isContacted" | "createdAt" | "updatedAt" | "statusHistory"
>;

/** Payload for a full update of an existing animal. Server updates primaryMediaKey, updatedAt, and status history. */
export type UpdateAnimalPayload = Omit<
  Animal,
  "id" | "primaryMediaKey" | "createdAt" | "updatedAt" | "statusHistory"
>;

/** @deprecated Use Animal. */
export type Dog = Animal;
