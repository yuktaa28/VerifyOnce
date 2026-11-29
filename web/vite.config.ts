import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// `npm run build` writes web/dist, which FastAPI serves at "/".
// `npm run dev` serves the site on :5173 and forwards /api to the API on :8000.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Shown as "Last updated" in the footer: the date the site was built, in Indian Standard Time.
  define: { __LAST_UPDATED__: JSON.stringify(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date())) },
  build: { outDir: "dist", emptyOutDir: true, sourcemap: false },
  server: { proxy: { "/api": "http://127.0.0.1:8000" } },
});
