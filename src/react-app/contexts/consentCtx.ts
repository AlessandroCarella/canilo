import { createContext } from "react";

export interface ConsentContextValue {
	hasConsent: boolean;
	grantConsent: () => void;
}

/** Shared React context object used by ConsentProvider and useConsentContext. */
export const ConsentContext = createContext<ConsentContextValue>({
	hasConsent: false,
	grantConsent: () => {},
});
