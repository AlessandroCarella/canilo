import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ConsentProvider } from "./contexts/ConsentContext";
import CookieBanner from "./components/CookieBanner";
import Layout from "./components/layout/Layout";
import AdminLayout from "./components/layout/AdminLayout";
import LandingPage from "./pages/LandingPage";
import DogsListPage from "./pages/DogsListPage";
import DogDetailPage from "./pages/DogDetailPage";
import ContactPage from "./pages/ContactPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import CookiePolicyPage from "./pages/CookiePolicyPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAddDogPage from "./pages/admin/AdminAddDogPage";
import AdminManageDogsPage from "./pages/admin/AdminManageDogsPage";
import AdminStatsPage from "./pages/admin/AdminStatsPage";
import AdminEditDogPage from "./pages/admin/AdminEditDogPage";

/** Root application component. Defines the full react-router-dom v7 route tree for public and admin pages. */
export default function App() {
  return (
    <ConsentProvider>
      <BrowserRouter>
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
        <CookieBanner />
      </BrowserRouter>
    </ConsentProvider>
  );
}
