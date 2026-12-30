import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: "0.0.0.0",
    // Arena previews are reached through a generated HTTPS hostname.
    allowedHosts: true,
  },
  preview: {
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
