import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Search, UserRound, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

interface PatientRow {
  id: string;
  name: string;
  bed: string | null;
  medical_record_no: string | null;
  updated_at: string;
}

export const Route = createFileRoute("/_authenticated/patients/")({
  head: () => ({ meta: [
    { title: "Pacientes — CarePed" },
    { name: "description", content: "Organize as fichas e avaliações dos seus pacientes pediátricos." },
    { property: "og:title", content: "Pacientes — CarePed" },
    { property: "og:description", content: "Organize as fichas e avaliações dos seus pacientes pediátricos." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PatientsList,
});

function PatientsList() {
  const [patients, setPatients] = useState<PatientRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    void load();
  }, []);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("patients")
      .select("id,name,bed,medical_record_no,updated_at")
      .order("updated_at", { ascending: false });
    if (error) toast.error(error.message);
    setPatients(data ?? []);
    setLoading(false);
  }

  async function createPatient() {
    setCreating(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { data, error } = await supabase
      .from("patients")
      .insert({ user_id: u.user.id, name: "Novo paciente" })
      .select("id")
      .single();
    setCreating(false);
    if (error || !data) return toast.error(error?.message ?? "Erro");
    window.location.href = `/patients/${data.id}`;
  }

  async function remove(id: string) {
    const { error } = await supabase.from("patients").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Paciente removido");
    setPatients((p) => p.filter((x) => x.id !== id));
  }

  const filtered = patients.filter((p) =>
    [p.name, p.bed, p.medical_record_no].some((v) =>
      (v ?? "").toLowerCase().includes(q.toLowerCase()),
    ),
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
        <Button onClick={createPatient} disabled={creating} size="lg" className="rounded-full">
          <Plus className="h-4 w-4" /> Novo paciente
        </Button>
      </div>

      <div className="mb-6 relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar por nome, leito ou prontuário"
          className="pl-9"
        />
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Carregando…</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 p-12 text-center">
          <UserRound className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-3 font-display text-xl text-primary">Nenhum paciente ainda</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Crie o primeiro para começar a registrar a ficha.
          </p>
          <Button onClick={createPatient} className="mt-4 rounded-full">
            <Plus className="h-4 w-4" /> Criar paciente
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <div
              key={p.id}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:border-brand/60 hover:shadow-md"
            >
              <Link
                to="/patients/$id"
                params={{ id: p.id }}
                className="block pr-10"
              >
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
                    className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100"
                    aria-label="Remover"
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
                    <AlertDialogAction onClick={() => remove(p.id)}>Remover</AlertDialogAction>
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
