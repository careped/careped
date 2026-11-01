import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/patients" });
    throw redirect({ to: "/auth" });
  },
  head: () => ({ meta: [
    { title: "CarePed — Enfermagem pediátrica" },
    { name: "description", content: "Coleta de dados, escalas clínicas e evolução de enfermagem pediátrica." },
    { property: "og:title", content: "CarePed — Enfermagem pediátrica" },
    { property: "og:description", content: "Coleta de dados, escalas clínicas e evolução de enfermagem pediátrica." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => null,
});
