import { useContext } from "react";
import { CaptchaContext, type CaptchaContextValue } from "../contexts/captchaCtx";

/**
 * Returns the current captcha state and controls.
 * Must be used inside a `<CaptchaProvider>`.
 */
export function useCaptchaContext(): CaptchaContextValue {
  const ctx = useContext(CaptchaContext);
  if (!ctx) throw new Error("useCaptchaContext must be used within CaptchaProvider");
  return ctx;
}
