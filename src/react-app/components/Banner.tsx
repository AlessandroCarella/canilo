import { useEffect, useState } from "react";
import { getBanner } from "../../lib/client/api";
import type { Banner as BannerData } from "../../shared/types";

const DISMISS_KEY = "banner_dismissed";

export default function Banner() {
  const [banner, setBanner] = useState<BannerData | null>(null);
  // CSR-only: reads sessionStorage in the state initializer; would throw in SSR.
  // This app is Vite CSR-only, so this is intentional.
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
    <>
      {/* Backdrop */}
      <div
        onClick={handleClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0, 0, 0, 0.55)",
          zIndex: 999,
        }}
      />

      {/* Floating card */}
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 1000,
          maxWidth: "min(480px, 92vw)",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          background: "var(--color-bg-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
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
            background: "rgba(0, 0, 0, 0.5)",
            color: "#fff",
            fontSize: "1.25rem",
            lineHeight: 1,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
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
              height: "auto",
              maxHeight: "65vh",
              objectFit: "contain",
              display: "block",
              cursor: hasLink ? "pointer" : "default",
              background: "#000",
            }}
          />
        )}

        {(banner.title || banner.body) && (
          <div style={{ padding: "1.25rem 1.5rem", flexShrink: 0 }}>
            {banner.title && (
              <h2
                onClick={openLink}
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "clamp(1.1rem, 0.9rem + 1vw, 1.4rem)",
                  fontWeight: 700,
                  color: "var(--color-text-primary)",
                  margin: "0 0 0.4rem",
                  cursor: hasLink ? "pointer" : "default",
                }}
              >
                {banner.title}
              </h2>
            )}
            {banner.body && (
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
            )}
          </div>
        )}
      </div>
    </>
  );
}
