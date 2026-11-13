import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ command, mode }) => {
  // O Vite so injeta VITE_* no cliente; o servidor (server functions, Clerk,
  // Neon) le process.env, entao carregamos o .env inteiro aqui.
  const env = loadEnv(mode, process.cwd(), "");
  for (const [chave, valor] of Object.entries(env)) process.env[chave] ??= valor;

  // O `neon deploy` escreve a chave publica do Clerk com o nome do Next.
  const clerkPublishableKey =
    process.env.VITE_CLERK_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "";
  process.env.VITE_CLERK_PUBLISHABLE_KEY = clerkPublishableKey;

  return {
    define: {
      "import.meta.env.VITE_CLERK_PUBLISHABLE_KEY": JSON.stringify(clerkPublishableKey),
    },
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
      ...(command === "build" ? [nitro({ preset: process.env.NITRO_PRESET ?? "vercel" })] : []),
      viteReact(),
    ],
  };
});
