import { useState, useEffect } from "react";
import type { CSSProperties } from "react";
import type { Dog } from "../../lib/types";
import type { SiteConfig } from "../../lib/api";
import { getSiteConfig } from "../../lib/api";

// ─── Caption builder ──────────────────────────────────────────────────────────

const HASHTAG_POOL = [
  "#adottaunmestizo", "#rescuedog", "#saveadog", "#caniitaliani",
  "#rifugiocani", "#ioadoroicani", "#bestfriend", "#caneadozione",
  "#dogsofinstagram", "#animalidomestici", "#pelosi", "#caneitaliano",
  "#adozionicuccioli", "#nonsivendeadotta",
];

const SIZE_HASHTAGS: Record<Dog["size"], string[]> = {
  piccolo: ["#canipiccoliadozione", "#razzepiccole"],
  medio:   ["#canimediadozione", "#tagliaMedia"],
  grande:  ["#canigrandiadozione", "#razzeGrandi"],
};

/**
 * Builds the Instagram caption and hashtag block from dog data and shelter config.
 * Returns two strings: `caption` (main body with shelter footer) and `hashtags`
 * (30-tag block for separate copying).
 */
function buildCaption(
  dog: Dog,
  config: SiteConfig | null
): { caption: string; hashtags: string } {
  const shelterName = config?.shelterName ?? "Il nostro rifugio";
  const shelterCity = config?.shelterCity ?? "";
  const lines: string[] = [];

  lines.push(`✨ Ciao, sono ${dog.name}! 🐾`);
  lines.push("");

  if (dog.personalityTags.length > 0) {
    const tags = dog.personalityTags;
    let line = `Sono un cane ${tags.slice(0, 2).join(", ")}`;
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
    .map((t) => `#cane${t.toLowerCase().replace(/\s+/g, "")}`);

  const sexHashtag = dog.sex === "M" ? "#canemascchio" : "#canefemmina";

  const all = [
    "#adottanonshopping", "#caniinrescue", "#adozionicani", "#rifugio", "#cercafamiglia",
    ...SIZE_HASHTAGS[dog.size],
    sexHashtag,
    ...personalityHashtags,
    ...HASHTAG_POOL,
  ];

  return {
    caption: lines.join("\n"),
    hashtags: all.slice(0, 30).join(" "),
  };
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Reusable modal for generating, previewing, and copying an Instagram post for
 * a shelter dog. Auto-generates an Italian caption on open; all text is editable.
 * Fetches shelter config from `GET /api/config` for the caption footer.
 */
export function InstagramGenerator({ dog, onClose }: { dog: Dog; onClose: () => void }) {
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [fullText, setFullText] = useState("");
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    getSiteConfig()
      .then((cfg) => {
        setConfig(cfg);
        const { caption, hashtags } = buildCaption(dog, cfg);
        setFullText(caption + "\n\n" + hashtags);
      })
      .catch(() => {
        const { caption, hashtags } = buildCaption(dog, null);
        setFullText(caption + "\n\n" + hashtags);
      });
  }, [dog]);

  function copy() {
    navigator.clipboard.writeText(fullText).catch(() => {});
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  }


  const previewLines = fullText.split("\n").filter((l) => l.trim() && !l.startsWith("#")).slice(0, 2).join(" ");

  const overlayStyle: CSSProperties = {
    position: "fixed",
    top: 0, left: 0, right: 0, bottom: 0,
    background: "rgba(0,0,0,0.5)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1rem",
    overflowY: "auto",
  };

  const panelStyle: CSSProperties = {
    background: "#fff",
    borderRadius: "16px",
    maxWidth: "560px",
    width: "100%",
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
    display: "flex",
    flexDirection: "column",
  };

  const sectionStyle: CSSProperties = {
    padding: "1.25rem 1.5rem",
    borderBottom: "1px solid #f3f4f6",
  };

  const labelStyle: CSSProperties = {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    margin: "0 0 0.75rem",
  };

  async function downloadImage(key: string, index: number) {
    const res = await fetch(`/r2/${key}`);
    const blob = await res.blob();
    const ext = key.split(".").pop() ?? "jpg";
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${dog.name.toLowerCase()}_${index + 1}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={panelStyle} onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div
          style={{
            background: "#1e3a5f",
            borderRadius: "16px 16px 0 0",
            padding: "1.25rem 1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <h2 style={{ color: "#fff", fontWeight: 800, fontSize: "1.1rem", margin: 0 }}>
            📸 Genera post Instagram
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              borderRadius: "50%",
              width: "32px",
              height: "32px",
              color: "#fff",
              fontSize: "1.2rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        {/* Caption textarea */}
        <div style={sectionStyle}>
          <p style={labelStyle}>Caption</p>
          <textarea
            value={fullText}
            onChange={(e) => setFullText(e.target.value)}
            rows={10}
            style={{
              width: "100%",
              padding: "0.75rem",
              borderRadius: "0.5rem",
              border: "1px solid #d1d5db",
              fontSize: "0.85rem",
              lineHeight: 1.6,
              resize: "vertical",
              fontFamily: "inherit",
              color: "#1e3a5f",
              boxSizing: "border-box",
              outline: "none",
            }}
          />
        </div>


        {/* Fake Instagram preview */}
        <div style={sectionStyle}>
          <p style={labelStyle}>Anteprima post</p>
          <div
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              overflow: "hidden",
              maxWidth: "300px",
              margin: "0 auto",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.6rem",
                padding: "0.6rem 0.75rem",
                borderBottom: "1px solid #f3f4f6",
              }}
            >
              <img
                src="/vite.svg"
                alt="profilo"
                style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
              />
              <span style={{ fontWeight: 700, fontSize: "0.8rem", color: "#111" }}>
                {config?.shelterName ?? "Il rifugio"}
              </span>
            </div>
            <div style={{ position: "relative" }}>
              {dog.mediaKeys.length > 0 ? (
                <img
                  src={`/r2/${dog.mediaKeys[carouselIndex]}`}
                  alt={`${dog.name} ${carouselIndex + 1}`}
                  style={{ width: "100%", aspectRatio: "1", objectFit: "cover", display: "block" }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    aspectRatio: "1",
                    background: "#fde68a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "3.5rem",
                  }}
                >
                  🐾
                </div>
              )}
              {dog.mediaKeys.length > 1 && (
                <>
                  <button
                    onClick={() => setCarouselIndex((i) => (i - 1 + dog.mediaKeys.length) % dog.mediaKeys.length)}
                    style={{
                      position: "absolute", left: "6px", top: "50%", transform: "translateY(-50%)",
                      background: "rgba(0,0,0,0.45)", color: "#fff", border: "none",
                      borderRadius: "50%", width: "28px", height: "28px",
                      cursor: "pointer", fontSize: "0.9rem", display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >‹</button>
                  <button
                    onClick={() => setCarouselIndex((i) => (i + 1) % dog.mediaKeys.length)}
                    style={{
                      position: "absolute", right: "6px", top: "50%", transform: "translateY(-50%)",
                      background: "rgba(0,0,0,0.45)", color: "#fff", border: "none",
                      borderRadius: "50%", width: "28px", height: "28px",
                      cursor: "pointer", fontSize: "0.9rem", display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >›</button>
                  <div style={{ position: "absolute", bottom: "6px", left: 0, right: 0, display: "flex", justifyContent: "center", gap: "4px" }}>
                    {dog.mediaKeys.map((_, i) => (
                      <div
                        key={i}
                        onClick={() => setCarouselIndex(i)}
                        style={{
                          width: "6px", height: "6px", borderRadius: "50%",
                          background: i === carouselIndex ? "#fff" : "rgba(255,255,255,0.5)",
                          cursor: "pointer",
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
            <div style={{ padding: "0.6rem 0.75rem" }}>
              <p style={{ margin: 0, fontSize: "0.78rem", color: "#374151", lineHeight: 1.5 }}>
                <span style={{ fontWeight: 700 }}>{config?.shelterName ?? "Il rifugio"} </span>
                {previewLines}
              </p>
            </div>
          </div>
        </div>

        {/* Download */}
        <div style={{ ...sectionStyle, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <p style={labelStyle}>Scarica</p>
          <button
            onClick={copy}
            style={{
              padding: "0.6rem 1rem",
              border: "1px solid #d1d5db",
              borderRadius: "0.5rem",
              background: copiedCaption ? "#f0fdf4" : "#fff",
              color: copiedCaption ? "#16a34a" : "#1e3a5f",
              fontWeight: 600,
              fontSize: "0.85rem",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            {copiedCaption ? "Copiato! ✅" : "📋 Copia caption"}
          </button>
          <button
            onClick={() => dog.mediaKeys.forEach((key, i) => downloadImage(key, i))}
            style={{
              padding: "0.6rem 1rem",
              border: "1px solid #d1d5db",
              borderRadius: "0.5rem",
              background: "#fff",
              color: "#1e3a5f",
              fontWeight: 600,
              fontSize: "0.85rem",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            🖼️ Scarica tutte le foto{dog.mediaKeys.length > 1 ? ` (${dog.mediaKeys.length})` : ""}
          </button>
        </div>

      </div>
    </div>
  );
}
