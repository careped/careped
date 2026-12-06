import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Copy, List, Loader2, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { PatientForm } from "@/components/patient-form";
import { SaveBadge } from "@/components/save-badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAutosave } from "@/hooks/use-autosave";
import { getPatient, savePatient } from "@/lib/api";
import { buildEvolution } from "@/lib/evolution";
import { mergeDefaults } from "@/lib/form-data";
import { emptyFormData, FORM_SECTIONS, type FormData } from "@/lib/form-schema";
import { cn } from "@/lib/utils";

const DESCRICAO = "Registre anamnese, exame físico, escalas e evolução do paciente.";

export const Route = createFileRoute("/_authenticated/pacientes/$id")({
  head: () => ({
    meta: [
      { title: "Ficha do paciente: CarePed" },
      { name: "description", content: DESCRICAO },
      { property: "og:title", content: "Ficha do paciente: CarePed" },
      { property: "og:description", content: DESCRICAO },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EditorPaciente,
});

function preenchido(v: unknown) {
  if (Array.isArray(v)) return v.length > 0;
  if (v && typeof v === "object") return Object.keys(v).length > 0;
  return v !== undefined && v !== null && v !== "";
}

function EditorPaciente() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [dados, setDados] = useState<FormData>(emptyFormData());
  const [padroes, setPadroes] = useState<FormData>(emptyFormData());
  const [carregando, setCarregando] = useState(true);
  // Só salvamos quando os dados na tela são comprovadamente os deste `id`.
  const [idCarregado, setIdCarregado] = useState<string | null>(null);
  const [etapa, setEtapa] = useState(0);
  const [navAberta, setNavAberta] = useState(false);

  useEffect(() => {
    setCarregando(true);
    setIdCarregado(null);
    void getPatient({ data: { id } })
      .then(({ patient, defaults }) => {
        const base = { ...emptyFormData(), ...defaults };
        const merged = { ...base, ...patient.data };
        if (patient.name && !merged.nome) merged.nome = patient.name;
        setPadroes(base);
        setDados(merged);
        setIdCarregado(id);
      })
      .catch((e: unknown) => toast.error(e instanceof Error ? e.message : "Erro ao carregar ficha"))
      .finally(() => setCarregando(false));
  }, [id]);

  const salvar = useCallback((value: FormData) => savePatient({ data: { id, data: value } }), [id]);
  const estadoSalvamento = useAutosave(dados, salvar, idCarregado === id);

  const secoesPreenchidas = useMemo(
    () => FORM_SECTIONS.map((s) => s.fields.some((f) => preenchido(dados[f.key]))),
    [dados],
  );

  const total = FORM_SECTIONS.length;
  const atual = FORM_SECTIONS[etapa];
  const progresso = Math.round(((etapa + 1) / total) * 100);
  const ultima = etapa === total - 1;

  const naEvolucao = atual.id === "evolucao";
  const textoEvolucao = useMemo(() => buildEvolution(dados), [dados]);

  const gerarEvolucao = () => {
    const atualTexto = (dados.evolucao_gerada as string) || "";
    if (atualTexto && !window.confirm("Substituir o texto atual pela evolução gerada?")) return;
    setDados({ ...dados, evolucao_gerada: textoEvolucao });
    toast.success("Evolução gerada, ajuste à vontade");
  };

  const copiarEvolucao = async () => {
    try {
      await navigator.clipboard.writeText((dados.evolucao_gerada as string) || textoEvolucao);
      toast.success("Evolução copiada");
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  const aplicarPadroes = () => {
    const { merged, count } = mergeDefaults(dados, padroes);
    setDados(merged);
    toast.success(count > 0 ? `${count} campos preenchidos` : "Nada a preencher");
  };

  const irPara = (i: number) => {
    setEtapa(Math.max(0, Math.min(total - 1, i)));
    setNavAberta(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (carregando) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  const nomePaciente = (dados.nome as string) || "Novo paciente";

  return (
    <main className="mx-auto max-w-3xl px-4 pb-32 pt-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          to="/pacientes"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Pacientes
        </Link>
        <SaveBadge state={estadoSalvamento} idleLabel="Salvamento automático" />
      </div>

      <div className="mb-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Ficha</p>
          <h1 className="truncate font-display text-2xl text-primary sm:text-3xl">
            {nomePaciente}
          </h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={aplicarPadroes}
          className="shrink-0 rounded-full"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Aplicar padrões</span>
        </Button>
      </div>

      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Etapa {etapa + 1} de {total}
          </span>
          <Sheet open={navAberta} onOpenChange={setNavAberta}>
            <SheetTrigger asChild>
              <button className="inline-flex items-center gap-1 text-brand hover:underline">
                <List className="h-3.5 w-3.5" />
                Todas as seções
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] overflow-y-auto sm:w-[420px]">
              <SheetHeader>
                <SheetTitle>Seções</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-1">
                {FORM_SECTIONS.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => irPara(i)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition",
                      i === etapa ? "bg-brand-soft text-primary" : "hover:bg-muted",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-medium",
                          secoesPreenchidas[i]
                            ? "bg-brand text-primary-foreground"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {secoesPreenchidas[i] ? <Check className="h-3 w-3" /> : i + 1}
                      </span>
                      <span className="truncate">{s.title}</span>
                    </div>
                  </button>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-brand transition-all duration-300"
            style={{ width: `${progresso}%` }}
          />
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <header className="mb-5">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Seção {etapa + 1} de {total}
          </p>
          <h2 className="font-display text-xl text-primary sm:text-2xl">{atual.title}</h2>
          {atual.subtitle ? (
            <p className="mt-1 text-sm text-muted-foreground">{atual.subtitle}</p>
          ) : null}
          {naEvolucao ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" onClick={gerarEvolucao} className="rounded-full">
                <Sparkles className="h-3.5 w-3.5" /> Gerar evolução
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void copiarEvolucao()}
                className="rounded-full"
              >
                <Copy className="h-3.5 w-3.5" /> Copiar evolução
              </Button>
            </div>
          ) : null}
        </header>

        <PatientForm
          value={dados}
          onChange={setDados}
          defaults={padroes}
          showDefaultHints
          sections={[atual]}
          variant="plain"
        />
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Button
            variant="ghost"
            onClick={() => irPara(etapa - 1)}
            disabled={etapa === 0}
            className="rounded-full"
          >
            <ArrowLeft className="h-4 w-4" /> Anterior
          </Button>
          <div className="hidden text-xs text-muted-foreground sm:block">{atual.title}</div>
          {ultima ? (
            <Button onClick={() => void navigate({ to: "/pacientes" })} className="rounded-full">
              <Check className="h-4 w-4" /> Concluir
            </Button>
          ) : (
            <Button onClick={() => irPara(etapa + 1)} className="rounded-full">
              Próximo <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}
