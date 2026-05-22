import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ConsentProvider } from "./contexts/ConsentContext";
import CookieBanner from "./components/CookieBanner";
import ScrollToTop from "./components/ScrollToTop";
import Layout from "./components/layout/Layout";
import AdminLayout from "./components/layout/AdminLayout";

// Public pages — split into their own chunks
const LandingPage         = lazy(() => import("./pages/LandingPage"));
const DogsListPage        = lazy(() => import("./pages/DogsListPage"));
const DogDetailPage       = lazy(() => import("./pages/DogDetailPage"));
const ContactPage         = lazy(() => import("./pages/ContactPage"));
const PrivacyPolicyPage   = lazy(() => import("./pages/PrivacyPolicyPage"));
const CookiePolicyPage    = lazy(() => import("./pages/CookiePolicyPage"));

// Admin pages — isolated chunk keeps Recharts out of the public bundle
const AdminDashboard      = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminAddDogPage     = lazy(() => import("./pages/admin/AdminAddDogPage"));
const AdminManageDogsPage = lazy(() => import("./pages/admin/AdminManageDogsPage"));
const AdminStatsPage      = lazy(() => import("./pages/admin/AdminStatsPage"));
const AdminEditDogPage    = lazy(() => import("./pages/admin/AdminEditDogPage"));

function PageLoader() {
  return (
    <div
      style={{
        minHeight: "60vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--color-text-subtle)",
        fontSize: "var(--text-sm)",
      }}
    >
      Caricamento…
    </div>
  );
}

/** Root application component. Defines the full react-router-dom v7 route tree for public and admin pages. */
export default function App() {
  return (
    <ConsentProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/cani" element={<DogsListPage />} />
              <Route path="/cani/:id" element={<DogDetailPage />} />
              <Route path="/contatti" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/cookie" element={<CookiePolicyPage />} />
            </Route>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="aggiungi" element={<AdminAddDogPage />} />
              <Route path="gestisci" element={<AdminManageDogsPage />} />
              <Route path="statistiche" element={<AdminStatsPage />} />
              <Route path="modifica/:id" element={<AdminEditDogPage />} />
            </Route>
          </Routes>
        </Suspense>
        <CookieBanner />
      </BrowserRouter>
    </ConsentProvider>
  );
}
