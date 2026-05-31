import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ConsentProvider } from "./contexts/ConsentContext";
import { AuthProvider } from "./contexts/AuthContext";
import CookieBanner from "./components/CookieBanner";
import ScrollToTop from "./components/ScrollToTop";
import Layout from "./components/layout/Layout";
import AdminLayout from "./components/layout/AdminLayout";

// Public pages — split into their own chunks
const LandingPage         = lazy(() => import("./pages/public/LandingPage"));
const AnimaliListPage     = lazy(() => import("./pages/public/AnimaliListPage"));
const AnimalDetailPage    = lazy(() => import("./pages/public/AnimalDetailPage"));
const ContactPage         = lazy(() => import("./pages/public/ContactPage"));
const PrivacyPolicyPage   = lazy(() => import("./pages/public/PrivacyPolicyPage"));
const CookiePolicyPage    = lazy(() => import("./pages/public/CookiePolicyPage"));

// Admin pages — isolated chunk keeps Recharts out of the public bundle
const AdminAddDogPage     = lazy(() => import("./pages/admin/AdminAddDogPage"));
const AdminManageDogsPage = lazy(() => import("./pages/admin/AdminManageDogsPage"));
const AdminStatsPage      = lazy(() => import("./pages/admin/AdminStatsPage"));
const AdminEditDogPage    = lazy(() => import("./pages/admin/AdminEditDogPage"));
const AdminLoginPage      = lazy(() => import("./pages/admin/AdminLoginPage"));
const AdminUsersPage      = lazy(() => import("./pages/admin/AdminUsersPage"));
const AdminBannerPage     = lazy(() => import("./pages/admin/AdminBannerPage"));
const AdminBackupPage     = lazy(() => import("./pages/admin/AdminBackupPage"));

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
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/adotta" element={<AnimaliListPage />} />
                <Route path="/adotta/:id" element={<AnimalDetailPage />} />
                {/* Legacy redirects — these URLs are live and may have inbound links.
                    TODO(2027-01): check analytics; remove if zero hits since 2026. */}
                <Route path="/animali" element={<Navigate to="/adotta" replace />} />
                <Route path="/animali/:id" element={<Navigate to="/adotta" replace />} />
                <Route path="/cani" element={<Navigate to="/adotta" replace />} />
                <Route path="/cani/:id" element={<Navigate to="/adotta" replace />} />
                <Route path="/gatti" element={<Navigate to="/adotta" replace />} />
                <Route path="/gatti/:id" element={<Navigate to="/adotta" replace />} />
                <Route path="/contatti" element={<ContactPage />} />
                <Route path="/privacy" element={<PrivacyPolicyPage />} />
                <Route path="/cookie" element={<CookiePolicyPage />} />
              </Route>
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminManageDogsPage />} />
                <Route path="aggiungi" element={<AdminAddDogPage />} />
                <Route path="gestisci" element={<AdminManageDogsPage />} />
                <Route path="statistiche" element={<AdminStatsPage />} />
                <Route path="banner" element={<AdminBannerPage />} />
                <Route path="modifica/:id" element={<AdminEditDogPage />} />
                <Route path="utenti" element={<AdminUsersPage />} />
                <Route path="backup" element={<AdminBackupPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          <CookieBanner />
        </BrowserRouter>
      </AuthProvider>
    </ConsentProvider>
  );
}
