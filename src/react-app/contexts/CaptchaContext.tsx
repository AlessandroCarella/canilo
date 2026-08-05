import { useCallback, useState } from "react";
import { CaptchaContext } from "./captchaCtx";

/**
 * Holds the "a captcha is currently required" flag for the whole app. When the
 * page-view tracker receives a `429 { captchaRequired }` from the worker it
 * calls `requireCaptcha()`; the {@link CaptchaOverlay} then renders the widget
 * and calls `resolveCaptcha()` once the token has been verified server-side.
 * Place this at the root of the component tree.
 */
export function CaptchaProvider({ children }: { children: React.ReactNode }) {
  const [required, setRequired] = useState(false);

  const requireCaptcha = useCallback(() => setRequired(true), []);
  const resolveCaptcha = useCallback(() => setRequired(false), []);

  return (
    <CaptchaContext.Provider value={{ required, requireCaptcha, resolveCaptcha }}>
      {children}
    </CaptchaContext.Provider>
  );
}
