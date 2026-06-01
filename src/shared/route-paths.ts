/**
 * Canonical client-side route paths.
 *
 * Use these constants in <Link to={PATHS.dogList}> and <NavLink> calls instead
 * of scattering bare strings. The admin paths mirror the react-router-dom tree
 * defined in App.tsx; public paths map to the Vite SPA routes.
 */
export const PATHS = {
  // Public
  home:        "/",
  animalList:  "/adotta",
  animalDetail: (id: string) => `/adotta/${id}`,
  contact:     "/contatti",
  privacy:     "/privacy",
  cookie:      "/cookie",

  // Admin
  adminDashboard: "/admin",
  adminAdd:       "/admin/aggiungi",
  adminManage:    "/admin/gestisci",
  adminEdit:      (id: string) => `/admin/modifica/${id}`,
  adminStats:     "/admin/statistiche",
  adminBackup:    "/admin/backup",
  adminBanner:    "/admin/banner",
  adminUsers:     "/admin/utenti",
  adminLogin:     "/admin/login",
} as const;

/** Legacy path prefixes redirected to their canonical equivalents in App.tsx. */
export const LEGACY_REDIRECTS: Record<string, string> = {
  "/cani":    PATHS.animalList,
  "/animali": PATHS.animalList,
};
