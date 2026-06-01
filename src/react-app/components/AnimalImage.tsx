import type { CSSProperties } from "react";
import { PawIcon } from "./icons";

interface AnimalImageProps {
  mediaKey: string;
  name: string;
  height?: number;
  /** Extra styles applied to the wrapping element (both <img> and fallback share these). */
  style?: CSSProperties;
  /** Styles applied only to the <img> element (overrides per-variant defaults). */
  imgStyle?: CSSProperties;
  /** Icon size for the paw placeholder. Defaults to 48. */
  iconSize?: number;
}

/**
 * Renders an R2 media image, or a centred paw-icon placeholder when no key is set.
 * Use this wherever the `primaryMediaKey ? <img> : <div><PawIcon></div>` pattern
 * would otherwise be inlined.
 */
export function AnimalImage({
  mediaKey,
  name,
  height = 200,
  style,
  imgStyle,
  iconSize = 48,
}: AnimalImageProps) {
  const base: CSSProperties = {
    width: "100%",
    height,
    display: "block",
    ...style,
  };

  if (mediaKey) {
    return (
      <img
        src={`/r2/${mediaKey}`}
        alt={name}
        style={{ objectFit: "cover", ...base, ...imgStyle }}
      />
    );
  }

  return (
    <div
      style={{
        background: "var(--color-bg-muted)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...base,
      }}
    >
      <PawIcon size={iconSize} color="var(--color-primary)" />
    </div>
  );
}
