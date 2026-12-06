import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Local-only app: no external requests, no analytics. Fixtures are read from ../../content.
export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  server: { host: "127.0.0.1", port: 5173, fs: { allow: ["../.."] } },
  preview: { host: "127.0.0.1", port: 4173 },
  build: { outDir: "../../dist/web", emptyOutDir: true },
});
