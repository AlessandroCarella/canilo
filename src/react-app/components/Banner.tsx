import { useEffect, useState } from "react";
import { getBanner, type Banner as BannerData } from "../../lib/api";

const DISMISS_KEY = "banner_dismissed";

/**
 * Dismissible homepage banner. Fetches the current banner on mount and
 * renders nothing if no banner exists or the user has dismissed it for
 * the current session.
 */
export default function Banner() {
  const [banner, setBanner] = useState<BannerData | null>(null);
  const [dismissed, setDismissed] = useState(
    () => typeof sessionStorage !== "undefined" && sessionStorage.getItem(DISMISS_KEY) === "1"
  );

  useEffect(() => {
    if (dismissed) return;
    getBanner()
      .then(setBanner)
      .catch(() => {});
  }, [dismissed]);

  if (dismissed || !banner) return null;

  const hasLink = banner.linkUrl.trim().length > 0;

  function openLink() {
    if (hasLink) window.open(banner!.linkUrl, "_blank", "noopener,noreferrer");
  }

  function handleClose() {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  }

  return (
    <div
      style={{
        maxWidth: "1200px",
        margin: "1.5rem auto",
        padding: "0 1.5rem",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          position: "relative",
          background: "var(--color-bg-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-md)",
          overflow: "hidden",
        }}
      >
        <button
          onClick={handleClose}
          aria-label="Chiudi banner"
          style={{
            position: "absolute",
            top: "0.5rem",
            right: "0.5rem",
            zIndex: 2,
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            border: "none",
            background: "rgba(0, 0, 0, 0.45)",
            color: "#fff",
            fontSize: "1.25rem",
            lineHeight: 1,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ×
        </button>

        {banner.imageUrl && (
          <img
            src={banner.imageUrl}
            alt={banner.title}
            onClick={openLink}
            style={{
              width: "100%",
              maxHeight: "320px",
              objectFit: "cover",
              display: "block",
              cursor: hasLink ? "pointer" : "default",
            }}
          />
        )}

        <div style={{ padding: "1.5rem" }}>
          <h2
            onClick={openLink}
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(1.25rem, 0.9rem + 1.2vw, 1.6rem)",
              fontWeight: 700,
              color: "var(--color-text-primary)",
              margin: "0 0 0.5rem",
              cursor: hasLink ? "pointer" : "default",
            }}
          >
            {banner.title}
          </h2>
          <p
            style={{
              fontFamily: "var(--font-sans)",
              fontSize: "var(--text-base)",
              color: "var(--color-text-secondary)",
              lineHeight: 1.7,
              margin: 0,
              whiteSpace: "pre-line",
            }}
          >
            {banner.body}
          </p>
        </div>
      </div>
    </div>
  );
}
