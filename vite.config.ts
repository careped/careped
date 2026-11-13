import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ command }) => ({
  server: { port: 8080 },
  resolve: {
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart(),
    // ponytail: nitro só no build — o dev server do Start não precisa dele.
    // NITRO_PRESET=node-server gera um servidor rodável localmente (ver script `preview`).
    ...(command === "build"
      ? [nitro({ preset: process.env.NITRO_PRESET ?? "vercel" })]
      : []),
    viteReact(),
  ],
}));
