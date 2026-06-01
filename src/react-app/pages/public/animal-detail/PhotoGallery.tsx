import { useState } from "react";
import type { Animal } from "../../../../shared/types";
import { PawIcon } from "../../../components/icons";

export function PhotoGallery({ animal, isWide }: { animal: Animal; isWide: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (animal.mediaKeys.length === 0) {
    return (
      <div style={{ width: "100%", aspectRatio: "1 / 1", background: "var(--color-bg-muted)", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "var(--radius-xl)" }}>
        <PawIcon size={72} color="var(--color-primary)" />
      </div>
    );
  }

  const hasThumbs = animal.mediaKeys.length > 1;

  const thumbList = (thumbSize: number, activeOutline: string) =>
    animal.mediaKeys.map((key, i) => (
      <img
        key={key}
        src={`/r2/${key}`}
        alt={`${animal.name} foto ${i + 1}`}
        onClick={() => setActiveIndex(i)}
        style={{ width: thumbSize, height: thumbSize, objectFit: "cover", borderRadius: "var(--radius-sm)", flexShrink: 0, cursor: "pointer", opacity: i === activeIndex ? 1 : 0.6, outline: i === activeIndex ? activeOutline : "2px solid transparent", outlineOffset: "2px", transition: "opacity var(--duration-base) ease-out" }}
      />
    ));

  return (
    <>
      <div style={{ position: "relative" as const }}>
        <img src={`/r2/${animal.mediaKeys[activeIndex]}`} alt={animal.name} style={{ width: "100%", aspectRatio: "1 / 1", objectFit: "cover", borderRadius: "var(--radius-xl)", display: "block", boxShadow: "var(--shadow-lg)" }} />
        {hasThumbs && isWide && (
          <div style={{ position: "absolute" as const, bottom: "1rem", left: 0, right: 0, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
            <div style={{ display: "flex", gap: "0.5rem", background: "rgba(0,0,0,0.50)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)", borderRadius: "var(--radius-lg)", padding: "0.5rem 0.625rem", pointerEvents: "auto" }}>
              {thumbList(56, "2px solid #fff")}
            </div>
          </div>
        )}
      </div>
      {hasThumbs && !isWide && (
        <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", marginTop: "1rem", flexWrap: "wrap" as const, padding: "0.25rem 0.5rem" }}>
          {thumbList(72, "3px solid var(--color-accent)")}
        </div>
      )}
    </>
  );
}
