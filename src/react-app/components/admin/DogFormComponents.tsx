/**
 * Barrel — re-exports all animal-form primitives from their individual files.
 * Import directly from the sub-files for tree-shaking; use this for convenience.
 */
import { useState } from "react";
import type { AnimalType, Sex, Size, AgeCategory } from "../../../shared/types";
import { SectionCard, Toast } from "../ui";
export { SectionCard, Toast };
export { Toggle } from "./Toggle";
export { TagChipPicker } from "./TagChipPicker";
export { MediaUploader } from "./MediaUploader";
export { AnimalFormBody, DogFormBody } from "./AnimalFormBody";

// ── Types ──────────────────────────────────────────────────────────────────

export interface MediaItem {
  localId: string;
  file: File;
  key: string | null;
  status: "uploading" | "done" | "error";
  errorMsg: string;
}

export interface DogFormState {
  animalType: AnimalType;
  name: string;
  breed: string;
  ageYears: number;
  ageMonths: number;
  sex: Sex;
  size: Size;
  ageCategory: AgeCategory;
  isVaccinated: boolean;
  isSterilized: boolean;
  isMicrochipped: boolean;
  selectedTags: string[];
  customTags: string[];
  customTag: string;
  description: string;
  arrivalDate: string;
}

export type SetField = <K extends keyof DogFormState>(key: K, value: DogFormState[K]) => void;

const DEFAULT_FORM_STATE: DogFormState = {
  animalType: "cane",
  name: "",
  breed: "",
  ageYears: 0,
  ageMonths: 0,
  sex: "M",
  size: "medio",
  ageCategory: "adulto",
  isVaccinated: false,
  isSterilized: false,
  isMicrochipped: false,
  selectedTags: [],
  customTags: [],
  customTag: "",
  description: "",
  arrivalDate: new Date().toISOString().slice(0, 10),
};

// ── Pill ───────────────────────────────────────────────────────────────────

export function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        borderRadius: "9999px",
        padding: "0.4rem 1.1rem",
        fontSize: "0.875rem",
        fontWeight: 500,
        cursor: "pointer",
        border: active ? "1px solid #1e3a5f" : "1px solid #d1d5db",
        background: active ? "var(--color-admin)" : "#fff",
        color: active ? "#fff" : "var(--color-admin)",
        whiteSpace: "normal" as const,
      }}
    >
      {children}
    </button>
  );
}

// ── useAnimalForm hook ─────────────────────────────────────────────────────

export function useAnimalForm() {
  const [state, setState] = useState<DogFormState>(DEFAULT_FORM_STATE);
  const setField: SetField = (key, value) => setState((prev) => ({ ...prev, [key]: value }));
  const resetForm = (patch: Partial<DogFormState>) => setState((prev) => ({ ...prev, ...patch }));
  return { ...state, setField, resetForm };
}

/** @deprecated Use useAnimalForm */ export const useDogForm = useAnimalForm;
