import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { adapterDevRoute } from "./server/dev-plugin";

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const headers = { "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Embedder-Policy": "credentialless" };

export default defineConfig({
  plugins: [react(), adapterDevRoute()],
  server: { headers },
  preview: { headers },
  build: { target: "es2022", rolldownOptions: { input: { main: page("./index.html"), playground: page("./playground/index.html") } } },
  test: { environment: "node", include: ["tests/**/*.test.ts"] },
});
