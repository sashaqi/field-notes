import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // When running `vite` alone (not `vercel dev`), proxy /api calls to a
    // local Vercel dev server if you're running one on port 3000.
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
