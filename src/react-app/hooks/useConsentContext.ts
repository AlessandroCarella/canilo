import { useContext } from "react";
import { ConsentContext, type ConsentContextValue } from "../contexts/consentCtx";

/**
 * Returns the current consent state and a function to grant consent.
 * Must be used inside a `<ConsentProvider>`.
 */
export function useConsentContext(): ConsentContextValue {
	const ctx = useContext(ConsentContext);
	if (!ctx) throw new Error("useConsentContext must be used within ConsentProvider");
	return ctx;
}
