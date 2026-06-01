import type { Animal } from "./types";
import { fmtDate } from "./format";
import { SEX_LABELS } from "./constants";

export const ANIMAL_COLS = [
  { wch: 18 }, { wch: 20 }, { wch: 10 }, { wch: 6 },
  { wch: 18 }, { wch: 10 }, { wch: 14 }, { wch: 14 }, { wch: 12 },
  { wch: 14 }, { wch: 14 }, { wch: 30 }, { wch: 40 }, { wch: 14 },
  { wch: 18 }, { wch: 22 }, { wch: 20 }, { wch: 26 },
  { wch: 24 }, { wch: 20 }, { wch: 60 },
];

export function buildAnimalHeaders(periodLabel: string): string[] {
  return [
    "Nome", "Razza", "Sesso", "Anni", "Mesi aggiuntivi", "Taglia", "Fascia d'età",
    "Stato", "Vaccinato", "Sterilizzato", "Microchippato", "Tag personalità", "Descrizione",
    "Data arrivo", "Data creazione", "Ultimo aggiornamento",
    `Visite ${periodLabel}`, `Clic contatta ${periodLabel}`,
    "Data ultima prenotazione", "Data ultima adozione", "Storico stati completo",
  ];
}

export function animalToRow(
  animal: Animal,
  viewCount: number,
  contactCount: number
): (string | number)[] {
  const history = animal.statusHistory ?? [];
  const lastReserved = [...history].reverse().find((e) => e.status === "riservato");
  const lastAdopted = [...history].reverse().find((e) => e.status === "adottato");
  const historyStr = history
    .map((e) => `${e.status} ${fmtDate(e.changedAt.slice(0, 10))} ${e.changedAt.slice(11, 16)}`)
    .join(" → ");
  return [
    animal.name, animal.breed,
    SEX_LABELS[animal.sex],
    animal.ageYears, animal.ageMonths, animal.size, animal.ageCategory, animal.status,
    animal.isVaccinated ? "Sì" : "No",
    animal.isSterilized ? "Sì" : "No",
    animal.isMicrochipped ? "Sì" : "No",
    animal.personalityTags.join(", "),
    animal.description,
    fmtDate(animal.arrivalDate),
    fmtDate(animal.createdAt.slice(0, 10)),
    fmtDate(animal.updatedAt.slice(0, 10)),
    viewCount,
    contactCount,
    lastReserved ? fmtDate(lastReserved.changedAt.slice(0, 10)) : "",
    lastAdopted ? fmtDate(lastAdopted.changedAt.slice(0, 10)) : "",
    historyStr,
  ];
}
