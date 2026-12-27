import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** Dev server proxies api routes so /watch/:token works without CORS in dev. */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/watch": "http://localhost:3000",
      "/health": "http://localhost:3000",
    },
  },
});
