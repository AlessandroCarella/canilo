import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

const DEPLOYED_URL = "https://canilo.alessandro-carella-lavoro.workers.dev";

export default defineConfig({
  plugins: [react(), cloudflare()],
  server: {
    proxy: {
      "/api": { target: DEPLOYED_URL, changeOrigin: true },
      "/r2": { target: DEPLOYED_URL, changeOrigin: true },
    },
  },
});
