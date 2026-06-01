import { zipSync, strToU8 } from "fflate";
import * as XLSX from "xlsx";
import { type Hono } from "hono";
import type { AppType } from "../middleware";
import { getAllAnimals } from "../../lib/server/kv";
import type { Animal } from "../../shared/types";
import { ANIMAL_COLS, buildAnimalHeaders, animalToRow } from "../../shared/excel-report";
import { dogIdFromPageKey } from "../../shared/pageRoutes";

function toSlug(name: string): string {
  return (name ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "animale";
}

function uniqueFolderNames(animals: Animal[]): string[] {
  const seen = new Map<string, number>();
  return animals.map((a) => {
    const base = toSlug(a.name);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  });
}

/**
 * Registers the admin backup endpoint.
 *
 * Returns a ZIP containing:
 *   animals/dogs/dogs.json          — all dog profiles
 *   animals/dogs/{name-slug}/       — dog media files
 *   animals/cats/cats.json          — all cat profiles
 *   animals/cats/{name-slug}/       — cat media files
 *   statistiche.xlsx                — all-time stats workbook (Animali sheet + Visite giornaliere sheet)
 *
 * @endpoint GET /api/admin/backup
 */
export function registerBackupRoute(router: Hono<AppType>): void {
  router.get("/api/admin/backup", async (c) => {
    const today = new Date().toISOString().slice(0, 10);
    const allAnimals = await getAllAnimals(c.env.KV);
    const dogs = allAnimals.filter((a) => a.animal === "cane");
    const cats = allAnimals.filter((a) => a.animal === "gatto");
    const dogFolders = uniqueFolderNames(dogs);
    const catFolders = uniqueFolderNames(cats);

    // Collect all-time view counts from KV
    const viewsByDate: Record<string, Record<string, number>> = {};
    let cursor: string | undefined;
    while (true) {
      const result = await c.env.KV.list({ prefix: "stats:views:", cursor });
      for (const { name } of result.keys) {
        const raw = await c.env.KV.get(name);
        if (raw === null) continue;
        viewsByDate[name.slice("stats:views:".length)] = JSON.parse(raw) as Record<string, number>;
      }
      if (result.list_complete) break;
      cursor = result.cursor;
    }

    // Collect all-time unique-visitor counts from KV
    const uniqueVisitorsByDate: Record<string, number> = {};
    cursor = undefined;
    while (true) {
      const result: KVNamespaceListResult<unknown, string> = await c.env.KV.list({ prefix: "stats:uniq:", cursor });
      for (const { name } of result.keys) {
        const raw = await c.env.KV.get(name);
        if (raw !== null) {
          uniqueVisitorsByDate[name.slice("stats:uniq:".length)] =
            Object.keys(JSON.parse(raw) as Record<string, 1>).length;
        }
      }
      if (result.list_complete) break;
      cursor = result.cursor;
    }

    // Collect all-time contact counts from KV
    const contactsMap: Record<string, number> = {};
    cursor = undefined;
    while (true) {
      const result: KVNamespaceListResult<unknown, string> = await c.env.KV.list({ prefix: "stats:contacts:", cursor });
      for (const { name } of result.keys) {
        const raw = await c.env.KV.get(name);
        if (raw !== null) {
          contactsMap[name.slice("stats:contacts:".length)] = parseInt(raw, 10) || 0;
        }
      }
      if (result.list_complete) break;
      cursor = result.cursor;
    }

    type ZipEntries = Record<string, Uint8Array>;
    const zipEntries: ZipEntries = {};

    zipEntries["animals/dogs/dogs.json"] = strToU8(JSON.stringify(dogs, null, 2));
    for (let i = 0; i < dogs.length; i++) {
      for (const mediaKey of dogs[i].mediaKeys ?? []) {
        if (!mediaKey) continue;
        const obj = await c.env.MEDIA.get(mediaKey);
        if (!obj) continue;
        zipEntries[`animals/dogs/${dogFolders[i]}/${mediaKey}`] = new Uint8Array(await obj.arrayBuffer());
      }
    }

    zipEntries["animals/cats/cats.json"] = strToU8(JSON.stringify(cats, null, 2));
    for (let i = 0; i < cats.length; i++) {
      for (const mediaKey of cats[i].mediaKeys ?? []) {
        if (!mediaKey) continue;
        const obj = await c.env.MEDIA.get(mediaKey);
        if (!obj) continue;
        zipEntries[`animals/cats/${catFolders[i]}/${mediaKey}`] = new Uint8Array(await obj.arrayBuffer());
      }
    }

    // Aggregate all-time views per dog across all dates
    const allTimeViewsByDog: Record<string, number> = {};
    for (const dayData of Object.values(viewsByDate)) {
      for (const [pageKey, count] of Object.entries(dayData)) {
        const dogId = dogIdFromPageKey(pageKey);
        if (dogId) allTimeViewsByDog[dogId] = (allTimeViewsByDog[dogId] ?? 0) + count;
      }
    }

    // Build xlsx workbook
    const wb = XLSX.utils.book_new();

    const headers = buildAnimalHeaders("(tutto il periodo)");
    const wsAnimali = XLSX.utils.aoa_to_sheet([
      headers,
      ...allAnimals.map((a) => animalToRow(a, allTimeViewsByDog[a.id] ?? 0, contactsMap[a.id] ?? 0)),
    ]);
    wsAnimali["!cols"] = ANIMAL_COLS;
    XLSX.utils.book_append_sheet(wb, wsAnimali, "Animali");

    const dailyRows = Object.entries(viewsByDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, pageMap]) => {
        const totalViews = Object.values(pageMap).reduce((s, n) => s + n, 0);
        return [date, uniqueVisitorsByDate[date] ?? 0, totalViews];
      });
    const wsVisite = XLSX.utils.aoa_to_sheet([
      ["Data", "Visitatori unici", "Pagine visitate"],
      ...dailyRows,
    ]);
    wsVisite["!cols"] = [{ wch: 12 }, { wch: 18 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, wsVisite, "Visite giornaliere");

    const xlsxBuf = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as Uint8Array;
    zipEntries["statistiche.xlsx"] = xlsxBuf;

    const zipped = zipSync(zipEntries);
    return new Response(zipped, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="canilo-backup-${today}.zip"`,
      },
    });
  });
}
