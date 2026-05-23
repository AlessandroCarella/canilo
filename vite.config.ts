import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const REMOTE = "https://canilo.alessandro-carella-lavoro.workers.dev";

export default defineConfig({
	plugins: [react()],
	server: {
		proxy: {
			"/api": { target: REMOTE, changeOrigin: true },
			"/r2": { target: REMOTE, changeOrigin: true },
		},
	},
});
