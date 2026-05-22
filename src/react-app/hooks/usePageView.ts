import { useEffect } from "react";
import { recordPageView } from "../../lib/api";
import { useConsentContext } from "../contexts/ConsentContext";

/**
 * Tracks a page view for the given page slug once the user has granted cookie
 * consent. If consent is granted after mount (user accepts the banner on the
 * same visit), the effect re-runs automatically and fires the tracking call.
 *
 * @param page - Page identifier sent to `POST /api/stats/pageview` (e.g. `"/"`, `"/cani"`).
 */
export function usePageView(page: string): void {
  const { hasConsent } = useConsentContext();

  useEffect(() => {
    if (!hasConsent) return;
    recordPageView(page).catch(() => {});
  }, [hasConsent, page]);
}
