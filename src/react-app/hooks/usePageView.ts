import { useEffect } from "react";
import { recordPageView } from "../../lib/client/api";
import { useConsentContext } from "./useConsentContext";
import { useCaptchaContext } from "./useCaptchaContext";

/**
 * Tracks a page view for the given page slug once the user has granted cookie
 * consent. If consent is granted after mount (user accepts the banner on the
 * same visit), the effect re-runs automatically and fires the tracking call.
 *
 * If the worker rate-limits the visitor's page loads (more than 3 in a minute),
 * the call resolves with `captchaRequired` and we surface a captcha prompt via
 * the captcha context. Tracking resumes once the captcha is solved.
 *
 * @param page - Page identifier sent to `POST /api/stats/pageview` (e.g. `"/"`, `"/cani"`).
 */
export function usePageView(page: string): void {
  const { hasConsent } = useConsentContext();
  const { requireCaptcha } = useCaptchaContext();

  useEffect(() => {
    if (!hasConsent) return;
    recordPageView(page)
      .then(({ captchaRequired }) => {
        if (captchaRequired) requireCaptcha();
      })
      .catch(() => {});
  }, [hasConsent, page, requireCaptcha]);
}
