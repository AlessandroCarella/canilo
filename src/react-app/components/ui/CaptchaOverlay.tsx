import { useEffect, useRef, useState } from "react";
import { useCaptchaContext } from "../../hooks/useCaptchaContext";
import { useSiteConfig } from "../../hooks/useSiteConfig";
import { verifyCaptcha } from "../../../lib/client/api";

/** Minimal subset of the Google reCAPTCHA v2 JS API we rely on. */
interface GReCaptcha {
  render: (
    container: HTMLElement,
    params: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    }
  ) => number;
  reset: (widgetId?: number) => void;
}

declare global {
  interface Window {
    grecaptcha?: GReCaptcha;
  }
}

/** Loads the reCAPTCHA v2 explicit-render script exactly once. */
let scriptPromise: Promise<void> | null = null;
function loadRecaptcha(): Promise<void> {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const cbName = "__onRecaptchaLoad";
    (window as unknown as Record<string, () => void>)[cbName] = () => resolve();
    const s = document.createElement("script");
    s.src = `https://www.google.com/recaptcha/api.js?onload=${cbName}&render=explicit`;
    s.async = true;
    s.defer = true;
    s.onerror = () => reject(new Error("reCAPTCHA failed to load"));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/**
 * Non-blocking captcha prompt. Appears in the bottom corner once the worker has
 * rate-limited the visitor's page loads (more than 3 in a minute). The rest of
 * the site stays usable — only page-view tracking is paused until the visitor
 * solves the captcha. Renders nothing when no captcha is required, or when no
 * reCAPTCHA site key is configured (captcha effectively disabled).
 */
export default function CaptchaOverlay() {
  const { required, resolveCaptcha } = useCaptchaContext();
  const config = useSiteConfig();
  const siteKey = config?.recaptchaSiteKey ?? "";

  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!required || !siteKey) return;
    let cancelled = false;

    loadRecaptcha()
      .then(() => {
        if (cancelled || !containerRef.current || !window.grecaptcha) return;
        const g = window.grecaptcha;
        if (widgetIdRef.current !== null) {
          g.reset(widgetIdRef.current);
          return;
        }
        widgetIdRef.current = g.render(containerRef.current, {
          sitekey: siteKey,
          callback: (token: string) => {
            verifyCaptcha(token)
              .then((ok) => {
                if (ok) resolveCaptcha();
                else {
                  setError(true);
                  if (widgetIdRef.current !== null) g.reset(widgetIdRef.current);
                }
              })
              .catch(() => setError(true));
          },
          "expired-callback": () => {
            if (widgetIdRef.current !== null) g.reset(widgetIdRef.current);
          },
          "error-callback": () => setError(true),
        });
      })
      .catch(() => setError(true));

    return () => {
      cancelled = true;
    };
  }, [required, siteKey, resolveCaptcha]);

  if (!required || !siteKey) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "1rem",
        right: "1rem",
        zIndex: 10000,
        background: "#fff",
        color: "#1e3a5f",
        padding: "1rem 1.25rem",
        borderRadius: "0.75rem",
        boxShadow: "0 6px 24px rgba(0,0,0,0.22)",
        maxWidth: "320px",
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
      }}
      role="dialog"
      aria-label="Verifica di sicurezza"
    >
      <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.45 }}>
        Abbiamo rilevato troppe richieste. Conferma di non essere un robot per continuare.
      </p>
      <div ref={containerRef} />
      {error && (
        <p style={{ margin: 0, color: "#dc2626", fontSize: "0.8rem" }}>
          Verifica non riuscita. Riprova.
        </p>
      )}
    </div>
  );
}
