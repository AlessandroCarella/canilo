import type { Animal } from "../../../shared/types";
import type { SiteConfig } from "../../../lib/client/api";

const DOG_HASHTAG_POOL = [
  "#adottaunmestizo", "#rescuedog", "#saveadog", "#caniitaliani",
  "#rifugiocani", "#ioadoroicani", "#bestfriend", "#caneadozione",
  "#dogsofinstagram", "#animalidomestici", "#pelosi", "#caneitaliano",
  "#adozionicuccioli", "#nonsivendeadotta",
];

const DOG_SIZE_HASHTAGS: Record<Animal["size"], string[]> = {
  piccolo: ["#canipiccoliadozione", "#razzepiccole"],
  medio:   ["#canimediadozione", "#tagliaMedia"],
  grande:  ["#canigrandiadozione", "#razzeGrandi"],
};

export function buildCaption(
  dog: Animal,
  config: SiteConfig | null,
): { caption: string; hashtags: string } {
  const shelterName = config?.shelterName ?? "Il nostro rifugio";
  const shelterCity = config?.shelterCity ?? "";
  const animalWord = "cane";
  const lines: string[] = [];

  lines.push(`✨ Ciao, sono ${dog.name}! 🐾`);
  lines.push("");

  if (dog.personalityTags.length > 0) {
    const tags = dog.personalityTags;
    let line = `Sono un ${animalWord} ${tags.slice(0, 2).join(", ")}`;
    if (tags.length > 2) line += ` e amo essere ${tags[2]}`;
    lines.push(line + ".");
  }

  if (dog.ageYears > 0) {
    let ageLine = `Ho ${dog.ageYears} ann${dog.ageYears === 1 ? "o" : "i"}`;
    if (dog.ageMonths > 0) ageLine += ` e ${dog.ageMonths} mes${dog.ageMonths === 1 ? "e" : "i"}`;
    lines.push(ageLine + ".");
  } else if (dog.ageMonths > 0) {
    lines.push(`Ho ${dog.ageMonths} mes${dog.ageMonths === 1 ? "e" : "i"}.`);
  }

  if (dog.breed) {
    const sizeLabel = { piccolo: "piccola", medio: "media", grande: "grande" }[dog.size];
    lines.push(`Sono un${dog.sex === "F" ? "a" : ""} ${dog.breed} di taglia ${sizeLabel}.`);
  }

  const healthLines: string[] = [];
  if (dog.isVaccinated)   healthLines.push("✅ Vaccinato");
  if (dog.isSterilized)   healthLines.push("✅ Sterilizzato");
  if (dog.isMicrochipped) healthLines.push("✅ Microchippato");
  if (healthLines.length > 0) {
    lines.push("");
    lines.push(...healthLines);
  }

  lines.push("");
  if (dog.sex === "F") {
    lines.push("❤️ Sto aspettando la mia famiglia del cuore. Mi dai una possibilità? 🏡");
  } else {
    lines.push("❤️ Sto cercando la mia famiglia per sempre. Mi dai una chance? 🏡");
  }

  lines.push("");
  lines.push(`📍 ${shelterName}${shelterCity ? ` — ${shelterCity}` : ""}`);
  lines.push("💬 Scrivici su WhatsApp per info");
  lines.push("🔗 Link in bio per conoscere tutti i nostri cani");

  const personalityHashtags = dog.personalityTags
    .slice(0, 5)
    .map((t) => `#${animalWord}${t.toLowerCase().replace(/\s+/g, "")}`);

  // Fixed spelling: #canemaschio (not #canemascchio)
  const sexHashtag = dog.sex === "M"
    ? `#${animalWord}maschio`
    : `#${animalWord}femmina`;

  const sizeHashtags = DOG_SIZE_HASHTAGS[dog.size];
  const pool = DOG_HASHTAG_POOL;

  const all = [
    "#adottanonshopping",
    "#caniinrescue",
    "#adozionicani",
    "#rifugio",
    "#cercafamiglia",
    ...sizeHashtags,
    sexHashtag,
    ...personalityHashtags,
    ...pool,
  ];

  return {
    caption: lines.join("\n"),
    hashtags: all.slice(0, 30).join(" "),
  };
}
