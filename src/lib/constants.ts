import type { Dog } from "./types";

/** Italian display labels for dog size values. */
export const SIZE_LABELS: Record<Dog["size"], string> = {
  piccolo: "Piccolo",
  medio: "Medio",
  grande: "Grande",
};

/** Italian display labels for dog sex values. */
export const SEX_LABELS: Record<Dog["sex"], string> = {
  M: "Maschio",
  F: "Femmina",
};

/** Italian display labels for dog age category values. */
export const AGE_CATEGORY_LABELS: Record<Dog["ageCategory"], string> = {
  cucciolo: "Cucciolo",
  adulto: "Adulto",
  anziano: "Anziano",
};

/** Italian display labels for adoption status values. */
export const STATUS_LABELS: Record<Dog["status"], string> = {
  disponibile: "Disponibile",
  riservato: "Riservato",
  adottato: "Adottato",
};

/** Background and text colors for each adoption status. */
export const STATUS_COLORS: Record<Dog["status"], { bg: string; color: string }> = {
  disponibile: { bg: "var(--color-success)",  color: "#fff" },
  riservato:   { bg: "var(--color-accent)",   color: "#fff" },
  adottato:    { bg: "var(--color-text-muted)", color: "#fff" },
};

/**
 * Predefined personality trait tags shown in the dog profile form and detail
 * page. Shelter staff may pick any subset of these when adding or editing a
 * dog profile.
 */
export const PERSONALITY_TAGS: string[] = [
  "Buono con i bambini",
  "Buono con altri cani",
  "Ha bisogno di spazio",
  "Adatto a principianti",
  "Adatto ad appartamento",
  "Molto energico",
  "Tranquillo e docile",
  "Socievole",
  "Giocoso",
  "Affettuoso",
  "Indipendente",
  "Protettivo",
  "Facile da addestrare",
  "Timido con gli estranei",
];
