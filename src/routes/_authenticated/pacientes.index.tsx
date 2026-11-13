import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Plus, Search, Trash2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createPatient, deletePatient, listPatients, type PatientRow } from "@/lib/api";

const DESCRICAO = "Organize as fichas e avaliações dos seus pacientes pediátricos.";

export const Route = createFileRoute("/_authenticated/pacientes/")({
  head: () => ({
    meta: [
      { title: "Pacientes: CarePed" },
      { name: "description", content: DESCRICAO },
      { property: "og:title", content: "Pacientes: CarePed" },
      { property: "og:description", content: DESCRICAO },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ListaPacientes,
});

function ListaPacientes() {
  const navigate = useNavigate();
  const [pacientes, setPacientes] = useState<PatientRow[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [criando, setCriando] = useState(false);

  useEffect(() => {
    void listPatients()
      .then(setPacientes)
      .catch((e: unknown) => toast.error(e instanceof Error ? e.message : "Erro ao carregar"))
      .finally(() => setCarregando(false));
  }, []);

  async function criar() {
    setCriando(true);
    try {
      const { id } = await createPatient();
      await navigate({ to: "/pacientes/$id", params: { id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível criar o paciente");
      setCriando(false);
    }
  }

  async function remover(id: string) {
    try {
      await deletePatient({ data: { id } });
      setPacientes((p) => p.filter((x) => x.id !== id));
      toast.success("Paciente removido");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível remover");
    }
  }

  const termo = busca.toLowerCase();
  const filtrados = pacientes.filter((p) =>
    [p.name, p.bed, p.medical_record_no].some((v) => (v ?? "").toLowerCase().includes(termo)),
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl text-primary">Pacientes</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Crianças de 28 dias até 11 anos, 11 meses e 29 dias.
          </p>
        </div>
        <Button onClick={criar} disabled={criando} size="lg" className="rounded-full">
          {criando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Novo paciente
        </Button>
      </div>

      <div className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome, leito ou prontuário"
          className="pl-9"
        />
      </div>

      {carregando ? (
        <p className="text-sm text-muted-foreground">Carregando…</p>
      ) : filtrados.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 p-12 text-center">
          <UserRound className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-3 font-display text-xl text-primary">
            {pacientes.length === 0 ? "Nenhum paciente ainda" : "Nada encontrado"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {pacientes.length === 0
              ? "Crie o primeiro para começar a registrar a ficha."
              : "Tente outro nome, leito ou número de prontuário."}
          </p>
          {pacientes.length === 0 ? (
            <Button onClick={criar} disabled={criando} className="mt-4 rounded-full">
              <Plus className="h-4 w-4" /> Criar paciente
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((p) => (
            <div
              key={p.id}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:border-brand/60 hover:shadow-md"
            >
              <Link to="/pacientes/$id" params={{ id: p.id }} className="block pr-10">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-primary">
                    <UserRound className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-foreground">{p.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {p.bed ? `Leito ${p.bed}` : "Sem leito"}
                      {p.medical_record_no ? ` · #${p.medical_record_no}` : ""}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-[11px] uppercase tracking-wider text-muted-foreground">
                  Atualizado {new Date(p.updated_at).toLocaleDateString("pt-BR")}
                </p>
              </Link>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100"
                    aria-label={`Remover ${p.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remover paciente?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação é permanente e removerá toda a ficha de {p.name}.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={() => void remover(p.id)}>
                      Remover
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
