import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

const DEPLOYED_URL = "https://canilo.alessandro-carella-lavoro.workers.dev";
// Set VITE_API_URL=http://localhost:8787 in .env.local to develop against a local worker.
const apiTarget = process.env.VITE_API_URL ?? DEPLOYED_URL;

export default defineConfig({
  plugins: [react(), cloudflare()],
  server: {
    proxy: {
      "/api": { target: apiTarget, changeOrigin: true },
      "/r2": { target: apiTarget, changeOrigin: true },
    },
  },
});
