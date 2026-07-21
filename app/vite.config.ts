import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "node:path";

// KYUFI Algeria — production build config.
// PWA is required (TECH_STACK.md) so the app installs on low-end Android
// devices used in-store during sampling/activation events.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "robots.txt"],
      manifest: {
        name: "KYUFI — Thé Soluble Naturel",
        short_name: "KYUFI",
        description: "Scannez, jouez, gagnez. Le thé soluble 100% naturel prêt en 20 secondes.",
        theme_color: "#076640",
        background_color: "#076640",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp}"],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/firestore\.googleapis\.com\/.*/i,
            handler: "NetworkFirst",
            options: { cacheName: "firestore-cache", networkTimeoutSeconds: 4 },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
  build: {
    target: "es2022",
    sourcemap: true,
    rollupOptions: {
      output: {
        // Only the always-needed vendor code is manually grouped. Firebase
        // and TF.js are deliberately left OUT of manualChunks: both are
        // reached exclusively through dynamic import() (see
        // lib/repository.ts, lib/analytics.ts, features/scanner/ai-recognition.ts),
        // and forcing them into a named chunk here causes Rollup to
        // co-locate shared runtime helpers in that chunk, which in turn
        // creates a static import edge from the eagerly-loaded entry chunk
        // — silently undoing the lazy-loading and shipping ~500KB+2MB to
        // every visitor on first load, mock mode included. Automatic
        // chunking keeps them as genuinely separate, on-demand chunks.
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          motion: ["framer-motion"],
        },
      },
    },
  },
});
