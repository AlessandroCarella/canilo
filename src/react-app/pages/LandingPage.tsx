import { useState, useEffect } from "react";
import "./landing/landing.css";
import type { Dog } from "../../lib/types";
import { getAllDogs, getPublicStats, getSiteConfig, type PublicStatsResponse, type SiteConfig } from "../../lib/api";
import { usePageView } from "../hooks/usePageView";
import { SHELTER_LINKS, buildWhatsAppUrl } from "../../lib/shelter";
import Banner from "../components/Banner";
import Hero from "./landing/Hero";
import StatsStrip from "./landing/StatsStrip";
import HowItWorks from "./landing/HowItWorks";
import FeaturedDogs from "./landing/FeaturedDogs";
import Cta from "./landing/Cta";
import Map from "./landing/Map";

export default function LandingPage() {
  const [dogs, setDogs] = useState<Dog[]>([]);
  const [featured, setFeatured] = useState<Dog[]>([]);
  const [stats, setStats] = useState<PublicStatsResponse | null>(null);
  const [config, setConfig] = useState<SiteConfig | null>(null);

  usePageView("/");

  useEffect(() => {
    getAllDogs()
      .then((all) => {
        setDogs(all);
        setFeatured(all.filter((d) => d.status === "disponibile").slice(0, 4));
      })
      .catch(() => {});
    getPublicStats().then(setStats).catch(() => {});
    getSiteConfig().then(setConfig).catch(() => {});
  }, []);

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
