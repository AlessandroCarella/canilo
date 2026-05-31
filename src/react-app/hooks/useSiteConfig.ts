import { useState, useEffect } from "react";
import { getSiteConfig, type SiteConfig } from "../../lib/client/api";

export function useSiteConfig(): SiteConfig | null {
  const [config, setConfig] = useState<SiteConfig | null>(null);

  useEffect(() => {
    getSiteConfig().then(setConfig).catch(() => {});
  }, []);

  return config;
}
