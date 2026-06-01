import { useState, useEffect } from "react";

/**
 * Returns `{ isWide, isMobile }` based on whether the viewport width is >= breakpoint (default 768px).
 * Updates on resize. CSR-only: reads window.innerWidth in the state initialiser; would throw in SSR.
 * This app is Vite CSR-only, so this is intentional.
 */
export function useIsWide(breakpoint = 768): { isWide: boolean; isMobile: boolean } {
  const [isWide, setIsWide] = useState(() => window.innerWidth >= breakpoint);
  useEffect(() => {
    const handler = () => setIsWide(window.innerWidth >= breakpoint);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [breakpoint]);
  return { isWide, isMobile: !isWide };
}
