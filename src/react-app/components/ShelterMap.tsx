import type { CSSProperties } from "react";
import { SHELTER_INFO } from "../../shared/shelter";

interface ShelterMapProps {
  height?: number;
  containerStyle?: CSSProperties;
  iframeStyle?: CSSProperties;
}

export function ShelterMap({ height = 340, containerStyle, iframeStyle }: ShelterMapProps) {
  const embedQuery = encodeURIComponent(`${SHELTER_INFO.address}, ${SHELTER_INFO.city}`);
  return (
    <div style={containerStyle}>
      <iframe
        title={`Mappa: ${SHELTER_INFO.name}`}
        src={`https://www.google.com/maps?q=${embedQuery}&output=embed`}
        width="100%"
        height={height}
        style={{ border: 0, display: "block", ...iframeStyle }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
