import { useCallback, useState } from "react";
import { ConsentContext } from "./consentCtx";

/**
 * Provides cookie consent state to the entire app. Reads the initial value from
 * localStorage key `cookie_consent` so consent persists across page reloads.
 * Place this at the root of the component tree, outside `<BrowserRouter>`.
 */
export function ConsentProvider({ children }: { children: React.ReactNode }) {
	const [hasConsent, setHasConsent] = useState<boolean>(
		() => localStorage.getItem("cookie_consent") === "true"
	);

	const grantConsent = useCallback(() => {
		localStorage.setItem("cookie_consent", "true");
		setHasConsent(true);
	}, []);

	return (
		<ConsentContext.Provider value={{ hasConsent, grantConsent }}>
			{children}
		</ConsentContext.Provider>
	);
}
