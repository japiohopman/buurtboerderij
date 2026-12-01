import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,jpg,jpeg,woff2}"],
        navigateFallbackDenylist: [/^\/api\//]
      },
      includeAssets: ["icons/buurtboerderij.svg", "icons/apple-touch-icon.png"],
      manifest: {
        id: "/",
        name: "Buurtboerderij Keuken",
        short_name: "Buurtkeuken",
        description: "De digitale keukenassistent van de Buurtboerderij.",
        lang: "nl-NL",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#f5f4ed",
        theme_color: "#294b38",
        categories: ["food", "business"],
        icons: [{
          src: "/icons/buurtboerderij.svg",
          sizes: "any",
          type: "image/svg+xml",
          purpose: "any"
        }]
      }
    })
  ]
});
