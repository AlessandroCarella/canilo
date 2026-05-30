import { useState, useEffect } from "react";

/** Returns true when viewport width is >= breakpoint (default 768px). Updates on resize. */
export function useIsWide(breakpoint = 768): boolean {
  const [isWide, setIsWide] = useState(() => window.innerWidth >= breakpoint);
  useEffect(() => {
    const handler = () => setIsWide(window.innerWidth >= breakpoint);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [breakpoint]);
  return isWide;
}
