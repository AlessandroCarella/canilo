/**
 * Mock data for the public cats list/detail pages.
 *
 * `primaryMediaKey` and `mediaKeys` are intentionally empty so the PawIcon
 * placeholder renders — no real R2 image URLs are required.
 */

export interface Cat {
  id: string;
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
  status: "disponibile" | "riservato" | "adottato";
  isContacted: boolean;
  primaryMediaKey: string;
  mediaKeys: string[];
  createdAt: string;
  updatedAt: string;
}

export const MOCK_CATS: Cat[] = [
  {
    id: "c1a2b3d4-0001-4000-8000-000000000001",
    name: "Luna",
    breed: "Europeo a pelo corto",
    ageYears: 2,
    ageMonths: 3,
    sex: "F",
    size: "medio",
    ageCategory: "adulto",
    description:
      "Luna è una gattina dolcissima e curiosa. Ama le coccole sul divano e giocare con il laser. Va d'accordo con altri gatti tranquilli e si abitua facilmente alla vita in appartamento.",
    isVaccinated: true,
    isSterilized: true,
    isMicrochipped: true,
    personalityTags: ["Affettuosa", "Giocosa", "Adatta ad appartamento"],
    arrivalDate: "2025-09-12",
    status: "disponibile",
    isContacted: false,
    primaryMediaKey: "",
    mediaKeys: [],
    createdAt: "2025-09-12T10:00:00.000Z",
    updatedAt: "2025-09-12T10:00:00.000Z",
  },
  {
    id: "c1a2b3d4-0001-4000-8000-000000000002",
    name: "Micio",
    breed: "Europeo a pelo lungo",
    ageYears: 0,
    ageMonths: 5,
    sex: "M",
    size: "piccolo",
    ageCategory: "cucciolo",
    description:
      "Micio è un cucciolo vivace e socievole, trovato in strada e portato in canile pochi mesi fa. Cerca una famiglia paziente che lo aiuti a crescere sereno.",
    isVaccinated: true,
    isSterilized: false,
    isMicrochipped: true,
    personalityTags: ["Giocoso", "Socievole", "Buono con i bambini"],
    arrivalDate: "2026-02-08",
    status: "disponibile",
    isContacted: false,
    primaryMediaKey: "",
    mediaKeys: [],
    createdAt: "2026-02-08T09:30:00.000Z",
    updatedAt: "2026-02-08T09:30:00.000Z",
  },
  {
    id: "c1a2b3d4-0001-4000-8000-000000000003",
    name: "Birba",
    breed: "Siamese",
    ageYears: 4,
    ageMonths: 0,
    sex: "F",
    size: "medio",
    ageCategory: "adulto",
    description:
      "Birba è una siamese elegante e indipendente. Preferisce ambienti tranquilli e una persona di riferimento a cui affezionarsi.",
    isVaccinated: true,
    isSterilized: true,
    isMicrochipped: true,
    personalityTags: ["Indipendente", "Tranquilla e docile", "Affettuosa"],
    arrivalDate: "2025-06-22",
    status: "riservato",
    isContacted: true,
    primaryMediaKey: "",
    mediaKeys: [],
    createdAt: "2025-06-22T14:15:00.000Z",
    updatedAt: "2026-03-01T11:00:00.000Z",
  },
  {
    id: "c1a2b3d4-0001-4000-8000-000000000004",
    name: "Pepe",
    breed: "Europeo",
    ageYears: 10,
    ageMonths: 6,
    sex: "M",
    size: "grande",
    ageCategory: "anziano",
    description:
      "Pepe è un gatto anziano dal carattere mite. Ha trovato la sua casa per sempre dopo tanti anni in canile.",
    isVaccinated: true,
    isSterilized: true,
    isMicrochipped: true,
    personalityTags: ["Tranquillo e docile", "Affettuoso"],
    arrivalDate: "2024-11-05",
    status: "adottato",
    isContacted: true,
    primaryMediaKey: "",
    mediaKeys: [],
    createdAt: "2024-11-05T08:00:00.000Z",
    updatedAt: "2026-01-20T16:45:00.000Z",
  },
  {
    id: "c1a2b3d4-0001-4000-8000-000000000005",
    name: "Mimi",
    breed: "Certosino",
    ageYears: 1,
    ageMonths: 8,
    sex: "F",
    size: "piccolo",
    ageCategory: "adulto",
    description:
      "Mimi è una piccola gattina certosina dal manto grigio splendente. Timida all'inizio, una volta in confidenza diventa una compagna fedele e affettuosa.",
    isVaccinated: true,
    isSterilized: true,
    isMicrochipped: true,
    personalityTags: ["Timida con gli estranei", "Affettuosa", "Adatta ad appartamento"],
    arrivalDate: "2026-01-18",
    status: "disponibile",
    isContacted: false,
    primaryMediaKey: "",
    mediaKeys: [],
    createdAt: "2026-01-18T12:00:00.000Z",
    updatedAt: "2026-01-18T12:00:00.000Z",
  },
];
