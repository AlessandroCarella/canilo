import { createContext } from "react";

export interface CaptchaContextValue {
  /** `true` while the visitor must solve a captcha before tracking resumes. */
  required: boolean;
  /** Called when the worker reports the IP is rate limited and a captcha is due. */
  requireCaptcha: () => void;
  /** Called once the captcha has been solved and verified server-side. */
  resolveCaptcha: () => void;
}

/** Shared React context object used by CaptchaProvider and useCaptchaContext. */
export const CaptchaContext = createContext<CaptchaContextValue | null>(null);
