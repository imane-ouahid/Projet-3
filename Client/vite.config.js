import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": process.env.VITE_API_PROXY || "http://localhost:3001",
      "/socket.io": {
        target: process.env.VITE_API_PROXY || "http://localhost:3001",
        ws: true,
      },
    },
  },
});