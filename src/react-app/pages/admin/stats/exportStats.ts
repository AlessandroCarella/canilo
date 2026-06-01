import * as XLSX from "xlsx";
import type { Animal } from "../../../../shared/types";
import type { StatsResponse } from "../../../../lib/client/api";
import { fmtDate } from "../../../../shared/format";
import { ANIMAL_COLS, buildAnimalHeaders, animalToRow } from "../../../../shared/excel-report";

export interface ExportStatsParams {
  dogs: Animal[];
  stats: StatsResponse | null;
  dogViewTotals: Record<string, number>;
  dailyViews: { date: string; visite: number; visitatori: number }[];
  dateRange: string[];
  fromInput: string;
  toInput: string;
  disponibili: number;
  riservati: number;
  adottati: number;
  totalContacts: number;
}

export function exportStats(p: ExportStatsParams): void {
  const wb = XLSX.utils.book_new();

  const totalVisite = p.dailyViews.reduce((s, d) => s + d.visite, 0);
  const totalVisitatori = p.dailyViews.reduce((s, d) => s + d.visitatori, 0);
  const summaryData = [
    ["Periodo", `${fmtDate(p.fromInput)} → ${fmtDate(p.toInput)}`],
    ["Giorni", p.dateRange.length],
    [],
    ["Animali disponibili", p.disponibili],
    ["Animali riservati", p.riservati],
    ["Animali adottati", p.adottati],
    [],
    ["Pagine visitate (totale periodo)", totalVisite],
    ["Visitatori unici (totale periodo)", totalVisitatori],
    ["Clic sul bottone contatta (totale periodo)", p.totalContacts],
  ];
  const wsRiepilogo = XLSX.utils.aoa_to_sheet(summaryData);
  wsRiepilogo["!cols"] = [{ wch: 42 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, wsRiepilogo, "Riepilogo");

  const wsDaily = XLSX.utils.aoa_to_sheet([
    ["Data", "Pagine visitate", "Visitatori unici"],
    ...p.dailyViews.map((d) => [d.date, d.visite, d.visitatori]),
  ]);
  wsDaily["!cols"] = [{ wch: 12 }, { wch: 18 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsDaily, "Visite giornaliere");

  const headers = buildAnimalHeaders("nel periodo");
  const wsCani = XLSX.utils.aoa_to_sheet([
    headers,
    ...p.dogs.filter((d) => d.animal !== "gatto").map((d) => animalToRow(d, p.dogViewTotals[d.id] ?? 0, p.stats?.contacts[d.id] ?? 0)),
  ]);
  wsCani["!cols"] = ANIMAL_COLS;
  XLSX.utils.book_append_sheet(wb, wsCani, "Cani");

  const wsGatti = XLSX.utils.aoa_to_sheet([
    headers,
    ...p.dogs.filter((d) => d.animal === "gatto").map((d) => animalToRow(d, p.dogViewTotals[d.id] ?? 0, p.stats?.contacts[d.id] ?? 0)),
  ]);
  wsGatti["!cols"] = ANIMAL_COLS;
  XLSX.utils.book_append_sheet(wb, wsGatti, "Gatti");

  XLSX.writeFile(wb, "canilo-statistiche.xlsx");
}
