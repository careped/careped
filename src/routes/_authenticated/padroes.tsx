import { createFileRoute } from "@tanstack/react-router";
import { Loader2, RotateCcw, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { PatientForm } from "@/components/patient-form";
import { SaveBadge } from "@/components/save-badge";
import { Button } from "@/components/ui/button";
import { useAutosave } from "@/hooks/use-autosave";
import { getDefaults, saveDefaults } from "@/lib/api";
import { DEFAULTABLE_SECTIONS, emptyFormData, type FormData } from "@/lib/form-schema";

const DESCRICAO = "Configure suas respostas padrão para agilizar avaliações de enfermagem.";

export const Route = createFileRoute("/_authenticated/padroes")({
  head: () => ({
    meta: [
      { title: "Respostas padrão: CarePed" },
      { name: "description", content: DESCRICAO },
      { property: "og:title", content: "Respostas padrão: CarePed" },
      { property: "og:description", content: DESCRICAO },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PaginaPadroes,
});

function PaginaPadroes() {
  const [dados, setDados] = useState<FormData>(emptyFormData());
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    void getDefaults()
      .then((d) => setDados({ ...emptyFormData(), ...d }))
      .catch((e: unknown) => toast.error(e instanceof Error ? e.message : "Erro ao carregar"))
      .finally(() => setCarregando(false));
  }, []);

  const salvar = useCallback((value: FormData) => saveDefaults({ data: { data: value } }), []);
  const estadoSalvamento = useAutosave(dados, salvar, !carregando);

  if (carregando) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3 w-3" /> Respostas padrão
          </div>
          <h1 className="font-display text-4xl text-primary">Configurações</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Defina respostas que você usa com frequência. Em cada novo paciente, toque em{" "}
            <strong>Aplicar padrões</strong> para preencher tudo de uma vez, e só os campos vazios
            são afetados. Dados do paciente (identificação, internamento, sinais vitais,
            antropometria, escalas e plano de cuidado) não entram aqui: variam a cada ficha.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <SaveBadge state={estadoSalvamento} />
          <Button
            variant="outline"
            onClick={() => {
              setDados(emptyFormData());
              toast.success("Padrões limpos");
            }}
            className="rounded-full"
          >
            <RotateCcw className="h-4 w-4" /> Limpar
          </Button>
        </div>
      </div>

      <PatientForm value={dados} onChange={setDados} sections={DEFAULTABLE_SECTIONS} />
    </main>
  );
}
