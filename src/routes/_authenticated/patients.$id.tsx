import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Copy, Loader2, Sparkles, List } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PatientForm } from "@/components/patient-form";
import { emptyFormData, FORM_SECTIONS, type FormData } from "@/lib/form-schema";
import { buildEvolution } from "@/lib/careplan";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export const Route = createFileRoute("/_authenticated/patients/$id")({
  head: () => ({ meta: [
    { title: "Ficha do paciente — CarePed" },
    { name: "description", content: "Registre anamnese, exame físico, escalas e evolução do paciente." },
    { property: "og:title", content: "Ficha do paciente — CarePed" },
    { property: "og:description", content: "Registre anamnese, exame físico, escalas e evolução do paciente." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PatientEditor,
});

function isFilled(v: unknown) {
  if (Array.isArray(v)) return v.length > 0;
  if (v && typeof v === "object") return Object.keys(v).length > 0;
  return v !== undefined && v !== null && v !== "";
}

function PatientEditor() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [data, setData] = useState<FormData>(emptyFormData());
  const [defaults, setDefaults] = useState<FormData>(emptyFormData());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const [step, setStep] = useState(0);
  const [navOpen, setNavOpen] = useState(false);
  const initialLoadRef = useRef(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void (async () => {
      const [pRes, dRes] = await Promise.all([
        supabase.from("patients").select("data,name").eq("id", id).maybeSingle(),
        supabase.from("user_defaults").select("data").maybeSingle(),
      ]);
      if (pRes.error) toast.error(pRes.error.message);
      const merged = {
        ...emptyFormData(),
        ...((dRes.data?.data as FormData) ?? {}),
        ...((pRes.data?.data as FormData) ?? {}),
      };
      if (pRes.data?.name && !merged.nome) merged.nome = pRes.data.name;
      setDefaults({ ...emptyFormData(), ...((dRes.data?.data as FormData) ?? {}) });
      setData(merged);
      setLoading(false);
    })();
  }, [id]);

  useEffect(() => {
    if (loading) return;
    if (initialLoadRef.current) {
      initialLoadRef.current = false;
      return;
    }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaving("saving");
    saveTimer.current = setTimeout(async () => {
      const { error } = await supabase
        .from("patients")
        .update({
          data: data as never,
          name: (data.nome as string) || "Sem nome",
          bed: (data.leito as string) || null,
          medical_record_no: (data.prontuario as string) || null,
          birth_date: (data.data_nasc as string) || null,
          sex: (data.sexo as string) || null,
        })
        .eq("id", id);
      if (error) {
        toast.error(error.message);
        setSaving("idle");
      } else {
        setSaving("saved");
        setTimeout(() => setSaving("idle"), 1500);
      }
    }, 700);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [data, id, loading]);

  const sectionFilled = useMemo(
    () =>
      FORM_SECTIONS.map((s) => s.fields.some((f) => isFilled(data[f.key]))),
    [data],
  );

  const total = FORM_SECTIONS.length;
  const current = FORM_SECTIONS[step];
  const progress = Math.round(((step + 1) / total) * 100);
  const isLast = step === total - 1;

  const isEvolution = current.id === "evolucao";
  const evolutionText = useMemo(() => buildEvolution(data), [data]);

  const generateEvolution = () => {
    const existing = (data.evolucao_gerada as string) || "";
    if (
      existing &&
      !window.confirm("Substituir o texto atual pela evolução gerada?")
    )
      return;
    setData({ ...data, evolucao_gerada: evolutionText });
    toast.success("Evolução gerada — ajuste à vontade");
  };

  const copyEvolution = async () => {
    const text = (data.evolucao_gerada as string) || evolutionText;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Evolução copiada");
    } catch {
      toast.error("Não foi possível copiar");
    }
  };

  const applyDefaults = () => {
    const next = { ...data };
    let count = 0;
    for (const [k, v] of Object.entries(defaults)) {
      const isEmpty = Array.isArray(next[k]) ? (next[k] as string[]).length === 0 : !next[k];
      const hasDefault = Array.isArray(v) ? v.length > 0 : !!v;
      if (isEmpty && hasDefault) {
        next[k] = v;
        count++;
      }
    }
    setData(next);
    toast.success(count > 0 ? `${count} campos preenchidos` : "Nada a preencher");
  };

  const goto = (i: number) => {
    setStep(Math.max(0, Math.min(total - 1, i)));
    setNavOpen(false);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const patientLabel = (data.nome as string) || "Novo paciente";

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-32 pt-6">
      {/* Top bar */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          to="/patients"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Pacientes
        </Link>
        <SaveBadge state={saving} />
      </div>

      {/* Header */}
      <div className="mb-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Ficha</p>
          <h1 className="truncate font-display text-2xl text-primary sm:text-3xl">
            {patientLabel}
          </h1>
        </div>
        <Button variant="outline" size="sm" onClick={applyDefaults} className="rounded-full shrink-0">
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Aplicar padrões</span>
        </Button>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Etapa {step + 1} de {total}
          </span>
          <Sheet open={navOpen} onOpenChange={setNavOpen}>
            <SheetTrigger asChild>
              <button className="inline-flex items-center gap-1 text-brand hover:underline">
                <List className="h-3.5 w-3.5" />
                Todas as seções
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[88vw] sm:w-[420px] overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Seções</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-1">
                {FORM_SECTIONS.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => goto(i)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition",
                      i === step
                        ? "bg-brand-soft text-primary"
                        : "hover:bg-muted",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-medium",
                          sectionFilled[i]
                            ? "bg-brand text-primary-foreground"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {sectionFilled[i] ? <Check className="h-3 w-3" /> : i + 1}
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
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Current section card */}
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <header className="mb-5">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
            {current.id}
          </p>
          <h2 className="font-display text-xl text-primary sm:text-2xl">
            {current.title}
          </h2>
          {current.subtitle ? (
            <p className="mt-1 text-sm text-muted-foreground">{current.subtitle}</p>
          ) : null}
          {isEvolution ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={generateEvolution}
                className="rounded-full"
              >
                <Sparkles className="h-3.5 w-3.5" /> Gerar evolução
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={copyEvolution}
                className="rounded-full"
              >
                <Copy className="h-3.5 w-3.5" /> Copiar evolução
              </Button>
            </div>
          ) : null}
        </header>

        <PatientForm
          value={data}
          onChange={setData}
          defaults={defaults}
          showDefaultHints
          sections={[current]}
          variant="plain"
        />
      </section>

      {/* Mobile-friendly sticky nav */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Button
            variant="ghost"
            onClick={() => goto(step - 1)}
            disabled={step === 0}
            className="rounded-full"
          >
            <ArrowLeft className="h-4 w-4" /> Anterior
          </Button>
          <div className="hidden text-xs text-muted-foreground sm:block">
            {current.title}
          </div>
          {isLast ? (
            <Button onClick={() => navigate({ to: "/patients" })} className="rounded-full">
              <Check className="h-4 w-4" /> Concluir
            </Button>
          ) : (
            <Button onClick={() => goto(step + 1)} className="rounded-full">
              Próximo <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}

function SaveBadge({ state }: { state: "idle" | "saving" | "saved" }) {
  if (state === "saving")
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin" /> Salvando…
      </span>
    );
  if (state === "saved")
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-brand">
        <Check className="h-3 w-3" /> Salvo
      </span>
    );
  return <span className="text-xs text-muted-foreground">Salvamento automático</span>;
}
