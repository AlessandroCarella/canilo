import { useState, useEffect, useMemo } from "react";
import "./landing/landing.css";
import type { Animal } from "../../../shared/types";
import { getAllAnimals, getPublicStats, type PublicStatsResponse } from "../../../lib/client/api";
import { useSiteConfig } from "../../hooks/useSiteConfig";
import { usePageView } from "../../hooks/usePageView";
import { SHELTER_LINKS, buildWhatsAppUrl } from "../../../shared/shelter";
import Banner from "../../components/Banner";
import Hero from "./landing/Hero";
import StatsStrip from "./landing/StatsStrip";
import HowItWorks from "./landing/HowItWorks";
import FeaturedDogs from "./landing/FeaturedDogs";
import Cta from "./landing/Cta";
import Map from "./landing/Map";

export default function LandingPage() {
  const [dogs, setDogs] = useState<Animal[]>([]);
  const [stats, setStats] = useState<PublicStatsResponse | null>(null);
  const config = useSiteConfig();

  usePageView("/");

  useEffect(() => {
    getAllAnimals().then(setDogs).catch(() => {});
    getPublicStats().then(setStats).catch(() => {});
  }, []);

  const featured = useMemo(
    () => dogs.filter((d) => d.status === "disponibile").slice(0, 4),
    [dogs]
  );

  const waUrl = buildWhatsAppUrl(config?.whatsappNumber, config?.whatsappDefaultMessage);
  const mapsUrl = config
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${config.shelterAddress}, ${config.shelterCity}`)}`
    : SHELTER_LINKS.mapsUrl;

  return (
    <main>
      <Banner />
      <Hero waUrl={waUrl} mapsUrl={mapsUrl} />
      <StatsStrip stats={stats} />
      <HowItWorks waUrl={waUrl} mapsUrl={mapsUrl} />
      <FeaturedDogs featured={featured} hasAnimals={dogs.length > 0} />
      <Cta />
      <Map />
    </main>
  );
}
