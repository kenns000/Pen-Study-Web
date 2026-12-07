import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Static web app: no server, no API. `base: "./"` makes the built
// page work from any static host (e.g. GitHub Pages) and when the
// built index.html is opened directly from a folder.
export default defineConfig({
  root: ".",
  plugins: [react(), tailwindcss()],
  base: "./",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  server: {
    port: 5173,
  },
});
