import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    host: "0.0.0.0",
    allowedHosts: ["terminal.local"],
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [
    react(),
    {
      name: "portfolio-social-preview",
      transformIndexHtml() {
        const host =
          process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
        const origin = process.env.SITE_URL || (host ? "https://" + host : "");
        const image = origin
          ? new URL("/share.jpg", origin).href
          : "/share.jpg";
        return ["og:image", "twitter:image"].map((property) => ({
          tag: "meta",
          attrs: { property, content: image },
        }));
      },
    },
  ],
});
