import { useAuth } from "@clerk/tanstack-react-start";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

const DESCRICAO = "Coleta de dados, escalas clínicas e evolução de enfermagem pediátrica.";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "CarePed: enfermagem pediátrica" },
      { name: "description", content: DESCRICAO },
      { property: "og:title", content: "CarePed: enfermagem pediátrica" },
      { property: "og:description", content: DESCRICAO },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Entrada,
});

function Entrada() {
  const { isLoaded, isSignedIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoaded) return;
    void navigate({ to: isSignedIn ? "/pacientes" : "/entrar", replace: true });
  }, [isLoaded, isSignedIn, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" />
      <span className="sr-only">Carregando</span>
    </div>
  );
}
