import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      stream: "stream-browserify",
      buffer: "buffer",
      util: "util",
      events: "events",
      process: "process/browser",
    },
  },

  define: {
    global: "window",
    "process.env": {}, // ✅ fixes simple-peer deps expecting process.env
  },

  server: {
    // ✅ IMPORTANT:
    // remove ws proxy if you’re using Cloudflare/zrok URL in VITE_WS_HOST
    // proxying /ws -> localhost will break cross-device
    proxy: {},

    allowedHosts: [
      ".zrok.io",
      ".trycloudflare.com", // ✅ add this too (since you mentioned Cloudflare)
    ],
  },
});
